import { model, Schema, Types } from "mongoose";



export interface IMenu {
    title: string;
    path: string;
    icon: string;
    order: number;
    requiredPermission: string; // e.g., 'users:read'
    parentId?: Types.ObjectId | null;
    isActive: boolean;
    createdAt?: Date;
    updatedAt?: Date;
}

const menuSchema = new Schema<IMenu>(
    {
        title: {
            type: String,
            required: true,
            trim: true
        },
        path: {
            type: String,
            required: true,
            unique: true,
            trim: true
        },
        icon: {
            type: String,
            required: true,
            trim: true
        },
        order: {
            type: Number,
            required: true,
            default: 0
        },
        requiredPermission: {
            type: String,
            required: true,
            lowercase: true,
            trim: true
        },
        parentId: {
            type: Schema.Types.ObjectId,
            ref: 'Menu',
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

export const Menu = model<IMenu>('Menu', menuSchema);