import mongoose from "mongoose";
import { env } from "./env";
import { logger } from "./logger";


export const connectDB = async (): Promise<void> => {
    try {

        mongoose.connection.on('disconnected', () => {
            logger.warn("MongoDB disconnected")
        })

        mongoose.connection.on('error', (err) => {
            logger.error({err}, 'MongoDB run time error')
        })
        
        const conn = await mongoose.connect(env.MONGO_URI, {
            serverSelectionTimeoutMS: 5000 /// if you don't find DB withing 5 sec don't get stuck, just move on 
        });
        logger.info(`MongoDB Connected: ${conn.connection.host}`)
    } catch (error) {
        logger.fatal({error}, 'Initial MongoDB connection failed')
        process.exit(1);
    }
}

export const disconnectDB = async (): Promise<void> => {
    await mongoose.connection.close();
    logger.info('MongoDB connection closed gracefully')
}