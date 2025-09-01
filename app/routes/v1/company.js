/**
 * @swagger
 * tags:
 *   name: Companies
 *   description: Company management endpoints
 */

import express from 'express';
import { validateAddCompany } from '../../middlewares/requests/companyValidator.js';
import { validateUpdateCompany } from '../../middlewares/requests/companyValidator.js';
import { validateRequest } from '../../middlewares/requests/validateRequest.js';
import { authenticate } from '../../middlewares/auth.js';
import {
  getAllCompanies,
  getCompanyById,
  addCompany,
  updateCompany,
  deleteCompany,
  deleteCompanies,
  toggleCompaniesActivity
} from '../../controllers/companyController.js';

const router = express.Router();

// All routes require authentication
router.use(authenticate);

/**
 * @swagger
 * /companies:
 *   get:
 *     summary: Get all companies
 *     tags: [Companies]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *         description: Page number for pagination (default 1)
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *         description: Number of items per page (default 10)
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search term to filter companies by name or email
 *     responses:
 *       200:
 *         description: List of companies retrieved successfully
 *       400:
 *         description: Validation error
 */
router.get('/', getAllCompanies);

/**
 * @swagger
 * /companies/{id}:
 *   get:
 *     summary: Get a company by ID
 *     tags: [Companies]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: The ID of the company
 *     responses:
 *       200:
 *         description: Company retrieved successfully
 *       404:
 *         description: Company not found
 */
router.get('/:id', getCompanyById);

/**
 * @swagger
 * /companies:
 *   post:
 *     summary: Create a new company
 *     tags: [Companies]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - nameEn
 *               - nameAr
 *             properties:
 *               nameEn:
 *                 type: string
 *                 description: English name of the company
 *                 minLength: 2
 *                 maxLength: 100
 *               nameAr:
 *                 type: string
 *                 description: Arabic name of the company
 *                 minLength: 2
 *                 maxLength: 100
 *               email:
 *                 type: string
 *                 format: email
 *                 description: Email of the company
 *                 maxLength: 100
 *               phone:
 *                 type: string
 *                 description: Phone number (10-15 digits, can include +, spaces, hyphens, parentheses)
 *               address:
 *                 type: string
 *                 description: English address
 *                 minLength: 2
 *                 maxLength: 200
 *               address_ar:
 *                 type: string
 *                 description: Arabic address
 *                 minLength: 2
 *                 maxLength: 200
 *               isActive:
 *                 type: boolean
 *                 description: Whether the company is active or not
 *     responses:
 *       201:
 *         description: Company created successfully
 *       400:
 *         description: Validation error
 */
router.post('/', validateAddCompany, validateRequest, addCompany);

/**
 * @swagger
 * /companies/{id}:
 *   put:
 *     summary: Update a company
 *     tags: [Companies]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: The ID of the company to update
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               nameEn:
 *                 type: string
 *                 description: English name of the company
 *                 minLength: 2
 *                 maxLength: 100
 *               nameAr:
 *                 type: string
 *                 description: Arabic name of the company
 *                 minLength: 2
 *                 maxLength: 100
 *               email:
 *                 type: string
 *                 format: email
 *                 description: Email of the company
 *                 maxLength: 100
 *               phone:
 *                 type: string
 *                 description: Phone number of the company (10-15 digits, may include +, spaces, hyphens, parentheses)
 *               address:
 *                 type: string
 *                 description: English address
 *                 minLength: 2
 *                 maxLength: 200
 *               address_ar:
 *                 type: string
 *                 description: Arabic address
 *                 minLength: 2
 *                 maxLength: 200
 *               isActive:
 *                 type: boolean
 *                 description: Whether the company is active or not
 *     responses:
 *       200:
 *         description: Company updated successfully
 *       400:
 *         description: Validation error
 *       404:
 *         description: Company not found
 */
router.put('/:id', validateUpdateCompany, validateRequest, updateCompany);





/**
 * @swagger
 * /companies/{id}:
 *   delete:
 *     summary: Soft delete a Company by ID
 *     tags: [Companies]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: The ID of the Company to delete
 *         schema:
 *           type: string
 *           format: objectId
 *     responses:
 *       200:
 *         description: Company deleted successfully
 *       400:
 *         description: Invalid Company ID
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Company not found
 */
router.delete('/:id', deleteCompany);

/**
 * @swagger
 * /companies/bulk-delete:
 *   delete:
 *     summary: Bulk delete companies
 *     tags: [Companies]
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
 *                 description: Array of company IDs to delete
 *     responses:
 *       200:
 *         description: Companies deleted successfully
 *       400:
 *         description: Invalid input
 */
router.delete('/bulk-delete', deleteCompanies);

router.put('/bulk/toggle-activity', toggleCompaniesActivity);


export default router;