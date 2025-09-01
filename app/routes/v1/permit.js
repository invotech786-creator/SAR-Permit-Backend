import express from 'express';
import {
    getAllPermits,
    getPermitById,
    createPermit,
    updatePermit,
    updatePermitStatus,
    deletePermit,
    getPermitStats,
    declinePerson
} from '../../controllers/permitController.js';
import {
    validateCreatePermit,
    validateUpdatePermitStatus,
    validateUpdatePersonStatus
} from '../../middlewares/requests/permitValidator.js';
import { authenticate } from '../../middlewares/auth.js';
import { validateRequest } from '../../middlewares/requests/validateRequest.js';
import { validateMultipleFields, validateMultipleFiles } from '../../utils/singleFileValidation.js';


const router = express.Router();

router.use(authenticate);


/**
 * @swagger
 * /permits/stats:
 *   get:
 *     summary: Get permit statistics
 *     description: Retrieve aggregated statistics for permits, including totals by status, type, and counts of people, equipment, and vehicles. Supports filtering by company and date range.
 *     tags:
 *       - Permits
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: companyId
 *         schema:
 *           type: string
 *         description: Filter by company ID (MongoDB ObjectId)
 *       - in: query
 *         name: startDate
 *         schema:
 *           type: string
 *           format: date
 *         description: Filter permits created on or after this date (YYYY-MM-DD)
 *       - in: query
 *         name: endDate
 *         schema:
 *           type: string
 *           format: date
 *         description: Filter permits created on or before this date (YYYY-MM-DD)
 */
router.get('/stats', getPermitStats);
/**
 * @swagger
 * /permits:
 *   get:
 *     summary: Get all permits
 *     description: Retrieve a paginated list of permits with filtering, search, and sorting options.
 *     tags:
 *       - Permits
 *     security:
 *       - bearerAuth: []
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
 *           enum: [0, 1, 2, pending, approved, declined, all]
 *         description: Filter permits by status
 *       - in: query
 *         name: type
 *         schema:
 *           type: string
 *           enum: [entry, exit, entry and exit]
 *         description: Filter permits by permit type
 *       - in: query
 *         name: workPermitType
 *         schema:
 *           type: string
 *           enum: [visitor, employee]
 *         description: Filter permits by work permit type
 *       - in: query
 *         name: companyId
 *         schema:
 *           type: string
 *         description: Filter by company ID (MongoDB ObjectId)
 *       - in: query
 *         name: departmentId
 *         schema:
 *           type: string
 *         description: Filter by starting department ID (MongoDB ObjectId)
 *       - in: query
 *         name: locations
 *         schema:
 *           type: array
 *           items:
 *             type: string
 *         style: form
 *         explode: true
 *         description: Filter by location IDs (array of MongoDB ObjectIds)
 *       - in: query
 *         name: startDate
 *         schema:
 *           type: string
 *           format: date
 *         description: Filter permits starting on or after this date (YYYY-MM-DD)
 *       - in: query
 *         name: endDate
 *         schema:
 *           type: string
 *           format: date
 *         description: Filter permits starting on or before this date (YYYY-MM-DD)
 *       - in: query
 *         name: createdAtFrom
 *         schema:
 *           type: string
 *           format: date
 *         description: Filter permits created on or after this date (YYYY-MM-DD)
 *       - in: query
 *         name: createdAtTo
 *         schema:
 *           type: string
 *           format: date
 *         description: Filter permits created on or before this date (YYYY-MM-DD)
 *       - in: query
 *         name: number
 *         schema:
 *           type: string
 *         description: Search permits by permit number (partial match, case-insensitive)
 *       - in: query
 *         name: purpose
 *         schema:
 *           type: string
 *         description: Search permits by purpose (Arabic or English, partial match, case-insensitive)
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search permits by number, purpose, person name, or national ID
 *       - in: query
 *         name: createdBy
 *         schema:
 *           type: string
 *         description: Filter by user ID of the creator (MongoDB ObjectId)
 *       - in: query
 *         name: responsibleId
 *         schema:
 *           type: string
 *         description: Filter by responsible person ID (MongoDB ObjectId)
 */
router.get('/', getAllPermits);


/**
 * @swagger
 * /permits/{id}:
 *   get:
 *     summary: Get a permit by ID
 *     description: Retrieve detailed information about a specific permit, including related company, department, locations, responsible person, history, and people.
 *     tags:
 *       - Permits
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Mongo ID of the permit to retrieve
 */
router.get('/:id', getPermitById);


/**
 * @swagger
 * /permits:
 *   post:
 *     summary: Create a new permit
 *     description: |
 *       Creates a new permit with company, purpose, type, department, dates, responsible person, locations, and optional nested people/equipment/vehicles.  
 *       Supports file uploads for `peopleImages`, `equipmentImages`, and `vehicleImages` (JPG, PNG, WEBP, max 20MB each).
 *     tags:
 *       - Permits
 *     security:
 *       - bearerAuth: []
 *     consumes:
 *       - multipart/form-data
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               companyId:
 *                 type: string
 *                 format: objectId
 *               purposeAr:
 *                 type: string
 *                 maxLength: 500
 *               purposeEn:
 *                 type: string
 *                 maxLength: 500
 *               type:
 *                 type: string
 *                 enum: [visitor, employee]
 *               startingDepartmentId:
 *                 type: string
 *                 format: objectId
 *               startDate:
 *                 type: string
 *                 format: date-time
 *               endDate:
 *                 type: string
 *                 format: date-time
 *               responsibleId:
 *                 type: string
 *                 format: objectId
 *               locations:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: objectId
 *               peopleImages:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *               equipmentImages:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *               vehicleImages:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *     responses:
 *       201:
 *         description: Permit created successfully
 */
