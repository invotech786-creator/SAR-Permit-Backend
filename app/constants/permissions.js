// Complete module information including names and descriptions
export const MODULE_INFO = {
  'user-management': {
    name: 'User Management',
    description: 'M user-related operations'
  },
  'company-management': {
    name: 'Company Management',
    description: 'Manage company information, settings, and organizational data'
  },
  'role-management': {
    name: 'Role Management',
    description: 'Create and configure user roles and their permissions'
  },
  'job-title-management': {
    name: 'Job Title Management',
    description: 'Manage job titles and position definitions'
  },
  'department-management': {
    name: 'Department Management',
    description: 'Manage departments and organizational units'
  },
  'permit-management': {
    name: 'Permit Management',
    description: 'Manage permits, approvals, and permit-related operations'
  },
  'settings-management': {
    name: 'Settings Management',
    description: 'Configure system settings and application preferences'
  },
  'export-management': {
    name: 'Export Management',
    description: 'Handle data export, report generation, and export-related operations'
  }
};

// Legacy support - extract descriptions only
export const MODULE_DESCRIPTIONS = Object.keys(MODULE_INFO).reduce((acc, key) => {
  acc[key] = MODULE_INFO[key].description;
  return acc;
}, {});

// Permission definitions with IDs, names, and metadata
export const PERMISSION_DEFINITIONS = [
  // User Management (IDs: 1-6)
  { id: 1, key: 'USER_VIEW', name: 'user-management:view', module: 'user-management', action: 'view', displayName: 'View Users' },
  { id: 2, key: 'USER_CREATE', name: 'user-management:create', module: 'user-management', action: 'create', displayName: 'Create Users' },
  { id: 3, key: 'USER_UPDATE', name: 'user-management:update', module: 'user-management', action: 'update', displayName: 'Update Users' },
  { id: 4, key: 'USER_DELETE', name: 'user-management:delete', module: 'user-management', action: 'delete', displayName: 'Delete Users' },
  { id: 5, key: 'USER_BULK_DELETE', name: 'user-management:bulk-delete', module: 'user-management', action: 'bulk-delete', displayName: 'Bulk Delete Users' },
  { id: 6, key: 'USER_TOGGLE_ACTIVITY', name: 'user-management:toggle-activity', module: 'user-management', action: 'toggle-activity', displayName: 'Toggle User Status' },

  // Company Management (IDs: 7-12)
  { id: 7, key: 'COMPANY_VIEW', name: 'company-management:view', module: 'company-management', action: 'view', displayName: 'View Companies' },
  { id: 8, key: 'COMPANY_CREATE', name: 'company-management:create', module: 'company-management', action: 'create', displayName: 'Create Companies' },
  { id: 9, key: 'COMPANY_UPDATE', name: 'company-management:update', module: 'company-management', action: 'update', displayName: 'Update Companies' },
  { id: 10, key: 'COMPANY_DELETE', name: 'company-management:delete', module: 'company-management', action: 'delete', displayName: 'Delete Companies' },
  { id: 11, key: 'COMPANY_BULK_DELETE', name: 'company-management:bulk-delete', module: 'company-management', action: 'bulk-delete', displayName: 'Bulk Delete Companies' },
  { id: 12, key: 'COMPANY_TOGGLE_ACTIVITY', name: 'company-management:toggle-activity', module: 'company-management', action: 'toggle-activity', displayName: 'Toggle Company Status' },

  // Job Title Management (IDs: 13-18)
  { id: 13, key: 'JOB_TITLE_VIEW', name: 'job-title-management:view', module: 'job-title-management', action: 'view', displayName: 'View Job Titles' },
  { id: 14, key: 'JOB_TITLE_CREATE', name: 'job-title-management:create', module: 'job-title-management', action: 'create', displayName: 'Create Job Titles' },
  { id: 15, key: 'JOB_TITLE_UPDATE', name: 'job-title-management:update', module: 'job-title-management', action: 'update', displayName: 'Update Job Titles' },
  { id: 16, key: 'JOB_TITLE_DELETE', name: 'job-title-management:delete', module: 'job-title-management', action: 'delete', displayName: 'Delete Job Titles' },
  { id: 17, key: 'JOB_TITLE_BULK_DELETE', name: 'job-title-management:bulk-delete', module: 'job-title-management', action: 'bulk-delete', displayName: 'Bulk Delete Job Titles' },
  { id: 18, key: 'JOB_TITLE_TOGGLE_ACTIVITY', name: 'job-title-management:toggle-activity', module: 'job-title-management', action: 'toggle-activity', displayName: 'Toggle Job Title Status' },

  // Department Management (IDs: 37-43)
  { id: 37, key: 'DEPARTMENT_VIEW', name: 'department-management:view', module: 'department-management', action: 'view', displayName: 'View Departments' },
  { id: 38, key: 'DEPARTMENT_CREATE', name: 'department-management:create', module: 'department-management', action: 'create', displayName: 'Create Departments' },
  { id: 39, key: 'DEPARTMENT_UPDATE', name: 'department-management:update', module: 'department-management', action: 'update', displayName: 'Update Departments' },
  { id: 40, key: 'DEPARTMENT_DELETE', name: 'department-management:delete', module: 'department-management', action: 'delete', displayName: 'Delete Departments' },
  { id: 41, key: 'DEPARTMENT_BULK_DELETE', name: 'department-management:bulk-delete', module: 'department-management', action: 'bulk-delete', displayName: 'Bulk Delete Departments' },
  { id: 42, key: 'DEPARTMENT_TOGGLE_ACTIVITY', name: 'department-management:toggle-activity', module: 'department-management', action: 'toggle-activity', displayName: 'Toggle Department Status' },
  { id: 43, key: 'DEPARTMENT_HISTORY', name: 'department-management:history', module: 'department-management', action: 'history', displayName: 'View Department History' },


  // Role Management (IDs: 19-26)
  { id: 19, key: 'ROLE_VIEW', name: 'role-management:view', module: 'role-management', action: 'view', displayName: 'View Roles' },
  { id: 20, key: 'ROLE_CREATE', name: 'role-management:create', module: 'role-management', action: 'create', displayName: 'Create Roles' },
  { id: 21, key: 'ROLE_UPDATE', name: 'role-management:update', module: 'role-management', action: 'update', displayName: 'Update Roles' },
  { id: 22, key: 'ROLE_DELETE', name: 'role-management:delete', module: 'role-management', action: 'delete', displayName: 'Delete Roles' },
  { id: 23, key: 'ROLE_BULK_DELETE', name: 'role-management:bulk-delete', module: 'role-management', action: 'bulk-delete', displayName: 'Bulk Delete Roles' },
  { id: 24, key: 'ROLE_TOGGLE_ACTIVITY', name: 'role-management:toggle-activity', module: 'role-management', action: 'toggle-activity', displayName: 'Toggle Role Status' },
  { id: 25, key: 'ROLE_GET_PERMISSIONS', name: 'role-management:get-permissions', module: 'role-management', action: 'get-permissions', displayName: 'Get Permissions' },
  { id: 26, key: 'ROLE_GET_USERS', name: 'role-management:get-users', module: 'role-management', action: 'get-users', displayName: 'Get Role Users' },

  // Permit Management (IDs: 30-36)
  { id: 30, key: 'PERMIT_VIEW', name: 'permit-management:view', module: 'permit-management', action: 'view', displayName: 'View Permits' },
  { id: 31, key: 'PERMIT_CREATE', name: 'permit-management:create', module: 'permit-management', action: 'create', displayName: 'Create Permits' },
  { id: 32, key: 'PERMIT_UPDATE', name: 'permit-management:update', module: 'permit-management', action: 'update', displayName: 'Update Permits' },
  { id: 33, key: 'PERMIT_DELETE', name: 'permit-management:delete', module: 'permit-management', action: 'delete', displayName: 'Delete Permits' },
  { id: 34, key: 'PERMIT_APPROVE', name: 'permit-management:approve', module: 'permit-management', action: 'approve', displayName: 'Approve Permits' },
  { id: 35, key: 'PERMIT_REJECT', name: 'permit-management:reject', module: 'permit-management', action: 'reject', displayName: 'Reject Permits' },
  { id: 36, key: 'PERMIT_HISTORY', name: 'permit-management:history', module: 'permit-management', action: 'history', displayName: 'View Permit History' },

  // Settings Management (IDs: 27-28)
  { id: 27, key: 'SETTINGS_VIEW', name: 'settings-management:view', module: 'settings-management', action: 'view', displayName: 'View Settings' },
  { id: 28, key: 'SETTINGS_UPDATE', name: 'settings-management:update', module: 'settings-management', action: 'update', displayName: 'Update Settings' },

  // Export Management (IDs: 56-57)
  { id: 29, key: 'EXPORT_DATA', name: 'export-management:data', module: 'export-management', action: 'data', displayName: 'Export Data' }
];

