import { body } from 'express-validator';
import { uniqueValidation } from '../../utils/customValidation.js';
import Company from '../../models/Company.js';


// Validation middleware for adding a company
export const validateAddCompany = [
    body('nameEn')
        .notEmpty()
        .withMessage((value, { req }) => req.__('validation.required', { field: req.__('fields.english_name_field') }))
        .isLength({ min: 2, max: 100 })
        .withMessage((value, { req }) => req.__('validation.length_between', { field: req.__('fields.english_name_field'), min: 2, max: 100 })),

    body('nameAr')
        .notEmpty()
        .withMessage((value, { req }) => req.__('validation.required', { field: req.__('fields.arabic_name_field') }))
        .isLength({ min: 2, max: 100 })
        .withMessage((value, { req }) => req.__('validation.length_between', { field: req.__('fields.arabic_name_field'), min: 2, max: 100 })),

    body('email')
        .optional()
        .isEmail()
        .withMessage((value, { req }) => req.__('validation.invalid_email'))
        .normalizeEmail()
        .isLength({ max: 100 })
        .withMessage((value, { req }) => req.__('validation.length_max', { field: req.__('fields.email_field'), max: 100 }))
        .custom(uniqueValidation(Company, 'email')),

    body('phone')
        .optional()
        .matches(/^[\+]?[0-9\s\-()]{10,15}$/)
        .withMessage((value, { req }) => req.__('validation.invalid_phone')),

    body('address')
        .optional()
        .isLength({ min: 2, max: 200 })
        .withMessage((value, { req }) => req.__('validation.length_between', { field: req.__('fields.english_address_field'), min: 2, max: 200 })),

    body('address_ar')
        .optional()
        .isLength({ min: 2, max: 200 })
        .withMessage((value, { req }) => req.__('validation.length_between', { field: req.__('fields.arabic_address_field'), min: 2, max: 200 })),

    body('isActive')
        .optional()
        .isBoolean()
        .withMessage((value, { req }) => req.__('validation.boolean', { field: req.__('fields.active_field') }))
];

// Validation middleware for updating a company
export const validateUpdateCompany = [
    body('nameEn')
        .optional()
        .isLength({ min: 2, max: 100 })
        .withMessage((value, { req }) => req.__('validation.length_between', { field: req.__('fields.english_name_field'), min: 2, max: 100 })),

    body('nameAr')
        .optional()
        .isLength({ min: 2, max: 100 })
        .withMessage((value, { req }) => req.__('validation.length_between', { field: req.__('fields.arabic_name_field'), min: 2, max: 100 })),

    body('email')
        .optional()
        .isEmail()
        .withMessage((value, { req }) => req.__('validation.invalid_email'))
        .normalizeEmail()
        .isLength({ max: 100 })
        .withMessage((value, { req }) => req.__('validation.length_max', { field: req.__('fields.email_field'), max: 100 }))
        .custom(uniqueValidation(Company, 'email')),

    body('phone')
        .optional()
        .matches(/^[\+]?[0-9\s\-()]{10,15}$/)
        .withMessage((value, { req }) => req.__('validation.invalid_phone')),

    body('address')
        .optional()
        .isLength({ min: 2, max: 200 })
        .withMessage((value, { req }) => req.__('validation.length_between', { field: req.__('fields.english_address_field'), min: 2, max: 200 })),

    body('address_ar')
        .optional()
        .isLength({ min: 2, max: 200 })
        .withMessage((value, { req }) => req.__('validation.length_between', { field: req.__('fields.arabic_address_field'), min: 2, max: 200 })),

    body('isActive')
        .optional()
        .isBoolean()
        .withMessage((value, { req }) => req.__('validation.boolean', { field: req.__('fields.active_field') }))
];
