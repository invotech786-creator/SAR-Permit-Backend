import { requiredUnless } from '../utils/customValidation.js';
import asyncHandler from '../utils/asyncHandler.js';
import DepartmentService from '../services/departmentService.js';
import Permit from '../models/Permit.js';
import DepartmentSequence from '../models/DepartmentSequence.js';
import DepartmentSequenceService from '../services/departmentSequenceService.js';

const departmentService = new DepartmentService();

export const getAllDepartments = asyncHandler(async (req, res) => {
    const result = await departmentService.getAllDepartmentsService(req.query);
    res.status(200).json({ success: true, data: result });
});

export const addDepartment = asyncHandler(async (req, res) => {
    requiredUnless(req.body.nameAr, req.body.nameEn, req.__('validation.required', { field: req.__('fields.nameEn_field') }));
    const newDepartment = await departmentService.addDepartmentService(req);
    res.status(201).json({ success: true, message: req.__('messages.record_created_successfully', { record: req.__('model.department') }), data: newDepartment });
});

export const updateDepartment = asyncHandler(async (req, res) => {
    const updatedDepartment = await departmentService.updateDepartmentService(req);

    res.status(200).json({
        success: true,
        message: req.__('messages.record_updated_successfully', { record: req.__('model.department') }),
        data: updatedDepartment
    });
});

export const deleteDepartment = asyncHandler(async (req, res) => {
    const { id } = req.params;

    // Get the department sequence
    const sequence = await DepartmentSequence.findOne({ departmentId: id }).select('_id').lean();
    if (sequence) {
        const hasPermit = await Permit.exists({ currentLevel: sequence._id });

        if (hasPermit) {
            throw new Error(req.__('messages.cannot_delete_department_with_permits_in_the_current_level'));
        }
    }
    const departmentSequenceService = new DepartmentSequenceService();
    req.params.id = sequence._id;

    await departmentSequenceService.deleteOne(req);
    // Delete the department
    req.params.id = id;
    const result = await departmentService.deleteOne(req);
    res.json(result);
});


export const deleteDepartments = asyncHandler(async (req, res) => {
    const { ids } = req.body; // array of department IDs

    if (!Array.isArray(ids) || ids.length === 0) {
        throw new Error(req.__('messages.no_departments_selected'));
    }

    // Get sequences for all departments
    const sequences = await DepartmentSequence.find({ departmentId: { $in: ids } })
        .select('_id departmentId')
        .lean();

    // Map departmentId => sequenceId
    const deptSequenceMap = {};
    const sequenceIds = []; // collect all sequence IDs
    sequences.forEach(seq => {
        deptSequenceMap[seq.departmentId.toString()] = seq._id;
        sequenceIds.push(seq._id);
    });

    // Check permits for all sequences
    const usedSequences = await Permit.find({ currentLevel: { $in: sequenceIds } })
        .distinct('currentLevel');
    
    if (usedSequences.length > 0) {
        throw new Error(
            req.__('messages.cannot_delete_department_with_permits_in_the_current_level')
        );
    }

    // Delete department sequences
    if (sequenceIds.length > 0) {
        const departmentSequenceService = new DepartmentSequenceService();
        req.body.ids = sequenceIds;
        await departmentSequenceService.deleteBulk(req);
    }

    req.body.ids = ids;
    // Delete the departments
    const result = await departmentService.deleteBulk(req);
    res.json(result);
});



export const toggleDepartmentsActivity = asyncHandler(async (req, res) => {
    const result = await departmentService.toggleBulkStatus(req);
    res.json(result);
});
