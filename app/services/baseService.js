import mongoose from "mongoose";

export default class BaseService {
    constructor(model, options = {}) {
        this.model = model;
        this.modelName = model.modelName.toLowerCase();
        this.options = {
            softDelete: true,
            statusField: 'isActive',
            deleteField: 'isDeleted',
            modifiedByField: 'modifiedBy',
            timestampFields: {
                created: 'createdAt',
                updated: 'updatedAt'
            },
            ...options
        };
    }

    // Helper method to validate ObjectIds
    validateObjectIds(ids) {
        if (!Array.isArray(ids)) {
            ids = [ids];
        }
        return ids.every(id => mongoose.Types.ObjectId.isValid(id));
    }

    // Helper method to get user ID from request
    getUserId(req) {
        return req.user?.userId || req.user?.id;
    }

    // Helper method to get translation function
    getTranslation(req) {
        return req.__ || ((key) => key);
    }

    // Single document deletion (soft delete)
    async deleteOne(req) {
        const { id } = req.params;
        const userId = this.getUserId(req);
        const __ = this.getTranslation(req);

        if (!this.validateObjectIds([id])) {
            throw new Error(__('validation.invalid_id'));
        }
        const document = await this.model.findById(id);
        if (!document) {
            throw new Error(__('messages.record_not_found', { record: req.__(`model.${this.modelName}`) }));
        }

        if (this.options.softDelete) {
            document[this.options.deleteField] = true;
            document[this.options.modifiedByField] = userId;
            await document.save();
        } else {
            await this.model.findByIdAndDelete(id);
        }

        return {
            success: true,
            message: __('messages.records_deleted_successfully'),
            deletedId: id
        };
    }

    // Bulk deletion
    async deleteBulk(req) {
        const { ids } = req.body;
        const userId = this.getUserId(req);
        const __ = this.getTranslation(req);

        if (!Array.isArray(ids) || !this.validateObjectIds(ids)) {
            throw new Error(__('validation.invalid_ids'));
        }

        if (this.options.softDelete) {
            const documents = await this.model.find({
                _id: { $in: ids },
                [this.options.deleteField]: { $ne: true }
            });

            if (documents.length === 0) {
                throw new Error(__('messages.no_records_found'));
            }

            documents.forEach(doc => {
                doc[this.options.deleteField] = true;
                doc[this.options.modifiedByField] = userId;
            });

            await this.model.bulkSave(documents);

            return {
                success: true,
                message: __('messages.records_deleted_successfully'),
                deletedCount: documents.length,
            };
        } else {
            // Hard delete
            const result = await this.model.deleteMany({ _id: { $in: ids } });
            return {
                success: true,
                message: __('messages.records_deleted_successfully'),
                deletedCount: result.deletedCount,
                deletedIds: ids
            };
        }
    }

    // Toggle single document status
    async toggleStatus(req) {
        const { id } = req.params;
        const userId = this.getUserId(req);
        const __ = this.getTranslation(req);

        if (!this.validateObjectIds([id])) {
            throw new Error(__('validation.invalid_id'));
        }

        const document = await this.model.findById(id);
        if (!document) {
            throw new Error(__('messages.record_not_found', { record: req.__(`model.${this.modelName}`) }));
        }

        // Toggle the status
        const currentStatus = document[this.options.statusField];
        document[this.options.statusField] = !currentStatus;
        document[this.options.modifiedByField] = userId;

        await document.save();

        return {
            success: true,
            message: __('messages.status_updated_successfully', { record: req.__(`model.${this.modelName}`) }),
            documentId: id,
            newStatus: document[this.options.statusField],
            document
        };
    }

    // Bulk toggle status
    async toggleBulkStatus(req) {
        const { ids, status } = req.body;
        const userId = this.getUserId(req);
        const __ = this.getTranslation(req);

        if (!Array.isArray(ids) || !this.validateObjectIds(ids)) {
            throw new Error(__('validation.invalid_ids'));
        }

        if (typeof status !== 'boolean') {
            throw new Error(__('validation.invalid_status'));
        }

        // Use individual saves to trigger hooks
        const documents = await this.model.find({ _id: { $in: ids } });

        if (documents.length === 0) {
            throw new Error(__('messages.records_not_found', { record: req.__(`model.${this.modelName}`) }));
        }

        documents.forEach(doc => {
            doc[this.options.statusField] = status;
            doc[this.options.modifiedByField] = userId;
        });
        await this.model.bulkSave(documents);

        return {
            success: true,
            message: __('messages.bulk_status_updated_successfully'),
            updatedCount: documents.length
        };
    }

