import { body } from 'express-validator';
import { existsInDb } from '../../utils/customValidation.js';
import Department from '../../models/Department.js';

// Add DepartmentSequence validation
export const validateAddDepartmentSequence = [
    body('departmentId')
        .notEmpty()
        .withMessage((value, { req }) => req.__('validation.required', { field: req.__('fields.department_id') }))
        .isMongoId()
        .withMessage((value, { req }) => req.__('validation.invalid_id', { field: req.__('fields.department_id') }))
        .custom(existsInDb(Department)),
    body('sequence')
        .notEmpty()
        .withMessage((value, { req }) => req.__('validation.required', { field: req.__('fields.sequence') }))
        .isNumeric()
        .withMessage((value, { req }) => req.__('validation.invalid_number', { field: req.__('fields.name_field') })),
];

export const validateBulkUpdateDepartmentSequence = [
    body('updates')
        .isArray({ min: 1 })
        .withMessage((value, { req }) => req.__('validation.array_required', { field: req.__('fields.updates') }))
        .custom((updates, { req }) => {
            if (updates.length > 100) { // Set a reasonable limit
                throw new Error(req.__('validation.max_items_exceeded', { max: 100 }));
            }
            return true;
        }),

    body('updates.*.departmentId')
        .notEmpty()
        .withMessage((value, { req }) => req.__('validation.required', { field: req.__('fields.department_id') }))
        .isMongoId()
        .withMessage((value, { req }) => req.__('validation.invalid_id', { field: req.__('fields.department_id') }))
        ,

    body('updates.*.sequence')
        .notEmpty()
        .withMessage((value, { req }) => req.__('validation.required', { field: req.__('fields.sequence') }))
        .isNumeric()
        .withMessage((value, { req }) => req.__('validation.invalid_number', { field: req.__('fields.sequence') })),

    // Custom validation to ensure at least one field is being updated per item
    body('updates.*')
        .custom((update, { req }) => {
            if (!update.departmentId && !update.sequence) {
                throw new Error(req.__('validation.at_least_one_field_required'));
            }
            return true;
        }),

    // Custom validation to check for duplicate IDs in the request
    body('updates')
        .custom((updates, { req }) => {
            const departmentIds = updates.map(update => update.departmentId);
            const uniqueIds = [...new Set(departmentIds)];
            if (departmentIds.length !== uniqueIds.length) {
                throw new Error(req.__('validation.duplicate_ids_in_request'));
            }
            return true;
        }),
];