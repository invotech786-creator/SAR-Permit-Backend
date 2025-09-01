import JobTitleService from '../services/jobTitleService.js';
import { requiredUnless } from '../utils/customValidation.js';
import asyncHandler from '../utils/asyncHandler.js';

const jobTitleService = new JobTitleService();

export const getAllJobTitles = asyncHandler(async (req, res) => {
    const result = await jobTitleService.getAllJobTitlesService(req.query);
    res.status(200).json({ success: true, data: result });
});



export const addJobTitle = asyncHandler(async (req, res) => {
    requiredUnless(req.body.nameAr, req.body.nameEn, req.__('validation.required', { field: req.__('fields.nameEn_field') }));
    const newJobTitle = await jobTitleService.addJobTitleService(req);
    res.status(201).json({ success: true, message: req.__('messages.record_created_successfully', { record: req.__('model.job_title') }), data: newJobTitle });
});

export const getJobTitleById = asyncHandler(async (req, res) => {
    const { id } = req.params;

    const jobTitle = await jobTitleService.getJobTitleById(id);

    res.status(200).json({
        success: true,
        message: req.__('messages.retrieved_successfully'),
        data: jobTitle
    });
});


export const updateJobTitle = asyncHandler(async (req, res) => {
    const updatedJobTitle = await jobTitleService.updateJobTitleService(req);

    res.status(200).json({
        success: true,
        message: req.__('messages.record_updated_successfully', { record: req.__('model.jobTitle') }),
        data: updatedJobTitle
    });
});


export const deleteJobTitle = asyncHandler(async (req, res) => {
    const result = await jobTitleService.deleteOne(req);
    res.json(result);
});

export const deleteJobTitles = asyncHandler(async (req, res) => {
    const result = await jobTitleService.deleteBulk(req);
    res.json(result);
});

export const toggleJobTitlesActivity = asyncHandler(async (req, res) => {
    const result = await jobTitleService.toggleBulkStatus(req);
    res.json(result);
});