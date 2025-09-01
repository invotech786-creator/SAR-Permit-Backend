import { body } from 'express-validator';
import { uniqueValidation } from '../../utils/customValidation.js';
import User from '../../models/User.js';

// Factory function that creates validation middleware
export const validateAddUser = [
  body('nameAr')
    .notEmpty()
    .withMessage((value, { req }) => req.__('validation.required', { field: req.__('fields.arabic_name_field') }))
    .isLength({ min: 2, max: 50 })
    .withMessage((value, { req }) => req.__('validation.length_between', {
      field: req.__('fields.arabic_name_field'),
      min: 2,
      max: 50
    })),

  body('nameEn')
    .notEmpty()
    .withMessage((value, { req }) => req.__('validation.required', { field: req.__('fields.english_name_field') }))
    .isLength({ min: 2, max: 50 })
    .withMessage((value, { req }) => req.__('validation.length_between', {
      field: req.__('fields.english_name_field'),
      min: 2,
      max: 50
    })),

  body('email')
    .isEmail()
    .withMessage((value, { req }) => req.__('validation.invalid_email'))
    .normalizeEmail()
    .isLength({ max: 100 })
    .withMessage((value, { req }) => req.__('validation.length_max', {
      field: req.__('fields.email_field'),
      max: 100
    }))
    .custom(uniqueValidation(User, 'email')),

  body('phone')
    .notEmpty()
    .withMessage((value, { req }) => req.__('validation.required', { field: req.__('fields.phone_field') }))
    .matches(/^[\+]?[0-9\s\-\(\)]{10,15}$/)
    .withMessage((value, { req }) => req.__('validation.invalid_phone')),

  body('username')
    .notEmpty()
    .withMessage((value, { req }) => req.__('validation.required', { field: req.__('fields.username_field') }))
    .isLength({ min: 3, max: 30 })
    .withMessage((value, { req }) => req.__('validation.length_between', {
      field: req.__('fields.username_field'),
      min: 3,
      max: 30
    }))
    .matches(/^[a-zA-Z0-9_]+$/)
    .withMessage((value, { req }) => req.__('validation.username_format'))
    .custom(uniqueValidation(User, 'username')),

  body('password')
    .isLength({ min: 6 })
    .withMessage((value, { req }) => req.__('validation.length_min', {
      field: req.__('fields.password_field'),
      min: 6
    }))
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage((value, { req }) => req.__('validation.password_complexity')),

  body('roleId')
    .notEmpty()
    .withMessage((value, { req }) => req.__('validation.required', { field: req.__('fields.role_id_field') }))
    .isMongoId()
    .withMessage((value, { req }) => req.__('validation.invalid_mongodb_id', { field: req.__('fields.role_id_field') })),

  body('companyId')
    .notEmpty()
    .withMessage((value, { req }) => req.__('validation.required', { field: req.__('fields.company_id_field') }))
    .isMongoId()
    .withMessage((value, { req }) => req.__('validation.invalid_mongodb_id', { field: req.__('fields.company_id_field') })),

  body('departmentId')
    .optional()
    .isMongoId()
    .withMessage((value, { req }) => req.__('validation.invalid_mongodb_id', { field: req.__('fields.department_id_field') })),

  body('jobTitleId')
    .optional()
    .isMongoId()
    .withMessage((value, { req }) => req.__('validation.invalid_mongodb_id', { field: req.__('fields.job_title') })),

];


// Validation for updating a user
export const validateUpdateUser = [
  body('nameAr')
    .optional()
    .isLength({ min: 2, max: 50 })
    .withMessage((value, { req }) => req.__('validation.length_between', {
      field: req.__('fields.arabic_name_field'),
      min: 2,
      max: 50
    })),

  body('nameEn')
    .optional()
    .isLength({ min: 2, max: 50 })
    .withMessage((value, { req }) => req.__('validation.length_between', {
      field: req.__('fields.english_name_field'),
      min: 2,
      max: 50
    })),

  body('email')
    .optional()
    .isEmail()
    .withMessage((value, { req }) => req.__('validation.invalid_email'))
    .normalizeEmail()
    .isLength({ max: 100 })
    .withMessage((value, { req }) => req.__('validation.length_max', {
      field: req.__('fields.email_field'),
      max: 100
    })),

  body('phone')
    .optional()
    .matches(/^[\+]?[0-9\s\-\(\)]{10,15}$/)
    .withMessage((value, { req }) => req.__('validation.invalid_phone')),

  body('username')
    .optional()
    .isLength({ min: 3, max: 30 })
    .withMessage((value, { req }) => req.__('validation.length_between', {
      field: req.__('fields.username_field'),
      min: 3,
      max: 30
    }))
    .matches(/^[a-zA-Z0-9_]+$/)
    .withMessage((value, { req }) => req.__('validation.username_format')),

  body('password')
    .optional()
    .isLength({ min: 6 })
    .withMessage((value, { req }) => req.__('validation.length_min', {
      field: req.__('fields.password_field'),
      min: 6
    }))
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage((value, { req }) => req.__('validation.password_complexity')),

  body('roleId')
    .optional()
    .isMongoId()
    .withMessage((value, { req }) => req.__('validation.invalid_mongodb_id', { field: req.__('fields.role_id_field') })),

  body('companyId')
    .notEmpty()
    .withMessage((value, { req }) => req.__('validation.required', { field: req.__('fields.company') }))
    .isMongoId()
    .withMessage((value, { req }) => req.__('validation.invalid_mongodb_id', { field: req.__('fields.company') })),

  body('departmentId')
    .optional()
    .isMongoId()
    .withMessage((value, { req }) => req.__('validation.invalid_mongodb_id', { field: req.__('fields.department_id_field') })),

  body('jobTitleId')
    .optional()
    .isMongoId()
    .withMessage((value, { req }) => req.__('validation.invalid_mongodb_id', { field: req.__('fields.job_title') })),


];

// Validation for login
export const validateLogin = [
  body('username')
    .notEmpty()
    .withMessage((value, { req }) => req.__('messages.login_username_required')),

  body('password')
    .notEmpty()
    .withMessage((value, { req }) => req.__('messages.login_password_required'))
];

// Validation for MongoDB ObjectId parameters
export const validateObjectId = (paramName = 'id') => [
  body(paramName)
    .optional()
    .isMongoId()
    .withMessage((value, { req }) => req.__('validation.invalid_mongodb_id', { field: paramName }))
];