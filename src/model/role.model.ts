import { model, Schema, Types } from "mongoose";
import './permission.model'

export interface IRole {
    name: string;
    level: number;
    isSystem: boolean;
    isFullOperational: boolean;
    permissions: Types.ObjectId[];
    createdAt?: Date;
    updatedAt?: Date;
}

const roleSchema = new Schema<IRole>({
    name: {
        type: String,
        required: true,
        unique: true,
        uppercase: true,
        trim: true,
        index: true
    },
    level: {
        type: Number,
        required: true,
        default: 10
    },
    isSystem: {
        type: Boolean,
        default: false
    },
    isFullOperational: {
        type: Boolean,
        default: false
    },
    permissions: [
        {
            type: Schema.Types.ObjectId,
            ref: 'Permission'
        }
    ],
},
    {
        timestamps: true
    }
)

export const Role = model<IRole>('Role', roleSchema);