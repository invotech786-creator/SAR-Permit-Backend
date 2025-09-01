import multer from 'multer';

// Configure multer with file validation
const storage = multer.memoryStorage();

const createFileFilter = (allowedTypes = defaultAllowedTypes, allowedTypesWritten = 'JPG, PNG, PDF, ZIP, RAR') => {
    return (req, file, cb) => {
        if (allowedTypes.includes(file.mimetype)) {
            cb(null, true);
        } else {
            // Create a custom error for invalid file type
            const error = new Error(req.__('validation.invalid_file_type', {
                field: req.__('fields.attachment_field'),
                types: allowedTypesWritten
            }));
            error.code = 'INVALID_FILE_TYPE';
            cb(error, false);
        }
    };
}

const defaultAllowedTypes = [
    'image/jpeg',
    'image/png',
    'application/pdf',
    'application/zip',
    'application/x-rar-compressed',
    'application/octet-stream',
    'application/x-zip-compressed',
    'multipart/x-zip'
];

export const validateSingleFile = (fieldName, maxSizeMB = 20, isRequired = false, allowedTypes, allowedTypesWritten) => {
    const upload = multer({
        storage: storage,
        fileFilter: createFileFilter(allowedTypes, allowedTypesWritten),
        limits: {
            fileSize: maxSizeMB * 1024 * 1024,
            files: 1
        }
    });

    return (req, res, next) => {
        upload.single(fieldName)(req, res, (err) => {
            if (err) {
                return next(err);
            }

            // Check if file is required but not provided
            if (isRequired && !req.file) {
                return res.status(400).json({
                    error: `File attachment is required for field: ${fieldName}`
                });
            }

            next();
        });
    };
};

// Multiple files validation for single field
export const validateMultipleFiles = (fieldName, maxSizeMB = 20, maxCount = 5, minCount = 0, allowedTypes, allowedTypesWritten) => {
    const upload = multer({
        storage: storage,
        fileFilter: createFileFilter(allowedTypes, allowedTypesWritten),
        limits: {
            fileSize: maxSizeMB * 1024 * 1024,
            files: maxCount
        }
    });

    return (req, res, next) => {
        upload.array(fieldName, maxCount)(req, res, (err) => {
            if (err) {
                return next(err);
            }

            // Check minimum file count requirement
            if (minCount > 0 && (!req.files || req.files.length < minCount)) {
                return res.status(400).json({
                    success: false,
                    message: "Validation failed",
                    error: {
                        field: fieldName,
                        message: `At least ${minCount} file(s) required for field: ${fieldName}`
                    }
                });
            }

            // Check maximum file count
            if (req.files && req.files.length > maxCount) {
                return res.status(400).json({
                    success: false,
                    message: "Validation failed",
                    error: {
                        field: fieldName,
                        message: `Maximum ${maxCount} files allowed for field: ${fieldName}`
                    }
                });
            }

            next();
        });
    };
};

// Multiple files validation for multiple fields
export const validateMultipleFields = (fields, allowedTypes, allowedTypesWritten) => {
    // fields should be an array like: [{ name: 'documents', maxCount: 3 }, { name: 'images', maxCount: 5 }]
    const upload = multer({
        storage: storage,
        fileFilter: createFileFilter(allowedTypes, allowedTypesWritten),
        limits: {
            fileSize: 20 * 1024 * 1024, // Default 20MB per file
        }
    });

    return (req, res, next) => {
        upload.fields(fields)(req, res, (err) => {
            if (err) {
                return next(err);
            }

            // Additional validation for required fields can be added here
            // You can check req.files object which will have structure:
            // { fieldName1: [file1, file2], fieldName2: [file3, file4] }

            next();
        });
    };
};

// Enhanced error handler for multiple files
export const handleMulterError = (error, req, res, next) => {
    if (error instanceof multer.MulterError) {
        if (error.code === 'LIMIT_FILE_SIZE') {
            return res.status(400).json({
                success: false,
                message: "Validation failed",
                error: {
                    field: "File",
                    message: 'File too large.'
                }
            });
        }
        if (error.code === 'LIMIT_FILE_COUNT') {
            return res.status(400).json({
                success: false,
                message: "Validation failed",
                error: {
                    field: "File",
                    message: 'Too many files uploaded'
                }
            });
        }
        if (error.code === 'LIMIT_UNEXPECTED_FILE') {
            return res.status(400).json({
                success: false,
                message: "Validation failed",
                error: {
                    field: "File",
                    message: 'Unexpected file field'
                }
            });
        }
        if (error.code === 'LIMIT_PART_COUNT') {
            return res.status(400).json({
                success: false,
                message: "Validation failed",
                error: {
                    field: "File",
                    message: 'Too many parts in multipart form'
                }
            });
        }
        if (error.code === 'LIMIT_FIELD_KEY') {
            return res.status(400).json({
                success: false,
                message: "Validation failed",
                error: {
                    field: "File",
                    message: 'Field name too long'
                }
            });
        }
        if (error.code === 'LIMIT_FIELD_VALUE') {
            return res.status(400).json({
                success: false,
                message: "Validation failed",
                error: {
                    field: "File",
                    message: 'Field value too long'
                }
            });
        }
        if (error.code === 'LIMIT_FIELD_COUNT') {
            return res.status(400).json({
                success: false,
                message: "Validation failed",
                error: {
                    field: "File",
                    message: 'Too many fields'
                }
            });
        }
    }

    if (error && error.code === 'INVALID_FILE_TYPE') {
        return res.status(400).json({
            success: false,
            message: "Validation failed",
            error: {
                field: "File",
                message: error.message
            }
        });
    }

    next(error);
};