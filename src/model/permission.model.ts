import { model, Schema } from "mongoose";


export interface IPermission {
    key: string;
    module: string;
    description: string;
    createdAt?: Date;
    updatedAt?: Date;
}

const permissionSchema = new Schema<IPermission>({
    key: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        lowercase: true,
        index: true,
    },

    module: {
        type: String,
        required: true,
        trim: true,
        lowercase: true
    },

    description: {
        type: String,
        required: true,
        trim: true
    },
},
    {
        timestamps: true
    }
)

export const Permission = model<IPermission>('Permission', permissionSchema)