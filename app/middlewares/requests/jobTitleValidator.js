import { body } from 'express-validator';

export const validateAddJobTitle = [
    body('nameEn')
        .optional()
        .isLength({ min: 2, max: 100 })
        .withMessage('English name must be between 2 and 100 characters')
        .trim(),
    
    body('nameAr')
        .optional()
        .isLength({ min: 2, max: 100 })
        .withMessage('Arabic name must be between 2 and 100 characters')
        .trim(),
    
    body('description')
        .optional()
        .isLength({ max: 500 })
        .withMessage('Description must not exceed 500 characters')
        .trim(),
    
    body('isActive')
        .optional()
        .isBoolean()
        .withMessage('isActive must be a boolean value'),

    // At least one name should be provided
    body().custom((value, { req }) => {
        if (!req.body.nameEn && !req.body.nameAr) {
            throw new Error('At least one name (English or Arabic) is required');
        }
        return true;
    })
];

export const validateUpdateJobTitle = [
    body('nameEn')
        .optional()
        .isLength({ min: 2, max: 100 })
        .withMessage('English name must be between 2 and 100 characters')
        .trim(),
    
    body('nameAr')
        .optional()
        .isLength({ min: 2, max: 100 })
        .withMessage('Arabic name must be between 2 and 100 characters')
        .trim(),
    
    body('description')
        .optional()
        .isLength({ max: 500 })
        .withMessage('Description must not exceed 500 characters')
        .trim(),
    
    body('isActive')
        .optional()
        .isBoolean()
        .withMessage('isActive must be a boolean value')
];