import Role from '../models/Role.js';
import Permission from '../models/Permission.js';

// Seed default roles
export const seedRoles = async () => {
    try {
        // Get all permissions to assign to Super Admin
        const allPermissions = await Permission.find({});
        const allPermissionIds = allPermissions.map(p => p.id);

        const roles = [
            {
                nameEn: 'Super Admin',
                nameAr: 'مدير النظام',
                description: 'Super Administrator with full access',
                has_full_permission: true,
                isSuperAdmin: true,
                permissionIds: allPermissionIds,
                deleted_at: null,
                updated_at: new Date()
            },
            {
                nameEn: 'Admin',
                nameAr: 'مدير',
                description: 'Administrator with user management access',
                has_full_permission: false,
                updated_at: new Date()
            },
            {
                nameEn: 'User',
                nameAr: 'مستخدم',
                description: 'Regular user with basic access',
                permissions: {},
                has_full_permission: false,
                updated_at: new Date()
            }
        ];

        for (const roleData of roles) {
            const existingRole = await Role.findOne({ nameEn: roleData.nameEn });
            if (!existingRole) {
                await Role.create(roleData);
                console.log(`Role '${roleData.nameEn}' created successfully`);
            } else if (roleData.nameEn === 'Super Admin') {
                // Update existing Super Admin role with all permissions
                await Role.findOneAndUpdate(
                    { nameEn: 'Super Admin' },
                    { 
                        permissionIds: allPermissionIds,
                        has_full_permission: true,
                        isSuperAdmin: true
                    },
                    { new: true }
                );
                console.log('Super Admin role updated with all permissions');
            }
        }
    } catch (error) {
        console.error('Error seeding roles:', error);
    }
};
