const express = require("express");
const { getAllStudents, deleteStudent } = require("../controllers/adminController");
const { protect } = require("../middleware/authMiddleware");
const { authorize } = require("../middleware/roleMiddleware");

const router = express.Router();

// Every admin route requires a valid JWT AND the admin role
router.use(protect, authorize("admin"));

router.get("/students", getAllStudents);
router.delete("/students/:id", deleteStudent);

module.exports = router;
