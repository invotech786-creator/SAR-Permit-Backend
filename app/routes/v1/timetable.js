import express from 'express';
import { handleMulterError, validateSingleFile } from '../../utils/singleFileValidation.js';
import { exportTo, exportToExcel, getTimetable, mppHistory, uploadAndImport } from '../../controllers/timetableController.js';
import { authenticate } from '../../middlewares/auth.js';

const router = express.Router();

router.use(authenticate);

/**
 * @swagger
 * /timetables:
 *   get:
 *     summary: Get timetable
 *     tags: [Timetables]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: timetable details
*/
router.get('/', getTimetable);

/**
 * @swagger
 * /timetables/upload:
 *   post:
 *     summary: Upload and import a timetable MPP file
 *     tags: [Timetables]
 *     consumes:
 *       - application/vnd.ms-project
 *       - application/x-msproject
 *       - application/mpp
 *       - application/octet-stream
 *       - application/dash-patch+xml
 *       - application/xml
 *       - text/xml
 *       - text/plain
 *       - text/csv
 *       - application/csv
 *       - application/vnd.ms-excel
 *       - application/vnd.openxmlformats-officedocument.spreadsheetml.sheet
 *     parameters:
 *       - in: formData
 *         name: timetable
 *         type: file
 *         description: The MPP timetable file to upload (max 50 MB) ['mpx', 'xer', 'xml', 'csv', 'xlsx', 'xls']
 *         required: true
 *     security:
 *       - bearerAuth: []
 */
router.post('/upload', validateSingleFile('timetable', 50, true, [
    // MS Project formats
    'application/vnd.ms-project',
    'application/x-msproject',
    'application/mpp',
    'application/octet-stream',
    'application/dash-patch+xml',

    // XML / MPX / XER
    'application/xml',
    'text/xml',
    'text/plain', // sometimes .xer or .mpx are detected as plain text

    // CSV
    'text/csv',
    'application/csv',

    // Excel
    'application/vnd.ms-excel', // .xls
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' // .xlsx
], 'MPP XER MPX XLS XLSX CSV XML'), handleMulterError, uploadAndImport);


/**
 * @swagger
 * /export/excel:
 *   get:
 *     summary: Export the latest timetable as an Excel file
 *     tags: [Timetables]
 *     produces:
 *       - application/vnd.openxmlformats-officedocument.spreadsheetml.sheet
 *     security:
 *       - bearerAuth: []
 */
router.get('/export/excel', exportToExcel);


/**
 * @swagger
 * /export:
 *   get:
 *     summary: Export the latest timetable
 *     tags: [Timetables]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: exportFormat
 *        enum: ['mpx', 'xer', 'xml', 'csv', 'xlsx', 'xls']
 */
router.get('/export', exportTo);

/**
 * @swagger
 * /mpp-history:
 *   get:
 *     summary: Get history of imported MPP timetables
 *     tags: [Timetables]
 *     security:
 *       - bearerAuth: []
 */
router.get('/mpp-history', mppHistory);

export default router;