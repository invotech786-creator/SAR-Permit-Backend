import mongoose from "mongoose";

export default class RevisionModel {
    static createRevisionModel(modelName) {
        const revisionModelName = `${modelName}Revision`;
        
        if (mongoose.models[revisionModelName]) {
            console.log(revisionModelName);
            return mongoose.models[revisionModelName]; // ✅ return existing model
        }
        const revisionSchema = new mongoose.Schema({
            entityId: {
                type: mongoose.Schema.Types.ObjectId,
                ref: modelName,
                required: true
            },
            operation: {
                type: String,
                enum: ['create', 'edit', 'delete'],
                required: true
            },
            fieldName: {
                type: String,
                required: function () {
                    return this.operation !== 'delete';
                }
            },
            previousValue: {
                type: mongoose.Schema.Types.Mixed
            },
            currentValue: {
                type: mongoose.Schema.Types.Mixed
            },
            modifiedBy: {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'User',
                required: false
            },
            modificationDate: {
                type: Date,
                default: Date.now
            }
        });

        return mongoose.model(`${modelName}Revision`, revisionSchema);
    }

    static addRevisionHooks(schema, modelName) {
        const RevisionModel = this.createRevisionModel(modelName);



        schema.post(['updateOne', 'updateMany', 'findOneAndUpdate'], async function (result) {
            console.log('Bulk operation completed:', this.getOptions());

            // You can access the filter and update from this.getFilter() and this.getUpdate()
            const filter = this.getFilter();
            const update = this.getUpdate();

            if (update.$set && update.$set.isDeleted === true) {
                // Handle bulk deletion tracking here
                const modifiedBy = update.$set.modifiedBy;
                const affectedDocs = await this.model.find(filter);

                // Create revisions for affected documents
                const revisionPromises = affectedDocs.map(doc =>
                    doc.createRevision('edit', 'isDeleted', modifiedBy, false)
                );

                await Promise.all(revisionPromises);
            }
        });


        // Pre-save hook for tracking changes
        schema.pre('save', async function (next) {
            if (this.isNew) {
                await this.createRevision('create', null, this.modifiedBy);
            } else if (this.isModified()) {
                const modifiedFields = this.modifiedPaths();
                for (const field of modifiedFields) {
                    if (field !== 'updatedAt') {
                        const existingDoc = await this.constructor.findById(this._id).lean();
                        const previousValue = existingDoc[field];
                        await this.createRevision('edit', field, this.modifiedBy, previousValue);
                    }
                }
            }
            next();
        });

        // Pre-remove hook for tracking deletions
        schema.pre('remove', async function (next) {
            await this.createRevision('delete', null, this.modifiedBy);
            next();
        });

        // Method to create revision entries
        schema.methods.createRevision = async function (operation, fieldName = null, userId, previousValue = null) {
            console.log(`Creating revision for ${modelName}: operation=${operation}, field=${fieldName}, userId=${userId}`);
            
            if (operation === 'create') {
                const revision = await RevisionModel.create({
                    entityId: this._id,
                    operation,
                    fieldName: 'All',
                    previousValue: null,
                    currentValue: this.toObject(),
                    modifiedBy: userId,
                    modificationDate: new Date()
                });
                console.log(`Created create revision:`, revision._id);
            } else if (operation === 'edit' && fieldName) {
                const revision = await RevisionModel.create({
                    entityId: this._id,
                    operation,
                    fieldName,
                    previousValue: previousValue,
                    currentValue: this[fieldName],
                    modifiedBy: userId,
                    modificationDate: new Date()
                });
                console.log(`Created edit revision for field ${fieldName}:`, revision._id);
            } else if (operation === 'delete') {
                const revision = await RevisionModel.create({
                    entityId: this._id,
                    operation,
                    fieldName: null,
                    previousValue: this.toObject(),
                    currentValue: null,
                    modifiedBy: userId,
                    modificationDate: new Date()
                });
                console.log(`Created delete revision:`, revision._id);
            }
        };
    }
}