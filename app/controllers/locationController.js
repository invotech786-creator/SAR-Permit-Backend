import LocationService from '../services/locationService.js';
import { requiredUnless } from '../utils/customValidation.js';
import asyncHandler from '../utils/asyncHandler.js';

const locationService = new LocationService();


export const getAllLocations = asyncHandler(async (req, res) => {
    const result = await locationService.getAllLocationsService(req.query);
    res.status(200).json({ success: true, data: result });
});

export const addLocation = asyncHandler(async (req, res) => {
    requiredUnless(req.body.nameAr, req.body.nameEn, req.__('validation.required', { field: req.__('fields.nameEn_field') }));
    const newLocation = await locationService.addLocationService(req);
    res.status(201).json({ success: true, message: req.__('messages.record_created_successfully', { record: req.__('model.location') }), data: newLocation });
});

export const updateLocation = asyncHandler(async (req, res) => {
    const updatedLocation = await locationService.updateLocationService(req);

    res.status(200).json({
        success: true,
        message: req.__('messages.record_updated_successfully', { record: req.__('model.location') }),
        data: updatedLocation 
    });
});

export const deleteLocation = asyncHandler(async (req, res) => {
    const result = await locationService.deleteOne(req);
    res.json(result);
});


export const deleteLocations = asyncHandler(async (req, res) => {
    const result = await locationService.deleteBulk(req);
    res.json(result);
});


export const toggleLocationsActivity = asyncHandler(async (req, res) => {
    const result = await locationService.toggleBulkStatus(req);
    res.json(result);
});

