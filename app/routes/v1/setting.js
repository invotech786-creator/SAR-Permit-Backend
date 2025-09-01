import express from 'express';
import { bulkUpdateSettings, getAllSettings, getSettingById, getSettingsByCategory, updateSetting } from '../../controllers/settingController.js';
import { authenticate } from '../../middlewares/auth.js';
/**
 * @swagger
 * tags:
 *   name: Settings
 *   description: Setting management endpoints
 */

const router = express.Router();
router.use(authenticate);

/**
 * @swagger
 * /settings:
 *   get:
 *     summary: Get all settings
 *     tags: [Settings]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *       - in: query
 *         name: category
 *         schema:
 *           type: string
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *       - in: query
 *         name: isActive
 *         schema:
 *           type: boolean
 *     responses:
 *       200:
 *         description: List of settings
*/
router.get('/', getAllSettings);

/**
 * @swagger
 * /settings/category/{category}:
 *   get:
 *     summary: Get settings by category
 *     tags: [Settings]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: category
 *         schema:
 *           type: string
 *         required: true
 *         description: Setting category (e.g., localization, system, etc.)
 *     responses:
 *       200:
 *         description: List of settings in the given category
 *       404:
 *         description: No settings found in the category
 */

router.get('/category/:category', getSettingsByCategory);

/**
 * @swagger
 * /settings/{id}:
 *   get:
 *     summary: Get setting by ID
 *     tags: [Settings]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: Setting ID
 *     responses:
 *       200:
 *         description: Returns the setting object
 *       404:
 *         description: Setting not found
 */
router.get('/:id', getSettingById);


/**
 * @swagger
 * /settings/{id}:
 *   put:
 *     summary: Update a single setting by ID
 *     tags: [Settings]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID of the setting to update
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - value
 *             properties:
 *               value:
 *                 oneOf:
 *                   - type: string
 *                   - type: number
 *                   - type: boolean
 *                   - type: object
 *                   - type: array
 *                 description: New value for the setting (type must match the setting definition)
 *     responses:
 *       200:
 *         description: Setting updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 _id:
 *                   type: string
 *                 key:
 *                   type: string
 *                 value:
 *                   oneOf:
 *                     - type: string
 *                     - type: number
 *                     - type: boolean
 *                     - type: object
 *                     - type: array
 *                 category:
 *                   type: string
 *                 status:
 *                   type: boolean
 *                 type:
 *                   type: string
 *                 modifiedBy:
 *                   type: string
 *                 updatedAt:
 *                   type: string
 *                   format: date-time
 *       400:
 *         description: Validation error
 *       404:
 *         description: Setting not found
 */

router.put('/:id', updateSetting);

/**
 * @swagger
 * /settings/bulk/update:
 *   put:
 *     summary: Bulk update settings
 *     tags: [Settings]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               settings:
 *                 type: array
 *                 items:
 *                   type: object
 *                   required:
 *                     - id
 *                     - value
 *                   properties:
 *                     id:
 *                       type: string
 *                       description: ID of the setting to update
 *                     value:
 *                       oneOf:
 *                         - type: string
 *                         - type: number
 *                         - type: boolean
 *                         - type: object
 *                         - type: array
 *                       description: New value to assign to the setting
 *     responses:
 *       200:
 *         description: Settings updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 acknowledged:
 *                   type: boolean
 *                 modifiedCount:
 *                   type: number
 *       400:
 *         description: Validation error
 */

router.put('/bulk/update', bulkUpdateSettings);

export default router;