router.post('/',
    validateMultipleFields([
        { name: 'peopleImages', maxCount: 35 },      // For people.image
        { name: 'equipmentImages', maxCount: 35 },   // For equipments.image  
        { name: 'vehicleImages', maxCount: 35 }       // For vehicles.image
    ], [
        'image/jpeg',
        'image/png',
        'image/webp'
    ], 'JPG, PNG, WEBP'),
    validateCreatePermit, validateRequest, createPermit);


/**
* @swagger
* //permits/{id}::
*   post:
*     summary: Create a new permit
*     description: |
*       Creates a new permit with company, purpose, type, department, dates, responsible person, locations, and optional nested people/equipment/vehicles.  
*       Supports file uploads for `peopleImages`, `equipmentImages`, and `vehicleImages` (JPG, PNG, WEBP, max 20MB each).
*     tags:
*       - Permits
*     security:
*       - bearerAuth: []
*     consumes:
*       - multipart/form-data
*     requestBody:
*       required: true
*       content:
*         multipart/form-data:
*           schema:
*             type: object
*             properties:
*               companyId:
*                 type: string
*                 format: objectId
*               purposeAr:
*                 type: string
*                 maxLength: 500
*               purposeEn:
*                 type: string
*                 maxLength: 500
*               type:
*                 type: string
*                 enum: [visitor, employee]
*               startingDepartmentId:
*                 type: string
*                 format: objectId
*               startDate:
*                 type: string
*                 format: date-time
*               endDate:
*                 type: string
*                 format: date-time
*               responsibleId:
*                 type: string
*                 format: objectId
*               locations:
*                 type: array
*                 items:
*                   type: string
*                   format: objectId
*               peopleImages:
*                 type: array
*                 items:
*                   type: string
*                   format: binary
*               equipmentImages:
*                 type: array
*                 items:
*                   type: string
*                   format: binary
*               vehicleImages:
*                 type: array
*                 items:
*                   type: string
*                   format: binary
*     responses:
*       201:
*         description: Permit created successfully
*/
router.put('/:id',
    validateMultipleFields([
        { name: 'peopleImages', maxCount: 35 },      // For people.image
        { name: 'equipmentImages', maxCount: 35 },   // For equipments.image  
        { name: 'vehicleImages', maxCount: 35 }       // For vehicles.image
    ], [
        'image/jpeg',
        'image/png',
        'image/webp'
    ], 'JPG, PNG, WEBP'),
    validateCreatePermit, validateRequest, updatePermit);


/**
 * @swagger
 * /permits/{id}/status:
 *   patch:
 *     summary: Update permit status (approve or decline)
 *     description: >
 *       Allows the current department to approve or decline a permit.  
 *       - **0** = Pending  
 *       - **1** = Approved  
 *       - **2** = Declined  
 *       When declining, a `declineReason` must be provided.
 *     tags:
 *       - Permits
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Permit ID
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - status
 *             properties:
 *               status:
 *                 type: integer
 *                 enum: [0, 1, 2]
 *                 example: 1
 *               declineReason:
 *                 type: string
 *                 description: Required if status = 2 (declined)
 *                 minLength: 5
 *                 maxLength: 500
 *                 example: "Insufficient safety compliance"
 *     responses:
 *       200:
 *         description: Permit status updated successfully
 *       400:
 *         description: Validation error (invalid status or missing decline reason)
 *       401:
 *         description: Unauthorized (user not in the correct department)
 *       404:
 *         description: Permit not found
 */
router.patch('/:id/status', validateUpdatePermitStatus, validateRequest, updatePermitStatus);

/**
 * @swagger
 * /api/permits/{id}/person-decline:
 *   patch:
 *     summary: Decline a person in the permit
 *     description: >
 *       Declines a specific person associated with a permit.  
 *       Marks the person's status as declined and records who declined them.  
 *       - **status = 2** (declined)  
 *       - `declineReason` is optional, but recommended.
 *     tags:
 *       - Permits
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Permit ID
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - personId
 *             properties:
 *               personId:
 *                 type: string
 *                 description: The ID of the person to decline
 *                 example: "64df12a9c3b5e8a92f1a1234"
 *               declineReason:
 *                 type: string
 *                 description: Reason for declining the person
 *                 example: "Person did not pass security clearance"
 *     responses:
 *       200:
 *         description: Person declined successfully
 *       400:
 *         description: Validation error (invalid personId or data)
 *       401:
 *         description: Unauthorized (user not in correct department)
 *       404:
 *         description: Permit or person not found
 */
router.patch('/:id/person-decline', validateUpdatePersonStatus, validateRequest, declinePerson);

/**
 * @swagger
 * /api/permits/{id}:
 *   delete:
 *     summary: Delete a permit
 *     description: >
 *       Deletes a permit by its ID.  
 *       - If the permit is **still under process** (not at its starting department level), deletion is not allowed.  
 *       - Supports both **soft delete** (marking as deleted) and **hard delete** depending on configuration.
 *     tags:
 *       - Permits
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: The unique ID of the permit to delete
 *         schema:
 *           type: string
 *           example: "64f2c51a8a7c1f0023b1d8a9"
 *     responses:
 *       200:
 *         description: Permit deleted successfully
 *       400:
 *         description: Invalid permit ID format
 *       404:
 *         description: Permit not found
 *       409:
 *         description: Cannot delete permit under process
 */
router.delete('/:id', deletePermit);

export default router;