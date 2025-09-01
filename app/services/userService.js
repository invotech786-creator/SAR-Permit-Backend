import User from '../models/User.js';
import Role from '../models/Role.js';
import mongoose from 'mongoose';
import { uploadFileToS3 } from '../utils/fileUploadService.js';
import BaseService from './baseService.js';
import Company from '../models/Company.js';
import { usersFilters } from '../models/filters/userFilters.js';
import Department from '../models/Department.js';
import JobTitle from '../models/JobTitle.js';


export default class UserService extends BaseService {

    constructor() {
        super(User);
    }
    // Get paginated users with search
    async getAllUsersService(req) {
        const { page = 1, limit = 10 } = req.query;

        const skip = (page - 1) * limit;

        const filters = usersFilters(req);

        const users = await User.find(filters)
            .populate('roleId', 'nameAr nameEn description isSuperAdmin')
            .populate('companyId', 'nameAr nameEn')
            .populate('jobTitleId', 'nameAr nameEn')
            .populate('departmentId', 'nameAr nameEn')
            .populate('createdBy', 'nameEn username')
            .populate('modifiedBy', 'nameEn username')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(parseInt(limit));

        // Filter out super admins from the results
        const filteredUsers = users.filter(user => !user.roleId?.isSuperAdmin);

        const counts = await User.aggregate([
            { $match: { isDeleted: false } },
            {
                $lookup: {
                    from: 'roles',
                    localField: 'roleId',
                    foreignField: '_id',
                    as: 'role',
                },
            },
            {
                $match: {
                    $or: [
                        { 'role.isSuperAdmin': { $ne: true } },
                        { role: { $size: 0 } },
                    ],
                },
            },
            {
                $group: {
                    _id: null,
                    total: { $sum: 1 },
                    activeCount: {
                        $sum: { $cond: [{ $eq: ['$isActive', true] }, 1, 0] },
                    },
                    inactiveCount: {
                        $sum: { $cond: [{ $eq: ['$isActive', false] }, 1, 0] },
                    },
                },
            },
        ]);

        const totalUsers = counts.length > 0 ? counts[0].total : 0;
        const totalActive = counts.length > 0 ? counts[0].activeCount : 0;
        const totalInactive = counts.length > 0 ? counts[0].inactiveCount : 0;

        const activePercentage = totalUsers > 0 ? Math.round((totalActive / totalUsers) * 100) : 0;
        const inactivePercentage = totalUsers > 0 ? Math.round((totalInactive / totalUsers) * 100) : 0;

        return {
            users: filteredUsers,
            activeCount: totalActive,
            activePercentage: activePercentage,
            inactiveCount: totalInactive,
            inactivePercentage: inactivePercentage,
            current: parseInt(page),
            pages: Math.ceil(totalUsers / limit),
            totalUsers
        };
    };

    // Get one user by ID
    async getUserByIdService(req) {
        const id = req.params.id;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            throw new Error('messages.invalid_id');
        }

