// Environment variables load karna
require("dotenv").config();

// Express framework import karna
const express = require("express");

// Database connection aur models import karna
const { sequelize, Student, Course } = require("./models");

// Express application create karna
const app = express();

// JSON request body read karne ke liye middleware
app.use(express.json());

// 10.2 Create Student API (POST)
// Isi server.js file mein add karein:
// New student create karne ki API
app.post("/students", async (req, res) => {

    try {

        // Request body se required fields lena
        const { name, email, age } = req.body;

        // Database mein new student insert karna
        const student = await Student.create({
            name,
            email,
            age
        });

        // Success response
        res.status(201).json(student);

    } catch (error) {

        // Error response
        res.status(400).json({
            message: error.message
        });
    }
});

// 10.3 Get All Students API (GET)
// Saare students retrieve karne ki API
app.get("/students", async (req, res) => {

    try {

        // Students table se saare records fetch karna
        const students = await Student.findAll();

        // Records JSON format mein return karna
        res.json(students);

    } catch (error) {

        res.status(500).json({
            message: error.message
        });
    }
});

// 10.4 Get Single Student API (GET by ID)
// Specific student retrieve karne ki API
app.get("/students/:id", async (req, res) => {

    try {

        // URL se ID receive karna
        const id = req.params.id;

        // Primary key ke through student search karna
        const student = await Student.findByPk(id);

        // Student exist nahi karta
        if (!student) {
            return res.status(404).json({
                message: "Student not found"
            });
        }

        // Student details return karna
        res.json(student);

    } catch (error) {

        res.status(500).json({
            message: error.message
        });
    }
});

// 10.5 Update Student API (PUT)
// Existing student update karne ki API
app.put("/students/:id", async (req, res) => {

    try {

        // Student ko ID se search karna
        const student = await Student.findByPk(
            req.params.id
        );

        // Student exist nahi karta
        if (!student) {
            return res.status(404).json({
                message: "Student not found"
            });
        }

        // Sirf allowed fields update karna
        const { name, email, age } = req.body;

        const changes = {};

        if (name !== undefined) changes.name = name;
        if (email !== undefined) changes.email = email;
        if (age !== undefined) changes.age = age;

        // Student ka data update karna
        await student.update(changes);

        // Updated student return karna
        res.json(student);

    } catch (error) {

        res.status(400).json({
            message: error.message
        });
    }
});

// 10.6 Delete Student API (DELETE)
// Student delete karne ki API
app.delete("/students/:id", async (req, res) => {

    try {

        // Student find karna
        const student = await Student.findByPk(
            req.params.id
        );

        // Student nahi mila
        if (!student) {
            return res.status(404).json({
                message: "Student not found"
            });
        }

        // Database se student delete karna
        await student.destroy();

        res.json({
            message: "Student deleted successfully"
        });

    } catch (error) {

        res.status(500).json({
            message: error.message
        });
    }
});

// Step 12: Database synchronization and server startup
// server.js ke bilkul end mein ye code add karein:
// Server start karne ke liye asynchronous function
async function startServer() {

    try {

        // PostgreSQL connection verify karna
        await sequelize.authenticate();

        console.log("PostgreSQL connected successfully!");

        // Models ke according missing tables create karna
        await sequelize.sync();

        console.log("Database tables synchronized!");

        // Port environment variable se lena
        const PORT = process.env.PORT || 5000;

        // Express server start karna
        app.listen(PORT, () => {
                        console.log(
                `Server running on port ${PORT}`
            );

        });

    } catch (error) {

        console.log("Database Error:", error.message);
    }
}

// Function call karna
startServer();

