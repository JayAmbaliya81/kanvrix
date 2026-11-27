
import mongoose from "mongoose";
import { DB_NAME } from "../constants.js";

let connectionPromise = null;

const connectDB = async () => {
    if (mongoose.connection.readyState === 1) {
        return mongoose.connection;
    }

    if (!connectionPromise) {
        connectionPromise = mongoose.connect(
            process.env.MONGODB_URI,
            { dbName: DB_NAME }
        ).catch((error) => {
            connectionPromise = null;
            throw error;
        });
    }

    return connectionPromise;
};

export default connectDB;
