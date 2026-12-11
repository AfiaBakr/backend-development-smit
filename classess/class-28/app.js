import express, { json } from "express";
import studentRoutes from "./routes/studentRoutes";
 
const app = express();
app.use(json());
app.use("/api/students", studentRoutes);
 
app.get("/", (req, res) => {
  res.send("Student Management API is running");
});
 
export default app;

