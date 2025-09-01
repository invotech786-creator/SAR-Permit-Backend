/**
 * @swagger
 * tags:
 *   name: Users
 *   description: User management endpoints
 */

import express from 'express';
import { validateAddUser } from '../../middlewares/requests/userValidator.js';
import { validateUpdateUser } from '../../middlewares/requests/userValidator.js';
import { validateRequest } from '../../middlewares/requests/validateRequest.js';
import { authenticate } from '../../middlewares/auth.js';
import { requireUserRead, requireUserCreate, requireUserUpdate, requireUserDelete } from '../../middlewares/permissionMiddleware.js';
import {
  getAllUsers,
  getUserById,
  addUser,
  updateUser,
  deleteUser,
  deleteUsers,
  toggleUsersActivity,
  updateMyProfile
} from '../../controllers/userController.js';
import { handleMulterError, validateSingleFile } from '../../utils/singleFileValidation.js';

const router = express.Router();

// All routes require authentication
router.use(authenticate);

/**
 * @swagger
 * /users:
 *   get:
 *     summary: Get all users with filters and pagination
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *         description: Current page number (default 1)
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *         description: Number of users per page (default 10)
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search by name, email, username, or phone
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [active, inactive]
 *         description: Filter by status (default active)
 *       - in: query
 *         name: roleId
 *         schema:
 *           type: string
 *         description: Filter by role ID
 *       - in: query
 *         name: companyId
 *         schema:
 *           type: string
 *         description: Filter by company ID
 *         name: departmentId
 *         schema:
 *           type: string
 *         description: Filter by department ID
 *     responses:
 *       200:
 *         description: List of users retrieved successfully
 *       400:
 *         description: Invalid query parameters
 *       401:
 *         description: Unauthorized
 */
router.get('/', requireUserRead, getAllUsers);

/**
 * @swagger
 * /users/{id}:
 *   get:
 *     summary: Get a user by ID
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: The ID of the user to retrieve
 *     responses:
 *       200:
 *         description: User retrieved successfully
 *       400:
 *         description: Invalid user ID
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: User not found
 */
router.get('/:id', requireUserRead, getUserById);

/**
 * @swagger
 * /users:
 *   post:
 *     summary: Add a new user
 *     tags: [Users]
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
 *               - email
 *               - phone
 *               - username
 *               - password
 *               - roleId
 *               - companyId
 *             properties:
 *               nameAr:
 *                 type: string
 *                 minLength: 2
 *                 maxLength: 50
 *               nameEn:
 *                 type: string
 *                 minLength: 2
 *                 maxLength: 50
 *               email:
 *                 type: string
 *                 format: email
 *                 maxLength: 100
 *               phone:
 *                 type: string
 *                 pattern: ^[\+]?[0-9\s\-\(\)]{10,15}$
 *               username:
 *                 type: string
 *                 minLength: 3
 *                 maxLength: 30
 *                 pattern: ^[a-zA-Z0-9_]+$
 *               password:
 *                 type: string
 *                 minLength: 6
 *                 description: Must include uppercase, lowercase, and a number
 *               roleId:
 *                 type: string
 *                 format: objectId
 *               companyId:
 *                 type: string
 *                 format: objectId
 *               departmentId:
 *                 type: string
 *                 format: objectId
 *               profilePic:
 *                 type: string
 *                 format: binary
 *                 description: Optional file attachment (JPG, PNG)
 *     responses:
 *       201:
 *         description: User created successfully
 *       400:
 *         description: Validation error or bad input
 *       401:
 *         description: Unauthorized
 *       409:
 *         description: Username or email already exists
 */
router.post('/',
  requireUserCreate,
  validateSingleFile('profilePic', 20, false, [
    'image/jpeg',
    'image/png'
  ], 'JPG, PNG'),
  handleMulterError, validateAddUser, validateRequest, addUser);

