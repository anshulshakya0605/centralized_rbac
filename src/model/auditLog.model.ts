import { Schema, model, Types } from 'mongoose';

export interface IAuditLog {
    action: string;       // e.g., 'TEMP_PROMOTE_TO_ADMIN', 'REVERT_ROLE', 'AUTO_EXPIRE_ROLE'
    actorId: Types.ObjectId | null;
    targetUserId: Types.ObjectId;
    metadata?: Record<string, unknown>;
    createdAt?: Date;
}

const auditLogSchema = new Schema<IAuditLog>(
    {
        action: {
            type: String,
            required: true,
            uppercase: true,
            index: true

        },
        actorId: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            default: null

        },
        targetUserId: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true,
            index: true

        },
        metadata: {
            type: Schema.Types.Mixed,
            default: {}
        },
    },
    {
        timestamps: {
            createdAt: true,
            updatedAt: false

        }
    }
);

export const AuditLog = model<IAuditLog>('AuditLog', auditLogSchema);