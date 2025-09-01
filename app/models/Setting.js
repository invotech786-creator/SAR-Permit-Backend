import mongoose from 'mongoose';
import RevisionModel from '../classes/RevisionModel.js';
import addSoftDeleteMiddleware from '../middlewares/softDeleteMiddleware.js';


const settingSchema = new mongoose.Schema({
    key: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },
    nameAr: {
        type: String,
        required: false,
        trim: true
    },
    nameEn: {
        type: String,
        required: false,
        trim: true
    },
    value: {
        type: mongoose.Schema.Types.Mixed, // Allows String, Boolean, Number, Object, etc.
        required: false,
        trim: true
    },
    type: {
        type: String,
        enum: ['string', 'boolean', 'number', 'object', 'array'],
        default: 'string'
    },
    descriptionEn: { // Added for better documentation
        type: String,
        required: false,
        trim: true
    },
    descriptionAr: { // Added for better documentation
        type: String,
        required: false,
        trim: true
    },
    category: { // Added for grouping settings
        type: String,
        required: false,
        trim: true
    },
    isActive: { // Added for enabling/disabling settings
        type: Boolean,
        default: true
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null
    },
    modifiedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    isDeleted: {
        type: Boolean,
        default: false
    }
}, {
    timestamps: true
});

// Add indexes for better performance
settingSchema.index({ key: 1 });
settingSchema.index({ category: 1 });
settingSchema.index({ isDeleted: 1 });

// Update updatedAt before saving
settingSchema.pre('save', function (next) {
    if (this.isModified() && !this.isNew) {
        this.updatedAt = Date.now();
    }
    next();
});

addSoftDeleteMiddleware(settingSchema);

RevisionModel.addRevisionHooks(settingSchema, 'Setting');

export default mongoose.model('Setting', settingSchema);