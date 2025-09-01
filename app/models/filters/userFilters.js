import mongoose from 'mongoose';


export const usersFilters = (req) => {
    const { roleId, companyId, jobTitleId, status = 'all', search = '', departmentId } = req.query;

    let filters = {};

    // Search query
    if (search) {
        filters.$or = [
            { nameAr: { $regex: search, $options: 'i' } },
            { nameEn: { $regex: search, $options: 'i' } },
            { email: { $regex: search, $options: 'i' } },
            { username: { $regex: search, $options: 'i' } },
            { phone: { $regex: search, $options: 'i' } },
        ];
    }

    // Status filter
    const validStatus = ['active', 'inactive', 'all'];
    if (!validStatus.includes(status)) {
        throw new Error('Invalid status');
    }

    if (status !== 'all') {
        filters.isActive = status === 'active';
    }

    // Role filter
    if (roleId && mongoose.Types.ObjectId.isValid(roleId)) {
        filters.roleId = roleId;
    }

    // Company filter
    if (companyId && mongoose.Types.ObjectId.isValid(companyId)) {
        filters.companyId = companyId;
    }

    // department filter
    if (departmentId && mongoose.Types.ObjectId.isValid(departmentId)) {
        filters.departmentId = departmentId;
    }

    if (jobTitleId && mongoose.Types.ObjectId.isValid(jobTitleId)) {
        filters.jobTitleId = jobTitleId;
    }

    return filters;
}