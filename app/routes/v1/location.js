/**
 * @swagger
 * tags:
 *   name: Locations
 *   description: Location management endpoints
 */

/**
 * @swagger
 * /locations:
 *   get:
 *     summary: Get all locations
 *     tags: [Locations]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of locations
 *   post:
 *     summary: Create a new location
 *     tags: [Locations]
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
 *               nameAr:
 *                 type: string
 *     responses:
 *       201:
 *         description: Location created
 *       400:
 *         description: Validation error
 */
import express from 'express';
import { getAllLocations, addLocation, updateLocation, deleteLocation, deleteLocations, toggleLocationsActivity } from '../../controllers/locationController.js';
import { authenticate } from '../../middlewares/auth.js';
import { validateAddLocation, validateUpdateLocation } from '../../middlewares/requests/locationValidator.js';
import { validateRequest } from '../../middlewares/requests/validateRequest.js';

const router = express.Router();

router.use(authenticate);

router.get('/', getAllLocations);
router.post('/', validateAddLocation, validateRequest, addLocation);

/**
 * @swagger
 * /locations/{id}:
 *   put:
 *     summary: Update a location by ID
 *     tags: [Locations]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Location ID to update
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
 *         description: Location updated successfully
 *       400:
 *         description: Invalid input or ID format
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Location not found
 */
router.put('/:id', validateUpdateLocation, validateRequest, updateLocation);

/**
 * @swagger
 * /locations/{id}:
 *   delete:
 *     summary: Soft delete a Location by ID
 *     tags: [Locations]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: The ID of the Location to delete
 *         schema:
 *           type: string
 *           format: objectId
 *     responses:
 *       200:
 *         description: Location deleted successfully
 *       400:
 *         description: Invalid Location ID
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Location not found
 */
router.delete('/:id', deleteLocation);


/**
 * @swagger
 * /locations/bulk-delete:
 *   delete:
 *     summary: Bulk delete locations
 *     tags: [Locations]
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
 *                 description: Array of location IDs to delete
 *     responses:
 *       200:
 *         description: Locations deleted successfully
 *       400:
 *         description: Invalid input
 */
router.delete('/bulk/delete', deleteLocations);

/**
 * @swagger
 * /locations/bulk/toggle-activity:
 *   put:
 *     summary: Toggle activity status for multiple locations
 *     tags: [Locations]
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
 *                 description: Array of location IDs to update
 *                 items:
 *                   type: string
 *                   format: objectId
 *               status:
 *                 type: boolean
 *                 description: New activity status (true = active, false = inactive)
 *     responses:
 *       200:
 *         description: Locations' activity status updated successfully
 *       400:
 *         description: Invalid location IDs or status
 *       401:
 *         description: Unauthorized
 */
router.put('/bulk/toggle-activity', toggleLocationsActivity);


export default router;
