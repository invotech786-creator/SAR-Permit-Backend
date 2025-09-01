import SettingService from '../services/settingService.js';
import asyncHandler from '../utils/asyncHandler.js';

// Create a new setting

export const addSetting = asyncHandler(async (req, res) => {
    const newSetting = await SettingService.addSettingService(req);
    res.status(201).json({
        success: true,
        message: req.__('messages.record_created_successfully', { record: req.__('model.setting') }),
        data: newSetting
    });
});

// Get all settings
export const getAllSettings = asyncHandler(async (req, res) => {
    const result = await SettingService.getAllSettingsService(req);
    res.status(200).json({
        success: true,
        data: result,
    });
});

// Get setting by ID
export const getSettingById = asyncHandler(async (req, res) => {
    const setting = await SettingService.getSettingByIdService(req);
    res.status(200).json({
        success: true,
        message: req.__('messages.record_fetched_successfully', { record: req.__('model.setting') }),
        data: setting
    });
});


// Update setting
export const updateSetting = asyncHandler(async (req, res) => {
    const updatedSetting = await SettingService.updateSettingService(req);
    res.status(200).json({
        success: true,
        message: req.__('messages.record_updated_successfully', { record: req.__('model.setting') }),
        data: updatedSetting
    });
});


// Get settings by category
export const getSettingsByCategory = asyncHandler(async (req, res) => {
    const settings = await SettingService.getSettingsByCategoryService(req);
    res.status(200).json({
        success: true,
        message: req.__('messages.records_fetched_successfully', { record: req.__('model.settings') }),
        data: settings
    });
});


// Bulk update settings
export const bulkUpdateSettings = asyncHandler(async (req, res) => {
    const result = await SettingService.bulkUpdateSettingsService(req);
    res.status(200).json({
        success: true,
        message: req.__('messages.records_updated_successfully', { record: req.__('model.settings') }),
        data: result
    });
});

// Toggle setting status
export const toggleSettingStatus = asyncHandler(async (req, res) => {
    const setting = await SettingService.toggleSettingStatusService(req);
    res.status(200).json({
        success: true,
        message: req.__('messages.status_updated_successfully', { record: req.__('model.setting') }),
        data: setting
    });
});