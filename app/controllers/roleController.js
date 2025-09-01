import { ALL_PERMISSIONS, GROUPED_PERMISSIONS, PERMISSION_DEFINITIONS, STRUCTURED_PERMISSIONS, MODULE_DESCRIPTIONS, MODULE_INFO, getAllModules } from '../constants/permissions.js';
import RoleService from '../services/roleService.js';
import asyncHandler from '../utils/asyncHandler.js';
const roleService = new RoleService();

export const getAllRoles = asyncHandler(async (req, res) => {
  const result = await roleService.getAllRolesService(req.query);
  res.status(200).json({ success: true, data: result });
});

export const getAllPermissions = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true, data: {
      ALL_PERMISSIONS,
      GROUPED_PERMISSIONS,
    }
  });
});

export const getStructuredPermissions = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true, 
    data: {
      permissions: PERMISSION_DEFINITIONS,
      structuredPermissions: STRUCTURED_PERMISSIONS,
      modules: getAllModules(),
      moduleDescriptions: MODULE_DESCRIPTIONS,
      moduleInfo: MODULE_INFO
    }
  });
});

export const getRoleById = asyncHandler(async (req, res) => {
  const role = await roleService.getRoleByIdService(req);
  if (!role) {
    return res.status(404).json({ success: false, message: req.__('messages.record_not_found', { record: req.__('model.role') }) });
  }
  res.status(200).json({ success: true, data: { role } });
});


export const addRole = asyncHandler(async (req, res) => {
  const newRole = await roleService.addRoleService(req);
  res.status(201).json({
    success: true,
    message: req.__('messages.record_created_successfully', { record: req.__('model.role') }),
    data: newRole
  });
});


export const updateRole = asyncHandler(async (req, res) => {
  const updatedRole = await roleService.updateRoleService(req);
  if (!updatedRole) {
    return res.status(404).json({ success: false, message: req.__('messages.record_not_found', { record: req.__('model.role') }) });
  }
  res.status(200).json({
    success: true,
    message: req.__('messages.record_updated_successfully', { record: req.__('model.role') }),
    data: updatedRole
  });
});

export const deleteRole = asyncHandler(async (req, res) => {
  const result = await roleService.deleteOne(req);
  res.json(result);
});


export const bulkDeleteRoles = asyncHandler(async (req, res) => {
  const result = await roleService.deleteBulk(req);
  res.json(result);
});


export const bulkToggleRoles = asyncHandler(async (req, res) => {
  const result = await roleService.toggleBulkStatus(req);
  res.json(result);
});

export const getUsersByRole = asyncHandler(async (req, res) => {
  const users = await roleService.getUsersByRoleService(req);
  if (!users) {
    return res.status(404).json({ success: false, message: req.__('messages.record_not_found', { record: req.__('model.role') }) });
  }
  res.status(200).json({ success: true, data: { users } });
});

export const getPermissionGroups = asyncHandler(async (req, res) => {
  const permissionGroups = Object.keys(STRUCTURED_PERMISSIONS).map(module => ({
    module: module,
    name: MODULE_INFO[module]?.name || module,
    description: MODULE_INFO[module]?.description || '',
    permissions: STRUCTURED_PERMISSIONS[module]
  }));

  res.status(200).json({
    success: true,
    data: {
      permissionGroups,
      moduleInfo: MODULE_INFO
    }
  });
});

export const addRoleWithPermissionIds = asyncHandler(async (req, res) => {
  const newRole = await roleService.addRoleWithPermissionIds(req);
  res.status(201).json({
    success: true,
    message: req.__('messages.record_created_successfully', { record: req.__('model.role') }),
    data: newRole
  });
});

export const updateRoleWithPermissionIds = asyncHandler(async (req, res) => {
  const updatedRole = await roleService.updateRoleWithPermissionIds(req);
  if (!updatedRole) {
    return res.status(404).json({ success: false, message: req.__('messages.record_not_found', { record: req.__('model.role') }) });
  }
  res.status(200).json({
    success: true,
    message: req.__('messages.record_updated_successfully', { record: req.__('model.role') }),
    data: updatedRole
  });
});

export const getRoleByIdWithPermissionIds = asyncHandler(async (req, res) => {
  const role = await roleService.getRoleByIdWithPermissionIds(req);
  if (!role) {
    return res.status(404).json({ success: false, message: req.__('messages.record_not_found', { record: req.__('model.role') }) });
  }
  res.status(200).json({ success: true, data: { role } });
});