        return User.findById(id)
            .populate('roleId', 'nameAr nameEn description')
            .populate('companyId', 'nameAr nameEn')
            .populate('departmentId', 'nameAr nameEn')
            .populate('createdBy', 'nameEn username')
            .populate('modifiedBy', 'nameEn username');
    };

    // Add new user
    async addUserService(req) {
        const data = req.body;
        const createdBy = req.user.userId;
        const { nameAr, nameEn, email, phone, username, password, roleId, companyId, departmentId, jobTitleId } = data;

        if (roleId && mongoose.Types.ObjectId.isValid(roleId)) {
            const roleExists = await Role.findById(roleId);
            if (!roleExists) {
                throw new Error(req.__('messages.invalid_role_id'));
            }
        }

        if (companyId && mongoose.Types.ObjectId.isValid(companyId)) {
            const companyExists = await Company.findById(companyId);
            if (!companyExists) throw new Error(req.__('messages.invalid_company_id'));
        }

        if (departmentId && mongoose.Types.ObjectId.isValid(departmentId)) {
            const departmentExists = await Department.findById(departmentId);
            if (!departmentExists) throw new Error(req.__('messages.invalid_department_id'));
        }

        if (jobTitleId && mongoose.Types.ObjectId.isValid(jobTitleId)) {
            const jobTitleExists = await JobTitle.findById(jobTitleId);
            if (!jobTitleExists) throw new Error(req.__('messages.invalid_job_title_id'));
        }


        const existingUser = await User.findOne({
            $or: [{ username }, { email }]
        });
        if (existingUser) throw new Error(req.__('messages.username_or_email_exists'));

        // Handle file upload if a new file is provided
        let profilePicUrl = null;
        if (req.file) {
            try {
                profilePicUrl = await uploadFileToS3(
                    req.file.buffer,
                    req.file.originalname,
                    'profile-pictures'
                );
            } catch (error) {
                console.error('File upload error:', error);
                throw new Error('File upload failed: ' + error.message);
            }
        }

        const newUser = new User({
            nameAr, nameEn, email, phone, username, password, roleId, companyId, departmentId, createdBy, profilePic: profilePicUrl, jobTitleId
        });

        await newUser.save();
        await newUser.populate([
            { path: 'roleId', select: 'nameAr nameEn description' },
            { path: 'createdBy', select: 'nameEn username' },
            { path: 'modifiedBy', select: 'nameEn username' },
            { path: 'companyId', select: 'nameAr nameEn' },
            { path: 'departmentId', select: 'nameAr nameEn' },
            { path: 'jobTitleId', select: 'nameAr nameEn' },
        ]);

        return newUser;
    };


    // Update user
    async updateUserService(req) {
        const data = req.body;
        const id = req.params.id;
        const modifiedBy = req.user.userId;
        if (!mongoose.Types.ObjectId.isValid(id)) return null;

        const user = await User.findById(id);
        if (!user) return null;

        // Ensure data is an object
        if (!data || typeof data !== 'object') {
            throw new Error('Invalid request data');
        }

        const { nameAr, nameEn, email, phone, username, password, roleId, companyId, departmentId, jobTitleId } = data;

        if (roleId && mongoose.Types.ObjectId.isValid(roleId)) {
            const roleExists = await Role.findById(roleId);
            if (!roleExists) throw new Error(req.__('messages.invalid_role_id'));
        }

        if (companyId && mongoose.Types.ObjectId.isValid(companyId)) {
            const companyExists = await Company.findById(companyId);
            if (!companyExists) throw new Error(req.__('messages.invalid_company_id'));
        }

        if (departmentId && mongoose.Types.ObjectId.isValid(departmentId)) {
            const departmentExists = await Department.findById(departmentId);
            if (!departmentExists) throw new Error(req.__('messages.invalid_department_id'));
        }

        if (jobTitleId && mongoose.Types.ObjectId.isValid(jobTitleId)) {
            const jobTitleExists = await JobTitle.findById(jobTitleId);
            if (!jobTitleExists) throw new Error(req.__('messages.invalid_job_title_id'));
        }


        if (username || email) {
            const duplicateQuery = {
                _id: { $ne: id },
                $or: []
            };
            if (username) duplicateQuery.$or.push({ username });
            if (email) duplicateQuery.$or.push({ email });

            const existingUser = await User.findOne(duplicateQuery);
            if (existingUser) throw new Error(req.__('messages.username_or_email_exists'));
        }


        // Handle file upload if a new file is provided
        let profilePicUrl = null;
        if (req.file) {
            try {
                profilePicUrl = await uploadFileToS3(
                    req.file.buffer,
                    req.file.originalname,
                    'profile-pictures'
                );
            } catch (error) {
                console.error('File upload error:', error);
                throw new Error('File upload failed: ' + error.message);
            }
        }

        user.modifiedBy = modifiedBy;

        // Update only the fields that are provided (not undefined)
        if (data.nameAr !== undefined) user.nameAr = data.nameAr;
        if (data.nameEn !== undefined) user.nameEn = data.nameEn;
        if (data.email !== undefined) user.email = data.email;
        if (data.phone !== undefined) user.phone = data.phone;
        if (data.username !== undefined) user.username = data.username;
        if (data.password !== undefined) user.password = data.password;
        if (data.roleId !== undefined) user.roleId = data.roleId;
        if (data.jobTitleId !== undefined) user.jobTitleId = data.jobTitleId;
        if (data.companyId !== undefined) user.companyId = data.companyId;
        if (data.departmentId !== undefined) user.departmentId = data.departmentId;
        if (data.isActive !== undefined) user.isActive = data.isActive;
        if (profilePicUrl) {
            user.profilePic = profilePicUrl;
        } else if (data.profilePic?.trim() === "") {
            user.profilePic = null;
        }

        await user.save();

        // Populate the fields after saving
        await user.populate([
            { path: 'roleId', select: 'nameAr nameEn description' },
            { path: 'createdBy', select: 'nameEn username' },
            { path: 'modifiedBy', select: 'nameEn username' },
            { path: 'companyId', select: 'nameAr nameEn' },
            { path: 'departmentId', select: 'nameAr nameEn' },
            { path: 'jobTitleId', select: 'nameAr nameEn' }
        ]);
        return user;
    };

    // Check if user has specific permission
    async hasPermission(userId, subject, action) {
        try {
            // Get user with populated role
            const user = await User.findById(userId).populate('roleId');

            if (!user || !user.roleId) {
                return false;
            }
            const role = user.roleId;

            // Check if user has full permissions
            if (role.has_full_permission) {
                return true;
            }

            // Check if user is system owner
            if (role.isSuperAdmin) {
                return true;
            }


            // Check specific permissions in the permissions object
            if (role.permissions && typeof role.permissions === 'object') {
                const subjectPermissions = role.permissions[subject];
                if (subjectPermissions && subjectPermissions.includes(action)) {
                    return true;
                }
            }

            return false;
        } catch (error) {
            console.error('Error checking permission:', error);
            return false;
        }
    };
}
