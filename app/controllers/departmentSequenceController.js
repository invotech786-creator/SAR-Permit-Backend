import DepartmentSequenceService from '../services/departmentSequenceService.js';
import asyncHandler from '../utils/asyncHandler.js';

const departmentSequenceService = new DepartmentSequenceService();

export const getAllDepartmentSequences = asyncHandler(async (req, res) => {
    const result = await departmentSequenceService.getAllDepartmentSequencesService(req.query);
    res.status(200).json({ success: true, data: result });
});

export const addDepartmentSequence = asyncHandler(async (req, res) => {
    const newDepartmentSequence = await departmentSequenceService.addDepartmentSequenceService(req);
    res.status(201).json({ success: true, message: req.__('messages.record_created_successfully', { record: req.__('model.department_sequence') }), data: newDepartmentSequence });
});

export const bulkUpdateDepartmentSequence = asyncHandler(async (req, res) => {
    const result = await departmentSequenceService.bulkUpdateDepartmentSequenceService(req);
    const message = result.updated.length > 0 ? req.__('messages.records_updated_successfully', { record: req.__('model.department_sequence') }) : req.__('messages.no_records_updated');
    res.status(200).json({
        success: true,
        message: message,
        data: {
            updated: result.updated,
            message: result.message,
            failed: result.failed,
            totalProcessed: result.totalProcessed
        }
    });
});

export const deleteDepartmentSequence = asyncHandler(async (req, res) => {
    const { id } = req.params;

    // Check if any permit references this sequence
    const hasPermit = await Permit.exists({ currentLevel: id });

    if (hasPermit) {
        throw new Error(req.__('messages.cannot_delete_department_sequences_with_permits'));
    }

    const result = await departmentSequenceService.deleteOne(req);
    res.json(result);
});

export const deleteDepartmentSequences = asyncHandler(async (req, res) => {
    const { ids } = req.body;

    if (!Array.isArray(ids) || ids.length === 0) {
        throw new Error(req.__('messages.no_department_sequences_selected'));
    }

    const usedSequences = await Permit.find({ currentLevel: { $in: ids } })
        .distinct('currentLevel');

    if (usedSequences.length > 0) {
        throw new Error(
            req.__('messages.cannot_delete_department_sequences_with_permits')
        );
    }

    const result = await departmentSequenceService.deleteBulk(req);
    res.json(result);
});