    // Restore deleted documents (for soft delete)
    async restore(req) {
        const { id } = req.params;
        const userId = this.getUserId(req);
        const __ = this.getTranslation(req);

        if (!this.options.softDelete) {
            throw new Error(__('messages.restore_not_supported'));
        }

        if (!this.validateObjectIds([id])) {
            throw new Error(__('validation.invalid_id'));
        }

        const document = await this.model.findById(id);
        if (!document) {
            throw new Error(__('messages.record_not_found', { record: req.__(`model.${this.modelName}`) }));
        }

        document[this.options.deleteField] = false;
        document[this.options.modifiedByField] = userId;
        await document.save();

        return {
            success: true,
            message: __('messages.restored_successfully'),
            restoredId: id,
            document
        };
    }

    // Bulk restore
    async restoreBulk(req) {
        const { ids } = req.body;
        const userId = this.getUserId(req);
        const __ = this.getTranslation(req);

        if (!this.options.softDelete) {
            throw new Error(__('messages.restore_not_supported'));
        }

        if (!Array.isArray(ids) || !this.validateObjectIds(ids)) {
            throw new Error(__('validation.invalid_ids'));
        }

        const documents = await this.model.find({
            _id: { $in: ids },
            [this.options.deleteField]: true
        });

        if (documents.length === 0) {
            throw new Error(__('messages.no_deleted_documents_found'));
        }

        documents.forEach(doc => {
            doc[this.options.deleteField] = false;
            doc[this.options.modifiedByField] = userId;
        });

        const restoredDocuments = await this.model.bulkSave(documents);

        return {
            success: true,
            message: __('messages.bulk_restored_successfully'),
            restoredCount: restoredDocuments.length,
        };
    }

    // Get all documents with optional filtering
    async getAll(req) {
        const {
            page = 1,
            limit = 10,
            sort = '-createdAt',
            includeDeleted = false,
            status,
            search
        } = req.query;

        const __ = this.getTranslation(req);

        // Build filter
        const filter = {};

        // Filter out deleted documents unless specifically requested
        if (this.options.softDelete && !includeDeleted) {
            filter[this.options.deleteField] = { $ne: true };
        }

        // Filter by status if provided
        if (status !== undefined) {
            filter[this.options.statusField] = status === 'true';
        }

        // Add search functionality (override in child classes for specific fields)
        if (search) {
            filter.$or = this.getSearchFilter(search);
        }

        const skip = (parseInt(page) - 1) * parseInt(limit);

        const [documents, total] = await Promise.all([
            this.model.find(filter)
                .sort(sort)
                .skip(skip)
                .limit(parseInt(limit))
                .populate(this.getPopulateFields()),
            this.model.countDocuments(filter)
        ]);

        return {
            success: true,
            data: documents,
            pagination: {
                currentPage: parseInt(page),
                totalPages: Math.ceil(total / parseInt(limit)),
                totalDocuments: total,
                hasNext: skip + documents.length < total,
                hasPrev: parseInt(page) > 1
            }
        };
    }

    // Get single document by ID
    async getById(req) {
        const { id } = req.params;
        const __ = this.getTranslation(req);

        if (!this.validateObjectIds([id])) {
            throw new Error(__('validation.invalid_id'));
        }

        const document = await this.model.findById(id)
            .populate(this.getPopulateFields());

        if (!document) {
            throw new Error(__('messages.record_not_found', { record: req.__(`model.${this.modelName}`) }));
        }

        return {
            success: true,
            data: document
        };
    }

    // Override these methods in child classes for specific behavior
    getSearchFilter(searchTerm) {
        // Default implementation - override in child classes
        return [
            { name: { $regex: searchTerm, $options: 'i' } },
            { nameEn: { $regex: searchTerm, $options: 'i' } },
            { nameAr: { $regex: searchTerm, $options: 'i' } }
        ];
    }

    getPopulateFields() {
        // Default implementation - override in child classes
        return [];
    }
}
