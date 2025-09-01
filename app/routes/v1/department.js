import express from 'express';
import { getAllDepartments, addDepartment, updateDepartment, deleteDepartment, deleteDepartments, toggleDepartmentsActivity } from '../../controllers/departmentController.js';
import { authenticate } from '../../middlewares/auth.js';
import { validateAddDepartment, validateUpdateDepartment } from '../../middlewares/requests/departmentValidator.js';
import { validateRequest } from '../../middlewares/requests/validateRequest.js';
import { requireDepartmentView, requireDepartmentCreate, requireDepartmentUpdate, requireDepartmentDelete, requireDepartmentBulkDelete, requireDepartmentToggleActivity } from '../../middlewares/permissionMiddleware.js';


const router = express.Router();

router.use(authenticate);

/**
 * @swagger
 * /departments:
 *   get:
 *     summary: Get all departments
 *     description: Retrieve a list of all departments with optional pagination and status filter.
 *     tags:
 *       - Departments
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Page number for pagination
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 20
 *         description: Number of items per page
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [active, inactive, all]
 *           default: all
 *         description: Filter departments by status
 *     security:
 *       - bearerAuth: []
 */
router.get('/', requireDepartmentView, getAllDepartments);


/**
 * @swagger
 * /departments:
 *   post:
 *     summary: Create a new department
 *     description: Add a new department with optional English and Arabic names.
 *     tags:
 *       - Departments
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               nameEn:
 *                 type: string
 *                 description: English name of the department
 *                 minLength: 2
 *                 maxLength: 100
 *               nameAr:
 *                 type: string
 *                 description: Arabic name of the department
 *                 minLength: 2
 *                 maxLength: 100
 *               isActive:
 *                 type: boolean
 *                 description: Status of the department (default true)
 */
router.post('/', requireDepartmentCreate, validateAddDepartment, validateRequest, addDepartment);

/**
 * @swagger
 * /departments/{id}:
 *   put:
 *     summary: Update a department by ID
 *     tags: [Departments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Department ID to update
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
 *               nameEn:
 *                 type: string
 *                 minLength: 2
 *                 maxLength: 100
 *               nameAr:
 *                 type: string
 *                 minLength: 2
 *                 maxLength: 100
 *               description:
 *                 type: string
 *               isActive:
 *                 type: boolean
 *     responses:
 *       200:
 *         description: Department updated successfully
 *       400:
 *         description: Invalid input or ID format
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Department not found
 */
router.put('/:id', requireDepartmentUpdate, validateUpdateDepartment, validateRequest, updateDepartment);

/**
 * @swagger
 * /departments/{id}:
 *   delete:
 *     summary: Soft delete a Department by ID
 *     tags: [Departments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: The ID of the Department to delete
 *         schema:
 *           type: string
 *           format: objectId
 *     responses:
 *       200:
 *         description: Department deleted successfully
 *       400:
 *         description: Invalid Department ID
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Department not found
 */
router.delete('/:id', requireDepartmentDelete, deleteDepartment);

/**
 * @swagger
 * /departments/bulk-delete:
 *   delete:
 *     summary: Bulk delete job titles
 *     tags: [Departments]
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
 *                 description: Array of department IDs to delete
 *     responses:
 *       200:
 *         description: Departments deleted successfully
 *       400:
 *         description: Invalid input
 */
router.delete('/bulk/delete', requireDepartmentBulkDelete, deleteDepartments);

/**
 * @swagger
 * /departments/bulk/toggle-activity:
 *   put:
 *     summary: Toggle activity status for multiple departments
 *     tags: [Departments]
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
 *                 description: Array of department IDs to update
 *                 items:
 *                   type: string
 *                   format: objectId
 *               status:
 *                 type: boolean
 *                 description: New activity status (true = active, false = inactive)
 *     responses:
 *       200:
 *         description: Departments' activity status updated successfully
 *       400:
 *         description: Invalid department IDs or status
 *       401:
 *         description: Unauthorized
 */
router.put('/bulk/toggle-activity', requireDepartmentToggleActivity, toggleDepartmentsActivity);

export default router;
