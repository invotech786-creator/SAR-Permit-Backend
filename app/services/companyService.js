import Company from "../models/Company.js";
import mongoose from 'mongoose';
import BaseService from "./baseService.js";

export default class CompanyService extends BaseService {

    constructor() {
        super(Company)
    }
    // Get paginated companies with search
    async getAllCompaniesService({ page = 1, limit = 10, search = '', status = 'all' }) {
        const skip = (page - 1) * limit;
        const searchQuery = search ? {
            $or: [
                { nameAr: { $regex: search, $options: 'i' } },
                { nameEn: { $regex: search, $options: 'i' } },
                { email: { $regex: search, $options: 'i' } }
            ]
        } : {};
        const validStatus = ['active', 'inactive', 'all'];
        if (!validStatus.includes(status)) {
            throw new Error('Invalid status');
        }
        const filter = { ...searchQuery };
        if (status !== 'all') {
            filter.isActive = status === 'active';
        }
        const companies = await Company.find(searchQuery)
            .populate('createdBy', 'nameEn nameAr username')
            .populate('modifiedBy', 'nameEn nameAr username')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(parseInt(limit));

        const total = await Company.countDocuments(searchQuery);

        return {
            companies,
            current: parseInt(page),
            pages: Math.ceil(total / limit),
            total
        };
    };


    // Get one company by ID
    async getCompanyByIdService(req) {
        const id = req.params.id;
        if (!mongoose.Types.ObjectId.isValid(id)) return null;

        return await Company.findById(id)
            .populate('createdBy', 'nameEn nameAr username')
            .populate('modifiedBy', 'nameEn nameAr username');
    };

    async addCompanyService(req) {
        const data = req.body;
        const createdBy = req.user.userId;
        const { nameEn, nameAr, address, address_ar, email, phone } = data;

        const newCompany = new Company({ nameEn, nameAr, address, address_ar, email, phone, createdBy });

        await newCompany.save();

        return newCompany;
    }

    async updateCompanyService(req) {
        const data = req.body;
        const id = req.params.id;
        const modifiedBy = req.user.userId;
        const __ = req.__ || ((key) => key);

        if (!mongoose.Types.ObjectId.isValid(id)) {
            throw new Error(__('validation.invalid_id'));
        }

        const company = await Company.findById(id);
        if (!company) {
            return null;
        }

        const allowedFields = ['nameEn', 'nameAr', 'address', 'address_ar', 'email', 'phone', 'isActive'];

        for (const field of allowedFields) {
            if (data[field] !== undefined) {
                company[field] = data[field];
            }
        }

        company.modifiedBy = modifiedBy;
        company.updatedAt = new Date();

        await company.save();

        await company.populate([
            { path: 'createdBy', select: 'nameEn nameAr username' },
            { path: 'modifiedBy', select: 'nameEn nameAr username' }
        ]);

        return company;
    }

}


