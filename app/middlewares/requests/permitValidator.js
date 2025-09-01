import { body } from 'express-validator';
import { existsInDb } from '../../utils/customValidation.js';
import Company from '../../models/Company.js';
import Department from '../../models/Department.js';

// Validator for creating permits
export const validateCreatePermit = [
    body('companyId')
        .notEmpty()
        .withMessage((value, { req }) => req.__('validation.required', { field: req.__('fields.company') }))
        .isMongoId()
        .withMessage((value, { req }) => req.__('validation.invalid_id', { field: req.__('fields.company') }))
        .custom(existsInDb(Company)),

    body('purposeAr')
        .notEmpty()
        .withMessage((value, { req }) => req.__('validation.required', { field: req.__('fields.purpose') }))
        .isString()
        .withMessage((value, { req }) => req.__('validation.invalid_string', { field: req.__('fields.purpose') }))
        .trim()
        .isLength({ max: 500 })
        .withMessage((value, { req }) => req.__('validation.max_length', { field: req.__('fields.purpose'), max: 500 })),

    body('purposeEn')
        .optional()
        .isString()
        .withMessage((value, { req }) => req.__('validation.invalid_string', { field: req.__('fields.purpose') }))
        .trim()
        .isLength({ max: 500 })
        .withMessage((value, { req }) => req.__('validation.max_length', { field: req.__('fields.purpose'), max: 500 })),

    body('type')
        .notEmpty()
        .withMessage((value, { req }) => req.__('validation.required', { field: req.__('fields.type') }))
        .isIn(['entry', 'exit', 'entry and exit'])
        .withMessage((value, { req }) => req.__('validation.invalid_enum', { field: req.__('fields.type'), values: 'entry, exist, entry and exit' })),

        body('workPermitType')
        .notEmpty()
        .withMessage((value, { req }) => req.__('validation.required', { field: req.__('fields.work_permit_type') }))
        .isIn(['visitor', 'employee'])
        .withMessage((value, { req }) => req.__('validation.invalid_enum', { field: req.__('fields.work_permit_type'), values: 'visitor, employee' })),

    body('startingDepartmentId')
        .notEmpty()
        .withMessage((value, { req }) => req.__('validation.required', { field: req.__('fields.starting_department') }))
        .isMongoId()
        .withMessage((value, { req }) => req.__('validation.invalid_id', { field: req.__('fields.starting_department') }))
        .custom(existsInDb(Department)),

    body('startDate')
        .notEmpty()
        .withMessage((value, { req }) => req.__('validation.required', { field: req.__('fields.start_date') }))
        .isISO8601()
        .withMessage((value, { req }) => req.__('validation.invalid_date', { field: req.__('fields.start_date') })),

    body('endDate')
        .notEmpty()
        .withMessage((value, { req }) => req.__('validation.required', { field: req.__('fields.end_date') }))
        .isISO8601()
        .withMessage((value, { req }) => req.__('validation.invalid_date', { field: req.__('fields.end_date') }))
        .custom((value, { req }) => {
            if (new Date(value) <= new Date(req.body.startDate)) {
                throw new Error(req.__('validation.end_date_after_start'));
            }
            return true;
        }),

    body('responsibleId')
        .notEmpty()
        .withMessage((value, { req }) => req.__('validation.required', { field: req.__('fields.responsible_person') }))
        .isMongoId()
        .withMessage((value, { req }) => req.__('validation.invalid_id', { field: req.__('fields.responsible') })),

    body('locations')
        .notEmpty()
        .withMessage((value, { req }) => req.__('validation.required', { field: req.__('fields.locations') }))
        .isArray()
        .withMessage((value, { req }) => req.__('validation.invalid_array', { field: req.__('fields.locations') })),

    body('locations.*')
        .notEmpty()
        .withMessage((value, { req }) => req.__('validation.required', { field: req.__('fields.location_id') }))
        .isMongoId()
        .withMessage((value, { req }) => req.__('validation.invalid_id', { field: req.__('fields.location_id') }))
];



// Validator for updating permit status
export const validateUpdatePermitStatus = [
    body('status')
        .notEmpty()
        .withMessage((value, { req }) => req.__('validation.required', { field: req.__('fields.status') }))
        .isIn([0, 1, 2])
        .withMessage((value, { req }) => req.__('validation.invalid_enum', { field: req.__('fields.status'), values: '0 (pending), 1 (approved), 2 (declined)' })),

    body('declineReason')
        .optional()
        .isString()
        .withMessage((value, { req }) => req.__('validation.invalid_string', { field: req.__('fields.decline_reason') }))
        .trim()
        .isLength({ min: 5, max: 500 })
        .withMessage((value, { req }) => req.__('validation.length_between', { field: req.__('fields.decline_reason'), min: 5, max: 500 }))
];

// Validator for updating person status within permit
export const validateUpdatePersonStatus = [
    body('personId')
        .notEmpty()
        .withMessage((value, { req }) => req.__('validation.required', { field: req.__('fields.person_id') }))
        .isString()
        .withMessage((value, { req }) => req.__('validation.invalid_string', { field: req.__('fields.person_id') })),
];