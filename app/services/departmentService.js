import Department from '../models/Department.js';  // Adjust path as needed
import mongoose from 'mongoose';
import BaseService from './baseService.js';
import DepartmentSequence from '../models/DepartmentSequence.js';

export default class DepartmentService extends BaseService {

    constructor() {
        super(Department)
    }

    async getAllDepartmentsService(query) {
        // Optional: you can handle filters, pagination, or sorting from query params here
        // For now, just return all active departments
        // Example pagination (if you want):        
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

        const departments = await Department.find(filter)
            .skip(skip)
            .limit(limit)
            .populate('createdBy', 'nameEn nameAr username')
            .populate('modifiedBy', 'nameEn nameAr username')
            .populate('sequence', 'departmentId sequence');

        const sortedDepartments = departments.sort((a, b) => {
            const seqA = a.sequence?.sequence ?? Infinity; // departments without sequence go last
            const seqB = b.sequence?.sequence ?? Infinity;
            return seqA - seqB; // ascending order
        });

        return sortedDepartments;
    };


    async addDepartmentService(req) {
        const departmentData = req.body;
        const createdBy = req.user.userId;

        // Create the department first
        const department = new Department({
            nameEn: departmentData.nameEn?.trim(),
            nameAr: departmentData.nameAr?.trim(),
            isActive: departmentData.isActive ?? true,
            createdBy: createdBy
        });

        try {
            await department.save(); // Only proceed if this succeeds

            const lastSequence = await DepartmentSequence.findOne()
                .sort({ sequence: -1 })
                .select('sequence');

            // Calculate next sequence number (start from 1 if no sequences exist)
            const nextSequence = lastSequence ? lastSequence.sequence + 1 : 1;

            // Create department sequence
            const departmentSequence = new DepartmentSequence({
                departmentId: department._id,
                sequence: nextSequence,
                createdBy: createdBy,
            });

            await departmentSequence.save();

            await department.populate('createdBy', 'nameEn nameAr username');

            return {
                department,
                sequence: departmentSequence
            };
        } catch (error) {
            throw new Error(`Failed to add department: ${error.message}`);
        }
    }


    async updateDepartmentService(req) {
        const data = req.body;
        const id = req.params.id;
        const modifiedBy = req.user.userId;

        if (!mongoose.Types.ObjectId.isValid(id)) throw new Error(req.__('validation.invalid_id'));

        const department = await Department.findById(id);
        if (!department) throw new Error(req.__('validation.record_not_found', { record: req.__('model.department') }));

        if (data.nameEn) department.nameEn = data.nameEn;
        if (data.nameAr) department.nameAr = data.nameAr;
        if (data.isActive !== undefined) department.isActive = data.isActive;

        department.modifiedBy = modifiedBy;
        department.updatedAt = new Date();

        await department.save();

        // Repopulate references manually after save
        await department.populate('createdBy', 'nameEn nameAr username');
        await department.populate('modifiedBy', 'nameEn nameAr username');

        return department;
    };
}
