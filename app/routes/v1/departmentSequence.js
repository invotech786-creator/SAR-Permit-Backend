import express from 'express';
import { getAllDepartmentSequences, addDepartmentSequence, deleteDepartmentSequence, deleteDepartmentSequences, bulkUpdateDepartmentSequence } from '../../controllers/departmentSequenceController.js';
import { authenticate } from '../../middlewares/auth.js';
import { validateAddDepartmentSequence, validateBulkUpdateDepartmentSequence } from '../../middlewares/requests/departmentSequenceValidator.js';
import { validateRequest } from '../../middlewares/requests/validateRequest.js';
import { requireDepartmentSequenceView, requireDepartmentSequenceCreate, requireDepartmentSequenceUpdate, requireDepartmentSequenceDelete, requireDepartmentSequenceBulkDelete, requireDepartmentSequenceToggleActivity } from '../../middlewares/permissionMiddleware.js';


const router = express.Router();

router.use(authenticate);

/**
 * @swagger
 * /department-sequences:
 *   get:
 *     summary: Get all department sequences
 *     description: Retrieve a list of all department sequences with optional pagination.
 *     tags:
 *       - DepartmentSequences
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
 *     security:
 *       - bearerAuth: []
 */
router.get('/', requireDepartmentSequenceView, getAllDepartmentSequences);


/**
 * @swagger
 * /department-sequences:
 *   post:
 *     summary: Create a new department sequence
 *     description: Add a new sequence for a department. Ensures department and sequence are unique.
 *     tags:
 *       - DepartmentSequences
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - departmentId
 *               - sequence
 *             properties:
 *               departmentId:
 *                 type: string
 *                 description: Mongo ID of the department
 *               sequence:
 *                 type: number
 *                 description: Sequence number for the department
 */
router.post('/', requireDepartmentSequenceCreate, validateAddDepartmentSequence, validateRequest, addDepartmentSequence);

/**
 * @swagger
 * /department-sequences/bulk:
 *   put:
 *     summary: Bulk update department sequences
 *     description: Update multiple department sequences at once. Ensures department and sequence remain unique across all updates.
 *     tags:
 *       - DepartmentSequences
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               updates:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     departmentId:
 *                       type: string
 *                       description: Mongo ID of the department
 *                     sequence:
 *                       type: number
 *                       description: Sequence number for the department
 *                   required:
 *                     - id
 *           example:
 *             updates:
 *                 departmentId: "64a7b8c9d1e2f3a4b5c6d7e9"
 *                 sequence: 1
 *                 departmentId: "64a7b8c9d1e2f3a4b5c6d7eb"
 *                 sequence: 2
 */
router.put('/bulk', requireDepartmentSequenceUpdate, validateBulkUpdateDepartmentSequence, validateRequest, bulkUpdateDepartmentSequence);

/**
 * @swagger
 * /department-sequences/{id}:
 *   delete:
 *     summary: Soft delete a DepartmentSequence by ID
 *     tags: [DepartmentSequences]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: The ID of the DepartmentSequence to delete
 *         schema:
 *           type: string
 *           format: objectId
 *     responses:
 *       200:
 *         description: DepartmentSequence deleted successfully
 *       400:
 *         description: Invalid DepartmentSequence ID
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: DepartmentSequence not found
 */
router.delete('/:id', requireDepartmentSequenceDelete, deleteDepartmentSequence);

/**
 * @swagger
 * /department-sequences/bulk-delete:
 *   delete:
 *     summary: Bulk delete job titles
 *     tags: [DepartmentSequences]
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
 *                 description: Array of department sequence IDs to delete
 *     responses:
 *       200:
 *         description: Department Sequences deleted successfully
 *       400:
 *         description: Invalid input
 */
router.delete('/bulk/delete', requireDepartmentSequenceBulkDelete, deleteDepartmentSequences);

export default router;
