import { body } from 'express-validator';

export const validateAddRole = [
  body('nameAr')
    .notEmpty()
    .withMessage((value, { req }) => req.__('validation.required', { field: req.__('fields.role_name_field') }))
    .isLength({ min: 2, max: 50 })
    .withMessage((value, { req }) => req.__('validation.length_between', { field: req.__('fields.role_name_field'), min: 2, max: 50 })),
  body('nameEn')
    .notEmpty()
    .withMessage((value, { req }) => req.__('validation.required', { field: req.__('fields.role_name_field') }))
    .isLength({ min: 2, max: 50 })
    .withMessage((value, { req }) => req.__('validation.length_between', { field: req.__('fields.role_name_field'), min: 2, max: 50 })),

  body('descriptionAr')
    .optional()
    .isLength({ max: 200 })
    .withMessage((value, { req }) => req.__('validation.max_length', { field: req.__('fields.description_field'), max: 200 })),
  body('descriptionEn')
    .optional()
    .isLength({ max: 200 })
    .withMessage((value, { req }) => req.__('validation.max_length', { field: req.__('fields.description_field'), max: 200 })),
  body('has_full_permission')
    .optional()
    .isBoolean()
    .withMessage((value, { req }) => req.__('validation.boolean', { field: req.__('fields.has_full_permission') })),
  body('isActive')
    .optional()
    .isBoolean()
    .withMessage((value, { req }) => req.__('validation.boolean', { field: req.__('fields.isActive') }))
];

export const validateUpdateRole = [
  body('nameAr')
    .notEmpty()
    .withMessage((value, { req }) => req.__('validation.required', { field: req.__('fields.role_name_field') }))
    .isLength({ min: 2, max: 50 })
    .withMessage((value, { req }) => req.__('validation.length_between', { field: req.__('fields.role_name_field'), min: 2, max: 50 })),
  body('nameEn')
    .notEmpty()
    .withMessage((value, { req }) => req.__('validation.required', { field: req.__('fields.role_name_field') }))
    .isLength({ min: 2, max: 50 })
    .withMessage((value, { req }) => req.__('validation.length_between', { field: req.__('fields.role_name_field'), min: 2, max: 50 })),

  body('descriptionAr')
    .optional()
    .isLength({ max: 200 })
    .withMessage((value, { req }) => req.__('validation.max_length', { field: req.__('fields.description_field'), max: 200 })),
  body('descriptionEn')
    .optional()
    .isLength({ max: 200 })
    .withMessage((value, { req }) => req.__('validation.max_length', { field: req.__('fields.description_field'), max: 200 })),
  body('has_full_permission')
    .optional()
    .isBoolean()
    .withMessage((value, { req }) => req.__('validation.boolean', { field: req.__('fields.has_full_permission') })),
  body('isActive')
    .optional()
    .isBoolean()
    .withMessage((value, { req }) => req.__('validation.boolean', { field: req.__('fields.isActive') }))
];