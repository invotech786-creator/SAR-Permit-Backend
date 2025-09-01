/**
 * @swagger
 * tags:
 *   name: Roles
 *   description: Role management endpoints
 */

import express from 'express';
import { validateAddRole } from '../../middlewares/requests/roleValidator.js';
import { validateUpdateRole } from '../../middlewares/requests/roleValidator.js';
import { validateRequest } from '../../middlewares/requests/validateRequest.js';
import { authenticate } from '../../middlewares/auth.js';
import { requireRoleRead, requireRoleCreate, requireRoleUpdate, requireRoleDelete } from '../../middlewares/permissionMiddleware.js';
import {
  getAllRoles,
  getRoleById,
  addRole,
  updateRole,
  deleteRole,
  bulkDeleteRoles,
  bulkToggleRoles,
  getAllPermissions,
  getStructuredPermissions,
  getUsersByRole,
  getPermissionGroups,
  addRoleWithPermissionIds,
  updateRoleWithPermissionIds,
  getRoleByIdWithPermissionIds,
} from '../../controllers/roleController.js';

const router = express.Router();

// All routes require authentication
router.use(authenticate);

/**
 * @swagger
 * /roles:
 *   get:
 *     summary: Get all roles
 *     description: Retrieves a paginated list of roles with optional search.
 *     tags:
 *       - Roles
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Page number for pagination.
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *         description: Number of items per page.
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search term to filter roles by name or description.
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Successfully retrieved roles list.
 *       401:
 *         description: Unauthorized.
 *       403:
 *         description: Forbidden.
 *       500:
 *         description: Server error.
 */
router.get('/', requireRoleRead, getAllRoles);

/**
 * @swagger
 * /roles/{id}:
 *   get:
 *     summary: Get role by ID
 *     description: Retrieves a role by its unique ID.
 *     tags:
 *       - Roles
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: The unique ID of the role (MongoDB ObjectId).
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Successfully retrieved the role.
 *       400:
 *         description: Invalid ID format.
 *       401:
 *         description: Unauthorized.
 *       403:
 *         description: Forbidden.
 *       404:
 *         description: Role not found.
 *       500:
 *         description: Server error.
 */
router.get('/:id', requireRoleRead, getRoleById);

/**
 * @swagger
 * /roles:
 *   post:
 *     summary: Create a new role
 *     description: Creates a new role with specified permissions and details.
 *     tags:
 *       - Roles
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - nameAr
 *               - nameEn
 *             properties:
 *               nameAr:
 *                 type: string
 *                 minLength: 2
 *                 maxLength: 50
 *                 description: Role name in Arabic.
 *               nameEn:
 *                 type: string
 *                 minLength: 2
 *                 maxLength: 50
 *                 description: Role name in English.
 *               descriptionAr:
 *                 type: string
 *                 maxLength: 200
 *                 description: Role description in Arabic (optional).
 *               descriptionEn:
 *                 type: string
 *                 maxLength: 200
 *                 description: Role description in English (optional).
 *               permissions:
 *                 type: object
 *                 additionalProperties:
 *                   type: array
 *                   items:
 *                     type: string
 *                 description: Object of resources and their actions.
 *               isActive:
 *                 type: boolean
 *                 default: true
 *                 description: Whether the role is active.
 *               has_full_permission:
 *                 type: boolean
 *                 default: false
 *                 description: Whether the role has full system permissions.
 *     responses:
 *       201:
 *         description: Role created successfully.
 *       400:
 *         description: Validation error or invalid permissions.
 *       401:
 *         description: Unauthorized.
 *       403:
 *         description: Forbidden.
 *       500:
 *         description: Server error.
 */
router.post('/', requireRoleCreate, validateAddRole, validateRequest, addRole);

