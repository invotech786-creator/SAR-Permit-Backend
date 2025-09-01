import Role from '../models/Role.js';
import User from '../models/User.js';
import mongoose from 'mongoose';
import BaseService from './baseService.js';
import PermissionService from './permissionService.js';


export default class RoleService extends BaseService {

    constructor() {
        super(Role)
    }
    // Get paginated roles with search
    async getAllRolesService({ page = 1, limit = 10, search = '' }) {
        const skip = (page - 1) * limit;
        const searchQuery = { isSuperAdmin: false };

        if (search) {
            searchQuery.$or = [
                { nameEn: { $regex: search, $options: 'i' } },
                { nameAr: { $regex: search, $options: 'i' } },
                { descriptionAr: { $regex: search, $options: 'i' } },
                { descriptionEn: { $regex: search, $options: 'i' } },
            ];
        }

        const roles = await Role.find(searchQuery)
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(parseInt(limit));

        const total = await Role.countDocuments(searchQuery);

        // Transform roles to include permission IDs instead of legacy format
        const transformedRoles = await Promise.all(roles.map(async role => {
            const permissionIds = await this.convertLegacyPermissionsToIds(role.permissions);
            const roleObj = role.toObject();
            // Replace permissions field with permission IDs (keeping field name as 'permissions' for frontend compatibility)
            delete roleObj.permissions;
            return {
                ...roleObj,
                permissions: permissionIds.map(id => id.toString()) // Convert to strings for frontend consistency
            };
        }));

        return {
            roles: transformedRoles,
            current: parseInt(page),
            pages: Math.ceil(total / limit),
            total
        };
    };

    // Get one role by ID
    async getRoleByIdService(req) {
        const id = req.params.id;
        if (!mongoose.Types.ObjectId.isValid(id)) return null;

        const role = await Role.findById(id);
        if (!role) return null;

        // Transform role to include permission IDs
        const permissionIds = await this.convertLegacyPermissionsToIds(role.permissions);
        const roleObj = role.toObject();
        // Replace permissions field with permission IDs (keeping field name as 'permissions' for frontend compatibility)
        delete roleObj.permissions;
        return {
            ...roleObj,
            permissions: permissionIds.map(id => id.toString()) // Convert to strings for frontend consistency
        };
    };

    // Add new role
    async addRoleService(req) {
        const data = req.body;
        const createdBy = req.user.userId;
        const { nameEn, nameAr, descriptionAr, descriptionEn, permissions, isActive, has_full_permission } = data;

        let finalPermissions = {};

        // Handle permissions - can be either legacy format or permission IDs array
        if (permissions !== undefined) {
            if (Array.isArray(permissions)) {
                // New format: array of permission IDs (strings or numbers)
                const permissionIds = permissions.map(id => parseInt(id));
                
                // Validate permission IDs
                const permissionIdToNameMap = await PermissionService.getPermissionIdToNameMap();
                const invalidIds = permissionIds.filter(id => !permissionIdToNameMap[id]);
                if (invalidIds.length > 0) {
                    throw new Error(`Invalid permission IDs: ${invalidIds.join(', ')}`);
                }
                
                // Convert permission IDs to legacy format for storage
                finalPermissions = await this.convertPermissionIdsToLegacy(permissionIds);
            } else if (typeof permissions === 'object') {
                // Legacy format: nested object structure
                const groupedPermissions = await PermissionService.getGroupedPermissions();
                for (const [resource, actions] of Object.entries(permissions)) {
                    if (!groupedPermissions[resource]) {
                        throw new Error(`Invalid permission module: ${resource}`);
                    }

                    // Handle both array format and object format
                    if (Array.isArray(actions)) {
                        // Array format: ["read", "create", "update"]
                        for (const action of actions) {
                            if (!groupedPermissions[resource].includes(action)) {
                                throw new Error(`Invalid action '${action}' for resource '${resource}'`);
                            }
                        }
                    } else if (typeof actions === 'object') {
                        // Object format: {"read": true, "create": false}
                        for (const [action, enabled] of Object.entries(actions)) {
                            if (!groupedPermissions[resource].includes(action)) {
                                throw new Error(`Invalid action '${action}' for resource '${resource}'`);
                            }
                        }
                    }
                }
                finalPermissions = permissions;
            }
        }

        const newRole = new Role({
            nameEn,
            nameAr,
            descriptionAr,
            descriptionEn,
            permissions: finalPermissions,
            createdBy,
            isActive: isActive !== undefined ? isActive : true,
            has_full_permission: has_full_permission || false
        });

        await newRole.save();
        
        // Return role with permission IDs instead of legacy format
        const permissionIds = await this.convertLegacyPermissionsToIds(newRole.permissions);
        const roleObj = newRole.toObject();
        delete roleObj.permissions;
        return {
            ...roleObj,
            permissions: permissionIds.map(id => id.toString()) // Convert to strings for frontend consistency
        };
    };

