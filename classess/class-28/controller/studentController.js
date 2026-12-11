import { create, find, findById, findOne, findByIdAndUpdate, findByIdAndDelete } from "../models/studentModel";
import { isValidObjectId } from "mongoose";
 


import Student from "../models/studentModel";
import mongoose from "mongoose";
 
const validId = (id) => isValidObjectId(id);
 
// CREATE: POST /api/students
const createStudent = async (req, res) => {
  try {
    const student = await create(req.body);
    res.status(201).json({ success: true, data: student });
  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({ success: false, message: error.message });
    }
    res.status(500).json({ success: false, message: "Server error" });
  }
};
 
// READ ALL: GET /api/students
const getStudents = async (req, res) => {
  try {
    const students = await find();
    res.json({ success: true, count: students.length, data: students });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server error" });
  }
};
 
// READ ONE: GET /api/students/:id
const getStudentById = async (req, res) => {
  try {
    if (!validId(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid ID" });
    }
    const student = await findById(req.params.id);
    if (!student) {
      return res.status(404).json({ success: false, message: "Student not found" });
    }
    res.json({ success: true, data: student });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server error" });
  }
};
 
// SEARCH BY EMAIL: GET /api/students/search?email=...
const getStudentByEmail = async (req, res) => {
  try {
    if (!req.query.email) {
      return res.status(400).json({ success: false, message: "Email is required" });
    }
    const student = await findOne({ email: req.query.email });
    if (!student) {
      return res.status(404).json({ success: false, message: "Student not found" });
    }
    res.json({ success: true, data: student });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server error" });
  }
};
 
// SEARCH EXACT AGE: GET /api/students/by-age?age=20
const getStudentsByAge = async (req, res) => {
  try {
    const age = Number(req.query.age);
    if (!req.query.age || !Number.isFinite(age)) {
      return res.status(400).json({ success: false, message: "Valid age is required" });
    }
    const students = await find({ age: age });
    res.json({ success: true, data: students });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server error" });
  }
};
 
// SEARCH AGE >: GET /api/students/above-age?age=18
const getStudentsAboveAge = async (req, res) => {
  try {
    const age = Number(req.query.age);
    if (!req.query.age || !Number.isFinite(age)) {
      return res.status(400).json({ success: false, message: "Valid age is required" });
    }
    const students = await find({ age: { $gt: age } });
    res.json({ success: true, data: students });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server error" });
  }
};
 
// UPDATE: PUT /api/students/:id
const updateStudent = async (req, res) => {
  try {
    if (!validId(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid ID" });
    }
    const student = await findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!student) {
      return res.status(404).json({ success: false, message: "Student not found" });
    }
    res.json({ success: true, message: "Student updated", data: student });
  } catch (error) {
    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({ success: false, message: error.message });
    }
    res.status(500).json({ success: false, message: "Server error" });
  }
};
 
// DELETE: DELETE /api/students/:id
const deleteStudent = async (req, res) => {
  try {
    if (!validId(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid ID" });
    }
    const student = await findByIdAndDelete(req.params.id);
    if (!student) {
      return res.status(404).json({ success: false, message: "Student not found" });
    }
    res.json({ success: true, message: "Student deleted" });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server error" });
  }
};
 
export default {
  createStudent,
  getStudents,
  getStudentById,
  getStudentByEmail,
  getStudentsByAge,
  getStudentsAboveAge,
  updateStudent,
  deleteStudent
};
