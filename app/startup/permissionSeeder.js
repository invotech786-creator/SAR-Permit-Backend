import Permission from '../models/Permission.js';
import { PERMISSION_DEFINITIONS as permissions } from '../constants/permissions.js';


export const seedPermissions = async () => {
  try {
    console.log('Seeding permissions...');

    for (const permissionData of permissions) {
      const existingPermission = await Permission.findOne({
        $or: [
          { id: permissionData.id },
          { key: permissionData.key },
          { name: permissionData.name }
        ]
      });

      if (!existingPermission) {
        await Permission.create(permissionData);
        console.log(`Created permission: ${permissionData.key}`);
      } else {
        // Update existing permission with new data
        await Permission.findOneAndUpdate(
          { id: permissionData.id },
          permissionData,
          { new: true }
        );
        console.log(`Updated permission: ${permissionData.key}`);
      }
    }

    console.log('Permissions seeding completed successfully');
  } catch (error) {
    console.error('Error seeding permissions:', error);
    throw error;
  }
};