// Create PERMISSIONS object from definitions (backward compatibility)
export const PERMISSIONS = PERMISSION_DEFINITIONS.reduce((acc, perm) => {
  acc[perm.key] = perm.name;
  return acc;
}, {});


// Utility functions for permission management
export const getPermissionById = (id) => {
  return PERMISSION_DEFINITIONS.find(perm => perm.id === id);
};

export const getPermissionByName = (name) => {
  return PERMISSION_DEFINITIONS.find(perm => perm.name === name);
};

export const getPermissionsByModule = (module) => {
  return PERMISSION_DEFINITIONS.filter(perm => perm.module === module);
};

export const getAllModules = () => {
  return [...new Set(PERMISSION_DEFINITIONS.map(perm => perm.module))];
};

export const getPermissionIdsArray = () => {
  return PERMISSION_DEFINITIONS.map(perm => perm.id);
};

export const getPermissionNamesArray = () => {
  return PERMISSION_DEFINITIONS.map(perm => perm.name);
};

// Create maps for quick lookups
export const PERMISSION_ID_TO_NAME = PERMISSION_DEFINITIONS.reduce((acc, perm) => {
  acc[perm.id] = perm.name;
  return acc;
}, {});

export const PERMISSION_NAME_TO_ID = PERMISSION_DEFINITIONS.reduce((acc, perm) => {
  acc[perm.name] = perm.id;
  return acc;
}, {});

// Legacy exports (backward compatibility)
export const ALL_PERMISSIONS = Object.values(PERMISSIONS);
export const GROUPED_PERMISSIONS = ALL_PERMISSIONS.reduce((acc, perm) => {
  const [resource, action] = perm.split(':');

  if (!acc[resource]) {
    acc[resource] = [];
  }

  if (!acc[resource].includes(action)) {
    acc[resource].push(action);
  }

  return acc;
}, {});

export const Has_ALL_PERMISSIONS = ALL_PERMISSIONS.reduce((acc, perm) => {
  const [resource, action] = perm.split(':');

  if (!acc[resource]) {
    acc[resource] = {};
  }

  // Mark as true
  acc[resource][action] = true;

  return acc;
}, {});

// New structured permissions by module
export const STRUCTURED_PERMISSIONS = PERMISSION_DEFINITIONS.reduce((acc, perm) => {
  if (!acc[perm.module]) {
    acc[perm.module] = [];
  }

  acc[perm.module].push({
    id: perm.id,
    action: perm.action,
    name: perm.name,
    displayName: perm.displayName
  });

  return acc;
}, {});