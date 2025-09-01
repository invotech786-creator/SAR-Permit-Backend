import { body } from 'express-validator';
import Location from '../../models/Location.js';
import { uniqueValidation } from '../../utils/customValidation.js';

// Add Location validation
export const validateAddLocation = [
    body('nameEn')
        .optional()
        .isString()
        .withMessage((value, { req }) => req.__('validation.invalid_string', { field: req.__('fields.name_field') }))
        .trim()
        .isLength({ min: 2, max: 100 })
        .withMessage((value, { req }) =>
            req.__('validation.length_between', { field: req.__('fields.name_field'), min: 2, max: 100 })
        )
        .custom(uniqueValidation(Location, 'nameEn')),
    body('nameAr')
        .optional()
        .isString()
        .withMessage((value, { req }) => req.__('validation.invalid_string', { field: req.__('fields.name_field') }))
        .trim()
        .isLength({ min: 2, max: 100 })
        .withMessage((value, { req }) =>
            req.__('validation.length_between', { field: req.__('fields.name_field'), min: 2, max: 100 })
        )
        .custom(uniqueValidation(Location, 'nameAr')),
];

// Update Location validation
export const validateUpdateLocation = [
    body('nameEn')
        .optional()
        .isString()
        .withMessage((value, { req }) => req.__('validation.invalid_string', { field: req.__('fields.name_field') }))
        .trim()
        .isLength({ min: 2, max: 100 })
        .withMessage((value, { req }) =>
            req.__('validation.length_between', { field: req.__('fields.name_field'), min: 2, max: 100 })
        )
        .custom(uniqueValidation(Location, 'nameEn')),
    body('nameAr')
        .optional()
        .isString()
        .withMessage((value, { req }) => req.__('validation.invalid_string', { field: req.__('fields.name_field') }))
        .trim()
        .isLength({ min: 2, max: 100 })
        .withMessage((value, { req }) =>
            req.__('validation.length_between', { field: req.__('fields.name_field'), min: 2, max: 100 })
        )
        .custom(uniqueValidation(Location, 'nameAr')),
];
