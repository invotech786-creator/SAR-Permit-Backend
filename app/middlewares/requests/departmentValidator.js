import { body } from 'express-validator';

// Add Department validation
export const validateAddDepartment = [
    body('nameEn')
        .optional()
        .isString()
        .withMessage((value, { req }) => req.__('validation.invalid_string', { field: req.__('fields.name_field') }))
        .trim()
        .isLength({ min: 2, max: 100 })
        .withMessage((value, { req }) =>
            req.__('validation.length_between', { field: req.__('fields.name_field'), min: 2, max: 100 })
        ),
    body('nameAr')
        .optional()
        .isString()
        .withMessage((value, { req }) => req.__('validation.invalid_string', { field: req.__('fields.name_field') }))
        .trim()
        .isLength({ min: 2, max: 100 })
        .withMessage((value, { req }) =>
            req.__('validation.length_between', { field: req.__('fields.name_field'), min: 2, max: 100 })
        ),
];

// Update Department validation
export const validateUpdateDepartment = [
    body('nameEn')
        .optional()
        .isString()
        .withMessage((value, { req }) => req.__('validation.invalid_string', { field: req.__('fields.name_field') }))
        .trim()
        .isLength({ min: 2, max: 100 })
        .withMessage((value, { req }) => req.__('validation.length_between', { field: req.__('fields.name_field'), min: 2, max: 100 })),
    body('nameAr')
        .optional()
        .isString()
        .withMessage((value, { req }) => req.__('validation.invalid_string', { field: req.__('fields.name_field') }))
        .trim()
        .isLength({ min: 2, max: 100 })
        .withMessage((value, { req }) => req.__('validation.length_between', { field: req.__('fields.name_field'), min: 2, max: 100 })),
];
