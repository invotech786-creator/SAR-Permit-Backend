import express from 'express';
import { authenticate } from '../../middlewares/auth.js';
import { getEntityHistory, getModelAllHistory } from '../../controllers/revisionModelController.js';

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Revision Model
 *   description: Revision model endpoints
 */

router.use(authenticate);

/**
 * @swagger
 * /revision-models/{modelType}/history:
 *   get:
 *     summary: Get all history for a model type with filtering and pagination
 *     tags: [Revision Model]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: modelType
 *         schema:
 *           type: string
 *         required: true
 *         description: The model type (e.g., User, Product) to get revisions for
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *         description: Page number (default 1)
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *         description: Number of items per page (default 10)
 *       - in: query
 *         name: operation
 *         schema:
 *           type: string
 *           enum: [create, edit, delete]
 *         description: Filter by operation type
 *       - in: query
 *         name: fieldName
 *         schema:
 *           type: string
 *       - in: query
 *         name: modifiedBy
 *         schema:
 *           type: string
 *       - in: query
 *         name: entityId
 *         schema:
 *           type: string
 *       - in: query
 *         name: startDate
 *         schema:
 *           type: string
 *           format: date-time
 *       - in: query
 *         name: endDate
 *         schema:
 *           type: string
 *           format: date-time
 *     responses:
 *       200:
 *         description: List of revisions with pagination info
 */
router.get('/:modelType/history', getModelAllHistory);


/**
 * @swagger
 * /revision-models/{modelType}/history/entity/{entityId}:
 *   get:
 *     summary: Get history for a specific entity
 *     tags: [Revision Model]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: modelType
 *         schema:
 *           type: string
 *         required: true
 *         description: The model type (e.g., User, Product)
 *       - in: path
 *         name: entityId
 *         schema:
 *           type: string
 *         required: true
 *         description: MongoDB ObjectId of the entity
 *     responses:
 *       200:
 *         description: List of revisions for the entity
 *       400:
 *         description: Invalid model type or entity ID
 *       404:
 *         description: Revision model or entity not found
 *       500:
 *         description: Internal server error
 */
router.get('/:modelType/history/entity/:entityId', getEntityHistory);

export default router;
