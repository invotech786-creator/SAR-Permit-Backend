import User from '../models/User.js';
import Role from '../models/Role.js';
import Company from '../models/Company.js';

// Seed super admin user
export const seedSuperAdmin = async () => {
    try {
        const superAdminRole = await Role.findOne({ nameEn: 'Super Admin' });
        if (!superAdminRole) {
            console.error('Super admin role not found');
            return;
        }

        const existingSuperAdmin = await User.findOne({ username: 'superadmin' });
        if (!existingSuperAdmin) {
            const superAdmin = new User({
                nameAr: 'المشرف العام',
                nameEn: 'Super Administrator',
                email: 'superadmin@pmo.com',
                phone: '+966501234567',
                username: 'superadmin',
                password: 'SuperAdmin123!',
                roleId: superAdminRole._id,
                isActive: true
            });

            await superAdmin.save();
            console.log('Super admin user created successfully');
            console.log('Username: superadmin');
            console.log('Password: SuperAdmin123!');
        } else {
            console.log('Super admin user already exists');
        }
    } catch (error) {
        console.error('Error seeding super admin:', error);
    }
};

// Seed regular admin user
export const seedAdmin = async () => {
    try {
        const adminRole = await Role.findOne({ nameEn: 'Admin' });
        if (!adminRole) {
            console.error('Admin role not found');
            return;
        }

        const existingAdmin = await User.findOne({ username: 'admin' });
        if (!existingAdmin) {
            const admin = new User({
                nameAr: 'مدير النظام',
                nameEn: 'System Administrator',
                email: 'admin@pmo.com',
                phone: '+966502345678',
                username: 'admin',
                password: 'Admin123!',
                roleId: adminRole._id,
                isActive: true
            });

            await admin.save();
            console.log('Admin user created successfully');
            console.log('Username: admin');
            console.log('Password: Admin123!');
        } else {
            console.log('Admin user already exists');
        }
    } catch (error) {
        console.error('Error seeding admin:', error);
    }
};

// Seed dummy users
export const seedDummyUsers = async () => {
    try {
        const roles = await Role.find({});
        const companies = await Company.find({});
        
        if (roles.length === 0) {
            console.error('No roles found for dummy users');
            return;
        }

        const userRole = roles.find(role => role.nameEn === 'User') || roles[0];

        const dummyUsers = [
            {
                nameAr: 'المستخدم الأول',
                nameEn: 'User 1',
                email: 'user1@test.com',
                phone: '+966501234567',
                username: 'user1',
                password: 'User123!',
                roleId: userRole._id,
                companyId: companies.length > 0 ? companies[0]._id : null,
                isActive: true,
                profilePic: null
            },
        ];

        for (const userData of dummyUsers) {
            const existingUser = await User.findOne({ 
                $or: [
                    { username: userData.username },
                    { email: userData.email }
                ]
            });
            
            if (!existingUser) {
                const user = new User(userData);
                await user.save();
                console.log(`Created dummy user: ${userData.username}`);
            } else {
                console.log(`User ${userData.username} already exists, skipping`);
            }
        }

        console.log('Dummy users seeding completed');
    } catch (error) {
        console.error('Error seeding dummy users:', error);
    }
};