/**
 * @swagger
 * /roles/{id}:
 *   put:
 *     summary: Update a role
 *     description: Updates an existing role by its unique ID.
 *     tags:
 *       - Roles
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: The unique ID of the role (MongoDB ObjectId).
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - nameAr
 *               - nameEn
 *             properties:
 *               nameAr:
 *                 type: string
 *                 minLength: 2
 *                 maxLength: 50
 *                 description: Role name in Arabic.
 *               nameEn:
 *                 type: string
 *                 minLength: 2
 *                 maxLength: 50
 *                 description: Role name in English.
 *               descriptionAr:
 *                 type: string
 *                 maxLength: 200
 *                 description: Role description in Arabic (optional).
 *               descriptionEn:
 *                 type: string
 *                 maxLength: 200
 *                 description: Role description in English (optional).
 *               permissions:
 *                 type: object
 *                 additionalProperties:
 *                   type: array
 *                   items:
 *                     type: string
 *                 description: Object of resources and their actions.
 *               isActive:
 *                 type: boolean
 *                 description: Whether the role is active.
 *               has_full_permission:
 *                 type: boolean
 *                 description: Whether the role has full system permissions.
 *     responses:
 *       200:
 *         description: Role updated successfully.
 *       400:
 *         description: Validation error, invalid ID format, or invalid permissions.
 *       401:
 *         description: Unauthorized.
 *       403:
 *         description: Forbidden.
 *       404:
 *         description: Role not found.
 *       500:
 *         description: Server error.
 */
router.put('/:id', requireRoleUpdate, validateUpdateRole, validateRequest, updateRole);

/**
 * @swagger
 * /roles/{id}:
 *   delete:
 *     summary: Soft delete a user by ID
 *     tags:
 *       - Roles     
 *      security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: The ID of the user to delete
 *         schema:
 *           type: string
 *           format: objectId
 *     responses:
 *       200:
 *         description: Role deleted successfully
 *       400:
 *         description: Invalid user ID
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Cannot delete your own user
 *       404:
 *         description: Role not found
 */
router.delete('/:id', requireRoleDelete, deleteRole);

/**
 * @swagger
 * /roles/bulk-delete:
 *   delete:
 *     summary: Bulk delete Roles
 *     tags: [Roles]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - ids
 *             properties:
 *               ids:
 *                 type: array
 *                 items:
 *                   type: string
 *                 description: Array of user IDs to delete
 *     responses:
 *       200:
 *         description: Roles deleted successfully
 *       400:
 *         description: Invalid input
 */
router.post('/bulk-delete', requireRoleDelete, bulkDeleteRoles);

/**
 * @swagger
 * /roles/bulk/toggle-activity:
 *   put:
 *     summary: Toggle activity status for multiple roles
 *     tags: [Roles]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - ids
 *               - status
 *             properties:
 *               ids:
 *                 type: array
 *                 description: Array of user IDs to update
 *                 items:
 *                   type: string
 *                   format: objectId
 *               status:
 *                 type: boolean
 *                 description: New activity status (true = active, false = inactive)
 *     responses:
 *       200:
 *         description: Roles' activity status updated successfully
 *       400:
 *         description: Invalid role IDs or status
 *       401:
 *         description: Unauthorized
 */
router.post('/bulk-toggle', requireRoleUpdate, bulkToggleRoles);

/**
 * @swagger
 * /roles/{id}/users:
 *   get:
 *     summary: Get users by role ID
 *     description: Retrieves all users assigned to a specific role.
 *     tags:
 *       - Roles
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: The unique ID of the role (MongoDB ObjectId).
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Successfully retrieved users for the role.
 *       400:
 *         description: Invalid role ID format.
 *       401:
 *         description: Unauthorized.
 *       403:
 *         description: Forbidden.
 *       404:
 *         description: Role not found.
 *       500:
 *         description: Server error.
 */
router.get('/:id/users', requireRoleRead, getUsersByRole);

/**
 * @swagger
 * /roles/get/permissions:
 *   get:
 *     summary: Get all permissions
 *     description: Retrieves all permissions.
 *     tags:
 *       - Roles
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Successfully retrieved roles list.
 *       401:
 *         description: Unauthorized.
 *       403:
 *         description: Forbidden.
 *       500:
 *         description: Server error.
 */
router.get('/get/permissions', getAllPermissions);

