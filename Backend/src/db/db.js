import mongoose from "mongoose";

const connectDB = async () => {
  const mongoUrl = process.env.MONGOURL;

  if (!mongoUrl || !mongoUrl.trim()) {
    throw new Error("MONGOURL is missing from environment variables.");
  }

  try {
    const connection = await mongoose.connect(mongoUrl);
    console.log("DB CONNECT SUCCESSFUL");
    return connection;
  } catch (err) {
    console.error(`DB CONNECT FAILED: ${err.message}`);
    throw err;
  }
};

export default connectDB;