    // Update role
    async updateRoleService(req) {
        const id = req.params.id;
        const data = req.body;
        const modifiedBy = req.user.userId;

        if (!mongoose.Types.ObjectId.isValid(id)) return null;

        const role = await Role.findById(id);
        if (!role) return null;

        const { nameEn, nameAr, descriptionAr, descriptionEn, permissions, isActive, has_full_permission } = data;

        // Handle permissions - can be either legacy format or permission IDs array
        if (permissions !== undefined) {
            if (Array.isArray(permissions)) {
                // New format: array of permission IDs (strings or numbers)
                const permissionIds = permissions.map(id => parseInt(id));
                
                // Validate permission IDs
                const permissionIdToNameMap = await PermissionService.getPermissionIdToNameMap();
                const invalidIds = permissionIds.filter(id => !permissionIdToNameMap[id]);
                if (invalidIds.length > 0) {
                    throw new Error(`Invalid permission IDs: ${invalidIds.join(', ')}`);
                }
                
                // Convert permission IDs to legacy format for storage
                const legacyPermissions = await this.convertPermissionIdsToLegacy(permissionIds);
                role.permissions = legacyPermissions;
            } else if (typeof permissions === 'object') {
                // Legacy format: nested object structure
                const groupedPermissions = await PermissionService.getGroupedPermissions();
                for (const [resource, actions] of Object.entries(permissions)) {
                    if (!groupedPermissions[resource]) {
                        throw new Error(`Invalid permission module: ${resource}`);
                    }

                    // Handle both array format and object format
                    if (Array.isArray(actions)) {
                        // Array format: ["read", "create", "update"]
                        for (const action of actions) {
                            if (!groupedPermissions[resource].includes(action)) {
                                throw new Error(`Invalid action '${action}' for resource '${resource}'`);
                            }
                        }
                    } else if (typeof actions === 'object') {
                        // Object format: {"read": true, "create": false}
                        for (const [action, enabled] of Object.entries(actions)) {
                            if (!groupedPermissions[resource].includes(action)) {
                                throw new Error(`Invalid action '${action}' for resource '${resource}'`);
                            }
                        }
                    }
                }
                role.permissions = permissions;
            }
        }

        // Check if role is being deactivated
        const wasActive = role.isActive;
        const isBeingDeactivated = wasActive && isActive === false;

        // Conditionally update fields
        if (nameAr) role.nameAr = nameAr;
        if (nameEn) role.nameEn = nameEn;
        if (descriptionAr !== undefined) role.descriptionAr = descriptionAr;
        if (descriptionEn !== undefined) role.descriptionEn = descriptionEn;
        if (modifiedBy !== undefined) role.modifiedBy = modifiedBy;
        if (isActive !== undefined) role.isActive = isActive;
        if (has_full_permission !== undefined) role.has_full_permission = has_full_permission;

        await role.save();

        // Handle role deactivation - remove role from all users
        if (isBeingDeactivated && req.io) {
            const User = (await import('../models/User.js')).default;
            const usersWithRole = await User.find({ roleId: id, isDeleted: false });
            
            if (usersWithRole.length > 0) {
                // Remove role from all users
                await User.updateMany(
                    { roleId: id, isDeleted: false }, 
                    { $unset: { roleId: 1 } }
                );
                
                // Send WebSocket notifications to affected users
                usersWithRole.forEach(user => {
                    req.io.emit(`user:${user._id}:role-removed`, { 
                        userId: user._id.toString(),
                        roleId: id,
                        roleName: role.nameEn || role.nameAr,
                        message: 'Your role has been deactivated and removed from your account'
                    });
                    
                    // Also send permission update event to refresh permissions
                    req.io.emit(`user:${user._id}:permissions-updated`, { 
                        userId: user._id.toString(),
                        roleId: null,
                        message: 'Permissions updated due to role removal'
                    });
                });
                
                console.log(`🔄 Role deactivated: Removed role ${id} from ${usersWithRole.length} users and sent notifications`);
            }
        }

        if (permissions !== undefined && req.io) {
            const User = (await import('../models/User.js')).default;
            const usersWithRole = await User.find({ roleId: id, isDeleted: false });
            
            usersWithRole.forEach(user => {
                req.io.emit(`user:${user._id}:permissions-updated`, { 
                    userId: user._id.toString(),
                    roleId: id,
                    message: 'Role permissions have been updated'
                });
            });
            
            console.log(`Permission update events sent to ${usersWithRole.length} users with role: ${id}`);
        }

        // Return role with permission IDs instead of legacy format
        const permissionIds = await this.convertLegacyPermissionsToIds(role.permissions);
        const roleObj = role.toObject();
        delete roleObj.permissions;
        return {
            ...roleObj,
            permissions: permissionIds.map(id => id.toString()) // Convert to strings for frontend consistency
        };
    };

