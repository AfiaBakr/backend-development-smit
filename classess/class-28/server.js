require("dotenv").config();
 
import { listen } from "./app";
import connectDB from "./config/db";
 
const PORT = process.env.PORT || 3000;
 
const startServer = async () => {
  await connectDB();
  listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
};
 
startServer();
