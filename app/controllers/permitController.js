import DepartmentSequence from '../models/DepartmentSequence.js';
import Permit from '../models/Permit.js';
import PermitService from '../services/permitService.js';
import asyncHandler from '../utils/asyncHandler.js';

const permitService = new PermitService();

// Get all permits with filters
export const getAllPermits = asyncHandler(async (req, res) => {
    const result = await permitService.getAllPermitsService(req.query);
    res.status(200).json({ success: true, data: result });
});

// Get permit by ID
export const getPermitById = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const permit = await permitService.getPermitByIdService(id);
    res.status(200).json({ success: true, data: permit });
});

// Create new permit
export const createPermit = asyncHandler(async (req, res) => {
    const permit = await permitService.createPermitService(req);
    res.status(201).json({
        success: true,
        message: req.__('messages.record_created_successfully', { item: req.__('model.permit') }),
        data: permit
    });
});

// Update permit
export const updatePermit = asyncHandler(async (req, res) => {
    const permit = await permitService.updatePermitService(req);
    res.status(200).json({
        success: true,
        message: req.__('messages.record_updated_successfully', { item: req.__('model.permit') }),
        data: permit
    });
});

// Update permit status (approve/decline)
export const updatePermitStatus = asyncHandler(async (req, res) => {
    const permit = await permitService.updatePermitStatusService(req);
    res.status(200).json({
        success: true,
        message: req.__('messages.record_updated_successfully', { item: req.__('model.permit') }),
        data: permit
    });
});

// Update person status within permit
export const declinePerson = asyncHandler(async (req, res) => {
    const permit = await permitService.declinePersonService(req);
    res.status(200).json({
        success: true,
        message: req.__('messages.record_updated_successfully', { item: req.__('model.permit') }),
        data: permit
    });
});

// Delete permit (soft delete)
export const deletePermit = asyncHandler(async (req, res) => {
    const permit = await Permit.findById(req.params.id);
    const startingLevelId = await DepartmentSequence.findOne({ departmentId: permit.startingDepartmentId }).select('_id').lean();
    if (permit.currentLevel.toString() !== startingLevelId._id.toString()) {
        throw new Error(req.__('messages.cannot_update_permit_under_process'));
    }

    const result = await permitService.deleteOne(req);
    res.json(result);
});

// Get permit statistics
export const getPermitStats = asyncHandler(async (req, res) => {
    const stats = await permitService.getPermitStatsService(req.query);
    res.status(200).json({ success: true, data: stats });
});