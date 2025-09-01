import express from 'express';
import { getAllJobTitles, addJobTitle, updateJobTitle, deleteJobTitle, deleteJobTitles, toggleJobTitlesActivity, getJobTitleById } from '../../controllers/jobTitleController.js';
import { authenticate } from '../../middlewares/auth.js';
import { validateAddJobTitle, validateUpdateJobTitle } from '../../middlewares/requests/jobTitleValidator.js';
import { validateRequest } from '../../middlewares/requests/validateRequest.js';
import { requireJobTitleView, requireJobTitleCreate, requireJobTitleUpdate, requireJobTitleDelete, requireJobTitleBulkDelete, requireJobTitleToggleActivity } from '../../middlewares/permissionMiddleware.js';

const router = express.Router();

router.use(authenticate);

/**
 * @swagger
 * /job-titles:
 *   get:
 *     summary: Get all job titles
 *     description: Retrieve a list of all job titles with optional pagination and status filter.
 *     tags:
 *       - Job Titles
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
 *         description: Filter job titles by status
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search job titles by name or description
 *     security:
 *       - bearerAuth: []
 */
router.get('/', requireJobTitleView, getAllJobTitles);

/**
 * @swagger
 * /job-titles/{id}:
 *   get:
 *     summary: Get job title by ID
 *     tags: [Job Titles]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Job Title ID
 *         schema:
 *           type: string
 *           format: objectId
 */
router.get('/:id', requireJobTitleView, getJobTitleById);

/**
 * @swagger
 * /job-titles:
 *   post:
 *     summary: Create a new job title
 *     description: Add a new job title with optional English and Arabic names.
 *     tags:
 *       - Job Titles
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
 *                 description: English name of the job title
 *                 minLength: 2
 *                 maxLength: 100
 *               nameAr:
 *                 type: string
 *                 description: Arabic name of the job title
 *                 minLength: 2
 *                 maxLength: 100
 *               description:
 *                 type: string
 *                 description: Job title description
 *                 maxLength: 500
 *               isActive:
 *                 type: boolean
 *                 description: Status of the job title (default true)
 */
router.post('/', requireJobTitleCreate, validateAddJobTitle, validateRequest, addJobTitle);

/**
 * @swagger
 * /job-titles/{id}:
 *   put:
 *     summary: Update a job title by ID
 *     tags: [Job Titles]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Job Title ID to update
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
 *                 maxLength: 500
 *               isActive:
 *                 type: boolean
 *     responses:
 *       200:
 *         description: Job title updated successfully
 *       400:
 *         description: Invalid input or ID format
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Job title not found
 */
router.put('/:id', requireJobTitleUpdate, validateUpdateJobTitle, validateRequest, updateJobTitle);

/**
 * @swagger
 * /job-titles/{id}:
 *   delete:
 *     summary: Soft delete a Job Title by ID
 *     tags: [Job Titles]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: The ID of the Job Title to delete
 *         schema:
 *           type: string
 *           format: objectId
 *     responses:
 *       200:
 *         description: Job title deleted successfully
 *       400:
 *         description: Invalid Job Title ID
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Job title not found
 */
router.delete('/:id', requireJobTitleDelete, deleteJobTitle);

/**
 * @swagger
 * /job-titles/bulk-delete:
 *   delete:
 *     summary: Bulk delete job titles
 *     tags: [Job Titles]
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
 *                 description: Array of job title IDs to delete
 *     responses:
 *       200:
 *         description: Job titles deleted successfully
 *       400:
 *         description: Invalid input
 */
router.delete('/bulk/delete', requireJobTitleBulkDelete, deleteJobTitles);

/**
 * @swagger
 * /job-titles/bulk/toggle-activity:
 *   put:
 *     summary: Toggle activity status for multiple job titles
 *     tags: [Job Titles]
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
 *                 description: Array of job title IDs to update
 *                 items:
 *                   type: string
 *                   format: objectId
 *               status:
 *                 type: boolean
 *                 description: New activity status (true = active, false = inactive)
 *     responses:
 *       200:
 *         description: Job titles activity status updated successfully
 *       400:
 *         description: Invalid job title IDs or status
 *       401:
 *         description: Unauthorized
 */
router.put('/bulk/toggle-activity', requireJobTitleToggleActivity, toggleJobTitlesActivity);

export default router;