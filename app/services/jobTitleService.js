import JobTitle from '../models/JobTitle.js';  // Adjust path as needed
import mongoose from 'mongoose';
import BaseService from './baseService.js';

export default class JobTitleService extends BaseService {

    constructor() {
        super(JobTitle)
    }

    async getAllJobTitlesService(query) {
        const page = parseInt(query.page) || 1;
        const limit = parseInt(query.limit) || 20;
        const skip = (page - 1) * limit;
        const filter = {};
        const status = query.status || 'all';
        const sortBy = query.sortBy || 'createdAt';
        const sortOrder = query.sortOrder || 'desc';


        const validStatus = ['active', 'inactive', 'all'];
        if (!validStatus.includes(status)) {
            throw new Error('Invalid status');
        }
        if (status !== 'all') {
            filter.isActive = status === 'active';
        }

        const jobTitles = await JobTitle.find(filter)
            .skip(skip)
            .limit(limit)
            .populate('createdBy', 'nameEn nameAr username')
            .populate('modifiedBy', 'nameEn nameAr username')
            .sort({ [sortBy]: sortOrder === 'desc' ? -1 : 1 });
        return jobTitles;
    };

    async getJobTitleById(id) {
        try {
            const jobTitle = await this.model.findById(id)
                .populate('createdBy', 'nameEn nameAr username')
                .populate('modifiedBy', 'nameEn nameAr username')
                .lean();

            if (!jobTitle || jobTitle.isDeleted) {
                throw new Error('JobTitle not found');
            }

            return jobTitle;
        } catch (error) {
            throw error;
        }
    }

    async addJobTitleService(req) {
        const jobTitleData = req.body;
        const createdBy = req.user.userId;

        const jobTitle = new JobTitle({
            nameEn: jobTitleData.nameEn?.trim(),
            nameAr: jobTitleData.nameAr?.trim(),
            description: jobTitleData.description?.trim(),
            createdBy: createdBy,
        });

        await jobTitle.save();

        return jobTitle;
    };

    async updateJobTitleService(req) {
        const data = req.body;
        const id = req.params.id;
        const modifiedBy = req.user.userId;

        if (!mongoose.Types.ObjectId.isValid(id)) throw new Error(req.__('validation.invalid_id'));

        const jobTitle = await JobTitle.findById(id);
        if (!jobTitle) return null;

        if (data.nameEn) jobTitle.nameEn = data.nameEn;
        if (data.nameAr) jobTitle.nameAr = data.nameAr;
        if (data.description) jobTitle.description = data.description;
        if (data.isActive !== undefined) jobTitle.isActive = data.isActive;

        jobTitle.modifiedBy = modifiedBy;
        jobTitle.updatedAt = new Date();

        await jobTitle.save();

        // Repopulate references manually after save
        await jobTitle.populate('createdBy', 'nameEn nameAr username');
        await jobTitle.populate('modifiedBy', 'nameEn nameAr username');

        return jobTitle;
    };
}