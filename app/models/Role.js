import mongoose from 'mongoose';
import RevisionModel from '../classes/RevisionModel.js';
import addSoftDeleteMiddleware from '../middlewares/softDeleteMiddleware.js';

const roleSchema = new mongoose.Schema({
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
  descriptionAr: {
    type: String,
    trim: true
  },
  descriptionEn: {
    type: String,
    trim: true
  },
  permissions: {
    type: Object,
    default: {}
  },
  permissionIds: [{
    type: Number,
    ref: 'Permission'
  }],
  has_full_permission: {
    type: Boolean,
    default: false
  },
  isSuperAdmin: { type: Boolean, default: false },
  isActive: {
    type: Boolean,
    default: true
  },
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
roleSchema.pre('save', function (next) {
  if (this.isModified() && !this.isNew) {
    this.updatedAt = Date.now();
  }
  next();
});

addSoftDeleteMiddleware(roleSchema);

RevisionModel.addRevisionHooks(roleSchema, 'Role');

export default mongoose.model('Role', roleSchema);