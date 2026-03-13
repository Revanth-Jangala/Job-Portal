import mongoose from "mongoose";

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI, {
            serverSelectionTimeoutMS: 10000,
        });
        console.log("✅ MongoDB Connected successfully");
    } catch (error) {
        console.error("❌ MongoDB connection failed:", error.message);
        if (error.message.includes('ReplicaSetNoPrimary') || error.message.includes('ECONNREFUSED') || error.message.includes('timed out')) {
            console.error("\n⚠️  NETWORK ISSUE: Your current IP may not be whitelisted in MongoDB Atlas.");
            console.error("   → Go to MongoDB Atlas → Network Access → Add IP Address → Allow your current IP\n");
        }
        process.exit(1);
    }
};

export default connectDB;
