import mongoose from "mongoose";

export default class RevisionModelService {
    static async getModelAllHistoryService(req) {
        let modelType = req.params.modelType;
        if (!modelType || typeof modelType !== 'string') {
            throw new Error(req.__('messages.invalid_model_type'));
        }

        const { page = 1, limit = 10, operation, fieldName, modifiedBy, entityId, startDate, endDate } = req.query;

        modelType = modelType.charAt(0).toUpperCase() + modelType.slice(1);

        const revisionModelName = `${modelType}Revision`;

        if (!mongoose.models[revisionModelName]) {
            throw new Error(req.__('model_revision_not_exist'));
        }

        const RevisionModel = mongoose.model(revisionModelName);

        const query = {};

        if (operation) query.operation = operation;
        if (fieldName) query.fieldName = fieldName;
        if (modifiedBy) query.modifiedBy = modifiedBy;
        if (entityId) query.entityId = entityId;

        if (startDate || endDate) {
            query.modificationDate = {};
            if (startDate) query.modificationDate.$gte = new Date(startDate);
            if (endDate) query.modificationDate.$lte = new Date(endDate);
        }

        const skip = (parseInt(page) - 1) * parseInt(limit);

        const [total, data] = await Promise.all([
            RevisionModel.countDocuments({ ...query, operation: { $ne: "create" }, fieldName: { $ne: 'modifiedBy' } }),
            RevisionModel.find({ ...query, operation: { $ne: "create" } })
                .populate('modifiedBy', 'nameAr nameEn email')
                .populate({
                    path: 'entityId',
                    options: { strictPopulate: false }
                })
                .sort({ modificationDate: -1 })
                .skip(skip)
                .limit(parseInt(limit))
        ]);

        return {
            data,
            total,
            current: parseInt(page),
            pages: Math.ceil(total / limit)
        };
    }

    static async getEntityHistoryService(req) {
        const { entityId, modelType } = req.params;

        // Validate modelType
        if (!modelType || typeof modelType !== 'string') {
            throw new Error(req.__('messages.invalid_model_type'));
        }

        const formattedModelType = modelType.charAt(0).toUpperCase() + modelType.slice(1);

        const revisionModelName = `${formattedModelType}Revision`;

        // Check if revision model is registered
        if (!mongoose.models[revisionModelName]) {
            throw new Error(req.__('model_revision_not_exist'));
        }

        // Validate ObjectId format
        if (!mongoose.Types.ObjectId.isValid(entityId)) {
            throw new Error(req.__('messages.invalid_id'));
        }

        const RevisionModel = mongoose.model(revisionModelName);

        console.log(`Querying ${revisionModelName} for entityId: ${entityId}`);
        
        // First, let's see all revisions for this entity (including creates)
        const allRevisions = await RevisionModel.find({ entityId });
        console.log(`Total revisions found for entity ${entityId}:`, allRevisions.length);
        
        // Now filter out creates and modifiedBy changes
        const history = await RevisionModel.find({ 
            entityId, 
            operation: { $ne: "create" }, 
            fieldName: { $ne: 'modifiedBy' } 
        })
        .sort({ modificationDate: -1 })
        .populate('modifiedBy', 'nameAr nameEn email')
        .populate({
            path: 'entityId',
            options: { strictPopulate: false }
        });

        console.log(`Filtered revisions found:`, history.length);

        return history;
    }

}