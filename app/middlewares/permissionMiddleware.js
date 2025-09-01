import UserService from '../services/userService.js';

const userService = new UserService();

export const checkPermission = (subject, action) => {
  return async (req, res, next) => {
    try {
      const userId = req.user?.userId;
      
      if (!userId) {
        return res.status(401).json({ 
          success: false,
          message: 'Authentication required' 
        });
      }
      
      const hasPermission = await userService.hasPermission(userId, subject, action);
      
      if (!hasPermission) {
        return res.status(403).json({ 
          success: false,
          message: 'Access denied - Insufficient permissions' 
        });
      }
      
      next();
    } catch (error) {
      console.error('Permission check error:', error);
      res.status(500).json({
        success: false,
        message: 'Permission check failed'
      });
    }
  };
};

// Predefined permission checks
export const requireUserRead = checkPermission('user-management', 'read');
export const requireUserCreate = checkPermission('user-management', 'create');
export const requireUserUpdate = checkPermission('user-management', 'update');
export const requireUserDelete = checkPermission('user-management', 'delete');

export const requireCompanyRead = checkPermission('company-management', 'read');
export const requireCompanyCreate = checkPermission('company-management', 'create');
export const requireCompanyUpdate = checkPermission('company-management', 'update');
export const requireCompanyDelete = checkPermission('company-management', 'delete');

export const requireRoleRead = checkPermission('role-management', 'read');
export const requireRoleCreate = checkPermission('role-management', 'create');
export const requireRoleUpdate = checkPermission('role-management', 'update');
export const requireRoleDelete = checkPermission('role-management', 'delete');

export const requireJobTitleView = checkPermission('job-title-management', 'view');
export const requireJobTitleCreate = checkPermission('job-title-management', 'create');
export const requireJobTitleUpdate = checkPermission('job-title-management', 'update');
export const requireJobTitleDelete = checkPermission('job-title-management', 'delete');
export const requireJobTitleBulkDelete = checkPermission('job-title-management', 'bulk-delete');
export const requireJobTitleToggleActivity = checkPermission('job-title-management', 'toggle-activity');

export const requireDepartmentView = checkPermission('department-management', 'view');
export const requireDepartmentCreate = checkPermission('department-management', 'create');
export const requireDepartmentUpdate = checkPermission('department-management', 'update');
export const requireDepartmentDelete = checkPermission('department-management', 'delete');
export const requireDepartmentBulkDelete = checkPermission('department-management', 'bulk-delete');
export const requireDepartmentToggleActivity = checkPermission('department-management', 'toggle-activity');

export const requireDepartmentSequenceView = checkPermission('department-sequence-management', 'view');
export const requireDepartmentSequenceCreate = checkPermission('department-sequence-management', 'create');
export const requireDepartmentSequenceUpdate = checkPermission('department-sequence-management', 'update');
export const requireDepartmentSequenceDelete = checkPermission('department-sequence-management', 'delete');
export const requireDepartmentSequenceBulkDelete = checkPermission('department-sequence-management', 'bulk-delete');
export const requireDepartmentSequenceToggleActivity = checkPermission('department-sequence-management', 'toggle-activity');

export const requirePermitView = checkPermission('permit-management', 'view');
export const requirePermitCreate = checkPermission('permit-management', 'create');
export const requirePermitUpdate = checkPermission('permit-management', 'update');
export const requirePermitDelete = checkPermission('permit-management', 'delete');
export const requirePermitBulkDelete = checkPermission('permit-management', 'bulk-delete');
export const requirePermitToggleActivity = checkPermission('permit-management', 'toggle-activity');

