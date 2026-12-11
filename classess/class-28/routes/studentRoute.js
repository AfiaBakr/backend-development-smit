import { Router } from "express";
const router = Router();
import { createStudent, getStudents, getStudentByEmail, getStudentsByAge, getStudentsAboveAge, getStudentById, updateStudent, deleteStudent } from "../controllers/studentController";
 
router.post("/", createStudent);
router.get("/", getStudents);
router.get("/search", getStudentByEmail);
router.get("/by-age", getStudentsByAge);
router.get("/above-age", getStudentsAboveAge);
router.get("/:id", getStudentById);
router.put("/:id", updateStudent);
router.delete("/:id", deleteStudent);
 
export default router;
