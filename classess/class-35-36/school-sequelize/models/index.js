// Database connection import karna
const sequelize = require("../config/database");

// Dono models import karna
const Student = require("./Student");
const Course = require("./Course");

// Ek student ke multiple course records ho sakte hain
Student.hasMany(Course, {

    // Course table mein foreign key create hogi
    foreignKey: "studentId"
});

// Har course record ek student se belong karta hai
Course.belongsTo(Student, {

    foreignKey: "studentId"
});

// Database aur models export karna
module.exports = {
    sequelize,
    Student,
    Course
};
