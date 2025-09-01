import DepartmentSequence from '../models/DepartmentSequence.js';  // Adjust path as needed
import mongoose from 'mongoose';
import BaseService from './baseService.js';

export default class DepartmentSequenceService extends BaseService {

    constructor() {
        super(DepartmentSequence)
    }

    async getAllDepartmentSequencesService(query) {
        // Optional: you can handle filters, pagination, or sorting from query params here
        // For now, just return all active departmentSequences
        // Example pagination (if you want):
        const page = parseInt(query.page) || 1;
        const limit = parseInt(query.limit) || 20;
        const skip = (page - 1) * limit;
        const filter = {};

        const departmentSequences = await DepartmentSequence.find(filter)
            .skip(skip)
            .limit(limit)
            .populate('createdBy', 'nameEn nameAr username')
            .populate('modifiedBy', 'nameEn nameAr username')
            .populate('departmentId', 'nameEn nameAr')
            .sort({ createdAt: -1 }); // sort newest first

        return departmentSequences;
    };

    async addDepartmentSequenceService(req) {
        const departmentSequenceData = req.body;
        const createdBy = req.user.userId;

        const existingDepartmentSequence = await DepartmentSequence.findOne({ departmentId: departmentSequenceData.departmentId });
        if (existingDepartmentSequence) throw new Error(req.__('validation.already_used', { field: req.__('fields.department_id') }));

        const existingSequence = await DepartmentSequence.findOne({ sequence: departmentSequenceData.sequence });
        if (existingSequence) throw new Error(req.__('validation.already_used', { field: req.__('fields.sequence') }));

        const departmentSequence = new DepartmentSequence({
            departmentId: departmentSequenceData.departmentId,
            sequence: departmentSequenceData.sequence,
            createdBy: createdBy,
        });

        await departmentSequence.save();

        return departmentSequence;
    };


    async bulkUpdateDepartmentSequenceService(req) {
        let { updates } = req.body;
        const modifiedBy = req.user.userId;
        const results = {
            updated: [],
            failed: [],
            message: '',
            totalProcessed: updates.length
        };

        // Start a session for transaction
        // const session = await mongoose.startSession();

        try {
            // await session.withTransaction(async () => {
            // Validate all IDs exist first
            const departmentIds = updates.map(update => update.departmentId);
            const invalidIds = [];

            for (const id of departmentIds) {
                if (!mongoose.Types.ObjectId.isValid(id)) {
                    invalidIds.push(id);
                }
            }

            if (invalidIds.length > 0) {
                throw new Error(req.__('validation.invalid_ids', { departmentIds: invalidIds.join(', ') }));
            }

            // Find all existing department sequences
            const existingSequences = await DepartmentSequence.find({ departmentId: { $in: departmentIds } })/* .session(session) */;

            const allSequences = [];

            for (const update of updates) {
                if (update.sequence) allSequences.push(update.sequence);
            }

            // Check for duplicate department IDs within the request
            const uniqueDeptIds = [...new Set(departmentIds)];
            if (departmentIds.length !== uniqueDeptIds.length) {
                throw new Error(req.__('validation.duplicate_department_ids_in_request'));
            }

            const uniqueSequences = [...new Set(allSequences)];
            if (allSequences.length !== uniqueSequences.length) {
                throw new Error(req.__('validation.duplicate_sequences_in_request'));
            }

            // Perform bulk updates
            for (const update of updates) {
                try {
                    const departmentSequence = await DepartmentSequence.findOne({ departmentId: update.departmentId })/* .session(session) */;
                    if (departmentSequence) {

                        if (update.sequence !== undefined) {
                            departmentSequence.sequence = update.sequence;
                        }

                        departmentSequence.modifiedBy = modifiedBy;
                        departmentSequence.updatedAt = new Date();

                        await departmentSequence.save();

                        // Populate references after save
                        await departmentSequence.populate('createdBy', 'nameEn nameAr username');
                        await departmentSequence.populate('modifiedBy', 'nameEn nameAr username');

                        results.updated.push({
                            departmentId: update.departmentId,
                            data: departmentSequence
                        });
                    } else {
                        const sequence = new DepartmentSequence({
                            departmentId: update.departmentId,
                            sequence: update.sequence,
                            createdBy: modifiedBy
                        });
                        await sequence.save();
                        results.updated.push({
                            departmentId: update.departmentId,
                            data: sequence
                        });
                    }

                } catch (error) {
                    results.failed.push({
                        departmentId: update.departmentId,
                        error: error.message
                    });
                }
            }

            const deleteDepartmentSequences = await DepartmentSequence.find({
                _id: { $not: { $in: results.updated.map(update => update.data._id) } }
            });

            deleteDepartmentSequences.forEach(sequence => {
                sequence.isDeleted = true;
                sequence.modifiedBy = modifiedBy;
            });

            await DepartmentSequence.bulkSave(deleteDepartmentSequences);
            // });
        } catch (error) {
            results.message = error.message
            results.failed = updates.map(update => update.departmentId);
            results.updated = [];
            results.totalProcessed = 0;
        }

        return results;
    }
}