    // Get users by role ID
    async getUsersByRoleService(req) {
        const id = req.params.id;
        if (!mongoose.Types.ObjectId.isValid(id)) return null;

        // First check if role exists
        const role = await Role.findById(id);
        if (!role) return null;

        // Find all users with this role
        const users = await User.find({ roleId: id })
            .populate('companyId', 'nameEn nameAr')
            .select('-password')
            .sort({ createdAt: -1 });

        return users;
    };

    // Helper methods for permission conversion
    async convertPermissionIdsToLegacy(permissionIds) {
        const legacy = {};
        
        if (!Array.isArray(permissionIds)) {
            return legacy;
        }
        
        const permissionIdToNameMap = await PermissionService.getPermissionIdToNameMap();
        
        permissionIds.forEach(id => {
            const permissionName = permissionIdToNameMap[id];
            if (permissionName) {
                const [module, action] = permissionName.split(':');
                if (!legacy[module]) {
                    legacy[module] = {};
                }
                legacy[module][action] = true;
            }
        });
        
        return legacy;
    }
    
    async convertLegacyPermissionsToIds(legacyPermissions) {
        const ids = [];
        
        if (!legacyPermissions || typeof legacyPermissions !== 'object') {
            return ids;
        }
        
        const permissionNameToIdMap = await PermissionService.getPermissionNameToIdMap();
        
        Object.entries(legacyPermissions).forEach(([module, actions]) => {
            if (actions && typeof actions === 'object') {
                Object.entries(actions).forEach(([action, enabled]) => {
                    if (enabled) {
                        const permissionName = `${module}:${action}`;
                        const id = permissionNameToIdMap[permissionName];
                        if (id) {
                            ids.push(id);
                        }
                    }
                });
            }
        });
        
        return ids;
    }

    // Add role with permission IDs support
    async addRoleWithPermissionIds(req) {
        const data = req.body;
        const createdBy = req.user.userId;
        const { nameEn, nameAr, descriptionAr, descriptionEn, permissionIds, isActive, has_full_permission } = data;

        // Validate permission IDs
        if (permissionIds && Array.isArray(permissionIds)) {
            const permissionIdToNameMap = await PermissionService.getPermissionIdToNameMap();
            const invalidIds = permissionIds.filter(id => !permissionIdToNameMap[id]);
            if (invalidIds.length > 0) {
                throw new Error(`Invalid permission IDs: ${invalidIds.join(', ')}`);
            }
        }

        // Convert permission IDs to legacy format for storage
        const legacyPermissions = await this.convertPermissionIdsToLegacy(permissionIds || []);

        const newRole = new Role({
            nameEn,
            nameAr,
            descriptionAr,
            descriptionEn,
            permissions: legacyPermissions,
            createdBy,
            isActive: isActive !== undefined ? isActive : true,
            has_full_permission: has_full_permission || false
        });

        await newRole.save();
        
        // Return role with permission IDs
        return {
            ...newRole.toObject(),
            permissionIds: (permissionIds || []).map(id => id.toString()) // Convert to strings for frontend consistency
        };
    }

