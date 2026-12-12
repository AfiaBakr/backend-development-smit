// Data types import karna
const { DataTypes } = require("sequelize");

// Database connection import karna
const sequelize = require("../config/database");

// Course model create karna
const Course = sequelize.define("Course", {

    // Course ka naam
    title: {
        type: DataTypes.STRING,
        allowNull: false
    },

    // Course ki fee
    fee: {
        type: DataTypes.INTEGER,
        allowNull: false,

        // Negative fee allow nahi hogi
        validate: {
            min: 0
        }
    }

}, {
    // Database table ka naam
    tableName: "courses",

    // Automatic date and time columns
    timestamps: true
});

// Course model export karna
module.exports = Course;
