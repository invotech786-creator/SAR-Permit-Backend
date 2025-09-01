import mongoose from 'mongoose';
import RevisionModel from '../classes/RevisionModel.js';
import addSoftDeleteMiddleware from '../middlewares/softDeleteMiddleware.js';

const permissionSchema = new mongoose.Schema({
  id: {
    type: Number,
    required: true,
    unique: true
  },
  key: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  name: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  module: {
    type: String,
    required: true,
    trim: true
  },
  action: {
    type: String,
    required: true,
    trim: true
  },
  displayName: {
    type: String,
    required: true,
    trim: true
  },
  isActive: {
    type: Boolean,
    default: true
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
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

// Create indexes for better query performance
permissionSchema.index({ module: 1, isActive: 1, isDeleted: 1 });
permissionSchema.index({ key: 1 });
permissionSchema.index({ name: 1 });

// Update updatedAt before saving
permissionSchema.pre('save', function (next) {
  if (this.isModified() && !this.isNew) {
    this.updatedAt = Date.now();
  }
  next();
});

addSoftDeleteMiddleware(permissionSchema);
RevisionModel.addRevisionHooks(permissionSchema, 'Permission');

export default mongoose.model('Permission', permissionSchema);