    // Update role with permission IDs support
    async updateRoleWithPermissionIds(req) {
        const id = req.params.id;
        const data = req.body;
        const modifiedBy = req.user.userId;

        if (!mongoose.Types.ObjectId.isValid(id)) return null;

        const role = await Role.findById(id);
        if (!role) return null;

        const { nameEn, nameAr, descriptionAr, descriptionEn, permissionIds, isActive, has_full_permission } = data;

        // Validate permission IDs if provided
        if (permissionIds && Array.isArray(permissionIds)) {
            const permissionIdToNameMap = await PermissionService.getPermissionIdToNameMap();
            const invalidIds = permissionIds.filter(id => !permissionIdToNameMap[id]);
            if (invalidIds.length > 0) {
                throw new Error(`Invalid permission IDs: ${invalidIds.join(', ')}`);
            }
        }

        // Check if role is being deactivated
        const wasActive = role.isActive;
        const isBeingDeactivated = wasActive && isActive === false;

        // Convert permission IDs to legacy format for storage
        if (permissionIds !== undefined) {
            const legacyPermissions = await this.convertPermissionIdsToLegacy(permissionIds);
            role.permissions = legacyPermissions;
        }

        // Update other fields
        if (nameAr) role.nameAr = nameAr;
        if (nameEn) role.nameEn = nameEn;
        if (descriptionAr !== undefined) role.descriptionAr = descriptionAr;
        if (descriptionEn !== undefined) role.descriptionEn = descriptionEn;
        if (modifiedBy !== undefined) role.modifiedBy = modifiedBy;
        if (isActive !== undefined) role.isActive = isActive;
        if (has_full_permission !== undefined) role.has_full_permission = has_full_permission;

        await role.save();

        // Handle role deactivation - remove role from all users
        if (isBeingDeactivated && req.io) {
            const User = (await import('../models/User.js')).default;
            const usersWithRole = await User.find({ roleId: id, isDeleted: false });
            
            if (usersWithRole.length > 0) {
                // Remove role from all users
                await User.updateMany(
                    { roleId: id, isDeleted: false }, 
                    { $unset: { roleId: 1 } }
                );
                
                // Send WebSocket notifications to affected users
                usersWithRole.forEach(user => {
                    req.io.emit(`user:${user._id}:role-removed`, { 
                        userId: user._id.toString(),
                        roleId: id,
                        roleName: role.nameEn || role.nameAr,
                        message: 'Your role has been deactivated and removed from your account'
                    });
                    
                    // Also send permission update event to refresh permissions
                    req.io.emit(`user:${user._id}:permissions-updated`, { 
                        userId: user._id.toString(),
                        roleId: null,
                        message: 'Permissions updated due to role removal'
                    });
                });
                
                console.log(`🔄 Role deactivated (v2): Removed role ${id} from ${usersWithRole.length} users and sent notifications`);
            }
        }

        // Notify all users with this role if permissions changed
        if (permissionIds !== undefined && req.io) {
            const User = (await import('../models/User.js')).default;
            const usersWithRole = await User.find({ roleId: id, isDeleted: false });
            
            usersWithRole.forEach(user => {
                req.io.emit(`user:${user._id}:permissions-updated`, { 
                    userId: user._id.toString(),
                    roleId: id,
                    message: 'Role permissions have been updated'
                });
            });
            
            console.log(`🔄 Permission update events sent to ${usersWithRole.length} users with role: ${id}`);
        }

        // Return role with permission IDs
        const currentPermissionIds = await this.convertLegacyPermissionsToIds(role.permissions);
        const roleObj = role.toObject();
        delete roleObj.permissions;
        return {
            ...roleObj,
            permissions: currentPermissionIds.map(id => id.toString()) // Convert to strings for frontend consistency
        };
    }

    // Get role by ID with permission IDs
    async getRoleByIdWithPermissionIds(req) {
        const id = req.params.id;
        if (!mongoose.Types.ObjectId.isValid(id)) return null;

        const role = await Role.findById(id);
        if (!role) return null;

        // Convert legacy permissions to permission IDs
        const permissionIds = await this.convertLegacyPermissionsToIds(role.permissions);
        const roleObj = role.toObject();
        delete roleObj.permissions;
        
        return {
            ...roleObj,
            permissions: permissionIds.map(id => id.toString()) // Convert to strings for frontend consistency
        };
    }

}
