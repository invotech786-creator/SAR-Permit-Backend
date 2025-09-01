import Permission from '../models/Permission.js';
import Module from '../models/Module.js';
import asyncHandler from '../utils/asyncHandler.js';

/**
 * Get permission groups organized by modules
 * Returns data in the format expected by the frontend:
 * {
 *   "module-name": {
 *     "permissions": [{ id, name }],
 *     "moduleDescriptions": "description"
 *   }
 * }
 */
export const getPermissionGroups = asyncHandler(async (req, res) => {
  try {
    // Fetch all active permissions and modules from database
    const [permissions, modules] = await Promise.all([
      Permission.find({ isActive: true, isDeleted: false }).sort({ id: 1 }),
      Module.find({ isActive: true, isDeleted: false }).sort({ order: 1 })
    ]);

    // Create a map of modules for quick lookup
    const moduleMap = {};
    modules.forEach(module => {
      moduleMap[module.key] = module;
    });

    // Group permissions by module
    const groupedPermissions = {};
    
    permissions.forEach(permission => {
      const moduleKey = permission.module;
      
      if (!groupedPermissions[moduleKey]) {
        groupedPermissions[moduleKey] = {
          permissions: [],
          moduleDescriptions: moduleMap[moduleKey]?.descriptionEn || ''
        };
      }
      
      groupedPermissions[moduleKey].permissions.push({
        id: permission.id.toString(),
        name: permission.displayName
      });
    });

    res.status(200).json({
      success: true,
      data: groupedPermissions
    });
  } catch (error) {
    console.error('Error fetching permission groups:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch permission groups'
    });
  }
});