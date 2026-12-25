import { model, Schema, Types } from "mongoose";
import bcrypt from 'bcryptjs'
import { env } from "../config/env";
import './role.model'



export interface IUser {
    _id: Types.ObjectId;
    name: string;
    email: string;
    password: string;
    role: Types.ObjectId;       // Active Role (Temp Admin banne par ADMIN ho jayega)
    baseRole: Types.ObjectId;   // Permanent Role (Hamesha EMPLOYEE rahega)
    isRootAdmin: boolean;       // True ONLY for seeded SuperAdmin (Immutable!)
    isTempPromoted: boolean;
    tempRoleExpiresAt: Date | null;
    promotedBy: Types.ObjectId | null;
    isActive: boolean;
    createdAt?: Date;
    updatedAt?: Date;
}

const userSchema = new Schema<IUser>(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },
        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true,
            index: true
        },
        password: {
            type: String,
            required: true,
            select: false
        },
        role: {
            type: Schema.Types.ObjectId,
            ref: 'Role',
            required: true
        },
        baseRole: {
            type: Schema.Types.ObjectId,
            ref: 'Role',
            required: true
        },
        isRootAdmin: {
            type: Boolean,
            default: false
        },
        isTempPromoted: {
            type: Boolean,
            default: false,
            index: true
        },
        tempRoleExpiresAt: {
            type: Date,
            default: null
        },
        promotedBy: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            default: null
        },
        isActive: {
            type: Boolean,
            default: true
        },
    },
    {
        timestamps: true
    }
);

// Password auto hash on create/update password 
userSchema.pre('save', async function() {
    if(!this.isModified('password')) return;
    this.password = await bcrypt.hash(this.password, env.BCRYPT_SALT_ROUNDS);
})

export const User = model<IUser>('User', userSchema);