import mongoose from 'mongoose';
import RevisionModel from '../classes/RevisionModel.js';
import addSoftDeleteMiddleware from '../middlewares/softDeleteMiddleware.js';

const departmentSchema = new mongoose.Schema({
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
    isActive: {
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
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }

});

departmentSchema.virtual('sequence', {
    ref: 'DepartmentSequence',
    localField: '_id',
    foreignField: 'departmentId',
    justOne: true
});

// Update updatedAt before saving
departmentSchema.pre('save', function (next) {
    if (this.isModified() && !this.isNew) {
        this.updatedAt = Date.now();
    }
    next();
});

addSoftDeleteMiddleware(departmentSchema);

RevisionModel.addRevisionHooks(departmentSchema, 'Department');

export default mongoose.model('Department', departmentSchema);