// Sequelize ke data types import karna
const { DataTypes } = require("sequelize");

// Database connection import karna
const sequelize = require("../config/database");

// Student model define karna
const Student = sequelize.define("Student", {

    // Student ka naam
    name: {
        type: DataTypes.STRING,
        allowNull: false
    },

    // Student ka email
    email: {
        type: DataTypes.STRING,
        unique: true,
        allowNull: false,

        // Email format check karna
        validate: {
            isEmail: true
        }
    },

    // Student ki age
    age: {
        type: DataTypes.INTEGER
    }

}, {
    // PostgreSQL mein table ka exact naam
    tableName: "students",

    // Created aur updated time automatically maintain karna
    timestamps: true
});

// Student model export karna
module.exports = Student;