/**
 * @swagger
 * /users/{id}:
 *   put:
 *     summary: Update a user by ID
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: User ID
 *         schema:
 *           type: string
 *           format: objectId
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               nameAr:
 *                 type: string
 *                 minLength: 2
 *                 maxLength: 50
 *               nameEn:
 *                 type: string
 *                 minLength: 2
 *                 maxLength: 50
 *               email:
 *                 type: string
 *                 format: email
 *                 maxLength: 100
 *               phone:
 *                 type: string
 *                 pattern: ^[\+]?[0-9\s\-\(\)]{10,15}$
 *               username:
 *                 type: string
 *                 minLength: 3
 *                 maxLength: 30
 *                 pattern: ^[a-zA-Z0-9_]+$
 *               password:
 *                 type: string
 *                 minLength: 6
 *                 description: Must include uppercase, lowercase, and a number
 *               roleId:
 *                 type: string
 *                 format: objectId
 *               companyId:
 *                 type: string
 *                 format: objectId
 *               departmentId:
 *                 type: string
 *                 format: objectId
 *               isActive:
 *                 type: boolean
 *               profilePic:
 *                 type: string
 *                 format: binary
 *                 description: Optional file attachment (JPG, PNG)
 *     responses:
 *       200:
 *         description: User updated successfully
 *       400:
 *         description: Validation error or bad input
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: User not found
 *       409:
 *         description: Username or email already exists
 */
router.put('/:id',
  requireUserUpdate,
  validateSingleFile('profilePic', 20, false, [
    'image/jpeg',
    'image/png'
  ], 'JPG, PNG'),
  handleMulterError, validateUpdateUser, validateRequest, updateUser);

/**
 * @swagger
 * /users/update-my-profile:
 *   put:
 *     summary: Update my profile
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: User ID
 *         schema:
 *           type: string
 *           format: objectId
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               nameAr:
 *                 type: string
 *                 minLength: 2
 *                 maxLength: 50
 *               nameEn:
 *                 type: string
 *                 minLength: 2
 *                 maxLength: 50
 *               email:
 *                 type: string
 *                 format: email
 *                 maxLength: 100
 *               phone:
 *                 type: string
 *                 pattern: ^[\+]?[0-9\s\-\(\)]{10,15}$
 *               username:
 *                 type: string
 *                 minLength: 3
 *                 maxLength: 30
 *                 pattern: ^[a-zA-Z0-9_]+$
 *               password:
 *                 type: string
 *                 minLength: 6
 *                 description: Must include uppercase, lowercase, and a number
 *               roleId:
 *                 type: string
 *                 format: objectId
 *               companyId:
 *                 type: string
 *                 format: objectId
 *               departmentId:
 *                 type: string
 *                 format: objectId
 *               isActive:
 *                 type: boolean
 *               profilePic:
 *                 type: string
 *                 format: binary
 *                 description: Optional file attachment (JPG, PNG)
 *     responses:
 *       200:
 *         description: User updated successfully
 *       400:
 *         description: Validation error or bad input
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: User not found
 *       409:
 *         description: Username or email already exists
 */
router.put('/update/my-profile',
  validateSingleFile('profilePic', 20, false, [
    'image/jpeg',
    'image/png'
  ], 'JPG, PNG'),
  handleMulterError, validateUpdateUser, validateRequest, updateMyProfile);

/**
 * @swagger
 * /users/{id}:
 *   delete:
 *     summary: Soft delete a user by ID
 *     tags: [Users]
 *     security:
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
 *         description: User deleted successfully
 *       400:
 *         description: Invalid user ID
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Cannot delete your own user
 *       404:
 *         description: User not found
 */
router.delete('/:id', requireUserDelete, deleteUser);

/**
 * @swagger
 * /users/bulk/delete:
 *   delete:
 *     summary: Bulk delete Users
 *     tags: [Users]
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
 *         description: Users deleted successfully
 *       400:
 *         description: Invalid input
 */
router.delete('/bulk/delete', deleteUsers);

/**
 * @swagger
 * /users/bulk/toggle-activity:
 *   put:
 *     summary: Toggle activity status for multiple users
 *     tags: [Users]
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
 *         description: Users' activity status updated successfully
 *       400:
 *         description: Invalid user IDs or status
 *       401:
 *         description: Unauthorized
 */
router.put('/bulk/toggle-activity', toggleUsersActivity);


export default router;