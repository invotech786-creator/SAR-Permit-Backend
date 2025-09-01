import mongoose from 'mongoose';
import RevisionModel from '../classes/RevisionModel.js';
import addSoftDeleteMiddleware from '../middlewares/softDeleteMiddleware.js';

const permitSchema = new mongoose.Schema({
    companyId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Company',
    },
    purposeAr: {
        type: String,
        trim: true
    },
    purposeEn: {
        type: String,
        trim: true
    },
    number: {
        type: String,
        index: true
    },
    workPermitType:{
        type: String,
        enum: ['visitor', 'employee'],
    },
    type: {
        type: String,
        enum: ['entry and exit', 'entry', 'exit'],
    },
    startingDepartmentId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Department',
    },
    startDate: {
        type: Date,
        required: true
    },
    endDate: {
        type: Date,
        required: true
    },
    responsibleId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
    },
    locations: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Location' }],
    people: [{
        nameAr: String,
        nameEn: String,
        nationality: String,
        nationalId: String,
        status: { type: Number, default: 0 }, // 0 pending, 1 approved, 2 declined
        statusChangedAt: { type: Date, default: null },
        statusChangedByUser: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
        statusChangedByDepartment: { type: mongoose.Schema.Types.ObjectId, ref: 'Department', default: null },
        image: String,
    }],
    equipments: [{
        _id: false,
        nameAr: String,
        nameEn: String,
        descriptionAr: String,
        descriptionEn: String,
        count: Number,
        image: String
    }],
    vehicles: [{
        _id: false,
        type: { type: String },
        plateNumber: String,
        color: String,
        image: String
    }],
    currentLevel: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'DepartmentSequence',
    },
    currentStatus: {
        type: Number,
        default: 0 // 0 pending, 1 approved, 2 declined
    },
    finalStatus: {
        type: Number,
        default: 0 // 0 pending, 1 approved, 2 declined
    },
    history: [{
        _id: false,
        levelId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'DepartmentSequence',
        },
        statusChangedAt: {
            type: Date,
        },
        statusChangedByUser: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
        },
        statusChangedByDepartment: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Department',
        },
        declineReason: {
            type: String
        },
        status: {
            type: Number // 1 approved, 2 declined
        }
    }],
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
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

// Update updatedAt before saving
permitSchema.pre('save', function (next) {
    if (this.isModified() && !this.isNew) {
        this.updatedAt = Date.now();
    }
    next();
});

addSoftDeleteMiddleware(permitSchema);

RevisionModel.addRevisionHooks(permitSchema, 'Permit');

export default mongoose.model('Permit', permitSchema);