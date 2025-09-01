import CompanyService from '../services/companyService.js';
import asyncHandler from '../utils/asyncHandler.js';

const companyService = new CompanyService();

export const addCompany = asyncHandler(async (req, res) => {
    const newCompany = await companyService.addCompanyService(req);
    res.status(201).json({
        success: true,
        message: req.__('messages.record_created_successfully', { record: req.__('model.company') }),
        data: { company: newCompany }
    });
});


export const updateCompany = asyncHandler(async (req, res) => {
    const updatedCompany = await companyService.updateCompanyService(req);

    res.status(200).json({
        success: true,
        message: req.__('messages.record_updated_successfully', { record: req.__('model.company') }),
        data: { company: updatedCompany }
    });
});

export const getAllCompanies = asyncHandler(async (req, res) => {
    const result = await companyService.getAllCompaniesService(req.query);
    res.status(200).json({ success: true, data: result });
});

export const getCompanyById = asyncHandler(async (req, res) => {
    const company = await companyService.getCompanyByIdService(req.params.id);
    if (!company) {
        return res.status(404).json({ success: false, message: req.__('messages.company_not_found') });
    }
    res.status(200).json({ success: true, data: { company } });
});


export const deleteCompany = asyncHandler(async (req, res) => {
    const result = await companyService.deleteOne(req);
    res.json(result);
});

export const deleteCompanies = asyncHandler(async (req, res) => {
    const result = await companyService.deleteBulk(req);
    res.json(result);
});

export const toggleCompaniesActivity = asyncHandler(async (req, res) => {
    const result = await companyService.toggleBulkStatus(req);
    res.json(result);
});
