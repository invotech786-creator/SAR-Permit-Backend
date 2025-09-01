/**
 * @swagger
 * tags:
 *   name: Permissions
 *   description: Permission management endpoints
 */

import express from 'express';
import { authenticate } from '../../middlewares/auth.js';
import { getPermissionGroups } from '../../controllers/permissionController.js';

const router = express.Router();

// All routes require authentication
router.use(authenticate);

/**
 * @swagger
 * /permissions/groups:
 *   get:
 *     summary: Get permission groups with their permissions
 *     description: Retrieves all permission groups organized by modules with their associated permissions and metadata.
 *     tags:
 *       - Permissions
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Successfully retrieved permission groups.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   description: Permission groups organized by module
 *       401:
 *         description: Unauthorized.
 *       403:
 *         description: Forbidden.
 *       500:
 *         description: Server error.
 */
router.get('/groups', getPermissionGroups);

export default router;