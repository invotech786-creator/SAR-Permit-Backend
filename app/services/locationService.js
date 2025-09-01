import Location from '../models/Location.js'; // adjust path as needed
import mongoose from 'mongoose';
import BaseService from './baseService.js';


export default class LocationService extends BaseService {

    constructor() {
        super(Location);
    }
    async getAllLocationsService(query) {
        const page = parseInt(query.page) || 1;
        const limit = parseInt(query.limit) || 20;
        const skip = (page - 1) * limit;
        const filter = {};
        const status = query.status || 'all';
        const validStatus = ['active', 'inactive', 'all'];
        if (!validStatus.includes(status)) {
            throw new Error('Invalid status');
        }
        if (status !== 'all') {
            filter.isActive = status === 'active';
        }

        const locations = await Location.find(filter)
            .skip(skip)
            .limit(limit)
            .sort({ createdAt: -1 });

        return locations;
    };

    async getLocationByIdService(req) {
        const id = req.params.id;
        if (!mongoose.Types.ObjectId.isValid(id)) {
            throw new Error('messages.invalid_id');
        }
        const location = await Location.findById(id);
        return location;
    };

    async addLocationService(req) {
        const locationData = req.body;
        const createdBy = req.user.userId;

        const location = new Location({
            nameEn: locationData.nameEn?.trim(),
            nameAr: locationData.nameAr?.trim(),
            isActive: locationData.isActive ?? true,
            createdBy: createdBy,
        });

        await location.save();
        return location;
    };

    async updateLocationService(req) {
        const data = req.body;
        const id = req.params.id;
        const modifiedBy = req.user.userId;

        if (!mongoose.Types.ObjectId.isValid(id)) throw new Error(req.__('validation.invalid_id'));

        const location = await Location.findById(id);
        if (!location) return null;

        if (data.nameEn) location.nameEn = data.nameEn;
        if (data.nameAr) location.nameAr = data.nameAr;
        if (data.isActive !== undefined) location.isActive = data.isActive;

        location.modifiedBy = modifiedBy;
        location.updatedAt = new Date();

        await location.save();

        // Repopulate references manually after save
        await location.populate('createdBy', 'nameEn nameAr username');
        await location.populate('modifiedBy', 'nameEn nameAr username');

        return location;
    };
}
