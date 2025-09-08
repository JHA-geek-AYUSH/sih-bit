import mongoose, { Schema, Document } from 'mongoose';
import { z } from 'zod';

// User Interface for TypeScript
export interface IUser extends Document {
  _id: string;
  email: string;
  name: string;
  password: string;
  role: 'admin' | 'manager' | 'staff' | 'user';
  department?: string;
  isVerified: boolean;
  verificationToken?: string;
  resetPasswordToken?: string;
  resetPasswordExpires?: Date;
  lastLogin?: Date;
  isActive: boolean;
  permissions: string[];
  createdAt: Date;
  updatedAt: Date;
}

// Mongoose User Schema
const UserSchema = new Schema<IUser>({
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
  },
  name: {
    type: String,
    required: true,
    trim: true,
  },
  password: {
    type: String,
    required: true,
  },
  role: {
    type: String,
    enum: ['admin', 'manager', 'staff', 'user'],
    default: 'user',
  },
  department: {
    type: String,
    trim: true,
  },
  isVerified: {
    type: Boolean,
    default: false,
  },
  verificationToken: String,
  resetPasswordToken: String,
  resetPasswordExpires: Date,
  lastLogin: Date,
  isActive: {
    type: Boolean,
    default: true,
  },
  permissions: {
    type: [String],
    default: ['dashboard.view'],
  },
}, {
  timestamps: true, // Automatically adds createdAt and updatedAt
});

// Create indexes (email index already created by unique: true)
UserSchema.index({ role: 1 });
UserSchema.index({ isActive: 1 });

// Export User model (prevent re-compilation in development)
export const User = mongoose.models.User || mongoose.model<IUser>('User', UserSchema);

// Validation schemas using Zod
export const registerUserSchema = z.object({
  email: z.string().email('Invalid email format'),
  name: z.string().min(2, 'Name must be at least 2 characters'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  role: z.enum(['admin', 'manager', 'staff', 'user']).default('user'),
  department: z.string().optional(),
});

export const loginUserSchema = z.object({
  email: z.string().email('Invalid email format'),
  password: z.string().min(1, 'Password is required'),
});

export const updateUserSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').optional(),
  email: z.string().email('Invalid email format').optional(),
  role: z.enum(['admin', 'manager', 'staff', 'user']).optional(),
  department: z.string().optional(),
  isActive: z.boolean().optional(),
  permissions: z.array(z.string()).optional(),
});

// Response schemas
export const userResponseSchema = z.object({
  _id: z.string(),
  email: z.string(),
  name: z.string(),
  role: z.string(),
  department: z.string().optional(),
  isVerified: z.boolean(),
  lastLogin: z.date().optional(),
  isActive: z.boolean(),
  permissions: z.array(z.string()),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export const authResponseSchema = z.object({
  user: userResponseSchema,
  token: z.string(),
});

// Issue Interface for TypeScript
export interface IIssue extends Document {
  _id: string;
  title: string;
  description: string;
  category: 'infrastructure' | 'sanitation' | 'utilities' | 'safety' | 'environment' | 'public_utilities' | 'waste' | 'roads' | 'other';
  priority: 'low' | 'medium' | 'high' | 'critical';
  status: 'open' | 'in-progress' | 'resolved' | 'closed';
  location: {
    lat: number;
    lng: number;
    address: string;
  };
  reportedBy: string;
  assignedTo?: string;
  images?: string[];
  timeline?: {
    id: string;
    type: 'comment' | 'status_change' | 'assignment' | 'image_upload' | 'resolution';
    timestamp: Date;
    user: string;
    userRole: string;
    content: string;
    metadata?: {
      oldValue?: string;
      newValue?: string;
      images?: string[];
      location?: {
        latitude: number;
        longitude: number;
        accuracy: number;
        address?: string;
        timestamp: number;
      };
    };
  }[];
  resolutionDetails?: {
    resolvedAt: Date;
    resolvedBy: string;
    resolutionNotes: string;
    resolutionImages?: string[];
    resolutionLocation?: {
      latitude: number;
      longitude: number;
      accuracy: number;
      address?: string;
      timestamp: number;
    };
    citizenFeedback?: {
      rating: number;
      comment: string;
      submittedAt: Date;
    };
  };
  createdAt: Date;
  updatedAt: Date;
}

// Mongoose Issue Schema
const IssueSchema = new Schema<IIssue>({
  title: {
    type: String,
    required: true,
    trim: true,
  },
  description: {
    type: String,
    required: true,
  },
  category: {
    type: String,
    enum: ['infrastructure', 'sanitation', 'utilities', 'safety', 'environment', 'public_utilities', 'waste', 'roads', 'other'],
    required: true,
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'critical'],
    required: true,
  },
  status: {
    type: String,
    enum: ['open', 'in-progress', 'resolved', 'closed'],
    default: 'open',
  },
  location: {
    lat: { type: Number, required: true },
    lng: { type: Number, required: true },
    address: { type: String, required: true },
  },
  reportedBy: {
    type: String,
    required: true,
  },
  assignedTo: String,
  images: [String],
  timeline: [{
    id: String,
    type: {
      type: String,
      enum: ['comment', 'status_change', 'assignment', 'image_upload', 'resolution'],
    },
    timestamp: { type: Date, default: Date.now },
    user: String,
    userRole: String,
    content: String,
    metadata: {
      oldValue: String,
      newValue: String,
      images: [String],
      location: {
        latitude: Number,
        longitude: Number,
        accuracy: Number,
        address: String,
        timestamp: Number,
      },
    },
  }],
  resolutionDetails: {
    resolvedAt: Date,
    resolvedBy: String,
    resolutionNotes: String,
    resolutionImages: [String],
    resolutionLocation: {
      latitude: Number,
      longitude: Number,
      accuracy: Number,
      address: String,
      timestamp: Number,
    },
    citizenFeedback: {
      rating: { type: Number, min: 1, max: 5 },
      comment: String,
      submittedAt: Date,
    },
  },
}, {
  timestamps: true,
});

// Create indexes
IssueSchema.index({ status: 1 });
IssueSchema.index({ priority: 1 });
IssueSchema.index({ category: 1 });
IssueSchema.index({ createdAt: -1 });

// Export Issue model
export const Issue = mongoose.models.Issue || mongoose.model<IIssue>('Issue', IssueSchema);