/**
 * @swagger
 * /roles/get/structured-permissions:
 *   get:
 *     summary: Get structured permissions with IDs
 *     description: Retrieves all permissions with their IDs, modules, and structured format.
 *     tags:
 *       - Roles
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Successfully retrieved structured permissions.
 *       401:
 *         description: Unauthorized.
 *       403:
 *         description: Forbidden.
 *       500:
 *         description: Server error.
 */
router.get('/get/structured-permissions', getStructuredPermissions);

/**
 * @swagger
 * /roles/get/permission-groups:
 *   get:
 *     summary: Get permission groups with their permissions
 *     description: Retrieves all permission groups with their associated permissions and metadata.
 *     tags:
 *       - Roles
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Successfully retrieved permission groups.
 *       401:
 *         description: Unauthorized.
 *       403:
 *         description: Forbidden.
 *       500:
 *         description: Server error.
 */
router.get('/get/permission-groups', getPermissionGroups);

/**
 * @swagger
 * /roles/v2:
 *   post:
 *     summary: Create a new role with permission IDs (v2)
 *     description: Creates a new role using permission IDs instead of legacy permission format.
 *     tags:
 *       - Roles
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - nameAr
 *               - nameEn
 *             properties:
 *               nameAr:
 *                 type: string
 *                 description: Role name in Arabic.
 *               nameEn:
 *                 type: string
 *                 description: Role name in English.
 *               descriptionAr:
 *                 type: string
 *                 description: Role description in Arabic (optional).
 *               descriptionEn:
 *                 type: string
 *                 description: Role description in English (optional).
 *               permissionIds:
 *                 type: array
 *                 items:
 *                   type: number
 *                 description: Array of permission IDs.
 *               isActive:
 *                 type: boolean
 *                 default: true
 *                 description: Whether the role is active.
 *               has_full_permission:
 *                 type: boolean
 *                 default: false
 *                 description: Whether the role has full system permissions.
 *     responses:
 *       201:
 *         description: Role created successfully.
 *       400:
 *         description: Validation error or invalid permission IDs.
 *       401:
 *         description: Unauthorized.
 *       403:
 *         description: Forbidden.
 *       500:
 *         description: Server error.
 */
router.post('/v2', requireRoleCreate, addRoleWithPermissionIds);

/**
 * @swagger
 * /roles/v2/{id}:
 *   put:
 *     summary: Update a role with permission IDs (v2)
 *     description: Updates an existing role using permission IDs instead of legacy permission format.
 *     tags:
 *       - Roles
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: The unique ID of the role (MongoDB ObjectId).
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               nameAr:
 *                 type: string
 *                 description: Role name in Arabic.
 *               nameEn:
 *                 type: string
 *                 description: Role name in English.
 *               descriptionAr:
 *                 type: string
 *                 description: Role description in Arabic.
 *               descriptionEn:
 *                 type: string
 *                 description: Role description in English.
 *               permissionIds:
 *                 type: array
 *                 items:
 *                   type: number
 *                 description: Array of permission IDs.
 *               isActive:
 *                 type: boolean
 *                 description: Whether the role is active.
 *               has_full_permission:
 *                 type: boolean
 *                 description: Whether the role has full system permissions.
 *     responses:
 *       200:
 *         description: Role updated successfully.
 *       400:
 *         description: Validation error or invalid permission IDs.
 *       401:
 *         description: Unauthorized.
 *       403:
 *         description: Forbidden.
 *       404:
 *         description: Role not found.
 *       500:
 *         description: Server error.
 */
router.put('/v2/:id', requireRoleUpdate, updateRoleWithPermissionIds);

/**
 * @swagger
 * /roles/v2/{id}:
 *   get:
 *     summary: Get role by ID with permission IDs (v2)
 *     description: Retrieves a role by its unique ID with permission IDs included.
 *     tags:
 *       - Roles
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: The unique ID of the role (MongoDB ObjectId).
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Successfully retrieved the role with permission IDs.
 *       400:
 *         description: Invalid ID format.
 *       401:
 *         description: Unauthorized.
 *       403:
 *         description: Forbidden.
 *       404:
 *         description: Role not found.
 *       500:
 *         description: Server error.
 */
router.get('/v2/:id', requireRoleRead, getRoleByIdWithPermissionIds);

export default router; 