// Sequelize library import kar rahe hain
const { Sequelize } = require("sequelize");

// .env file se environment variables load karna
require("dotenv").config();

// Sequelize ka instance create karna
const sequelize = new Sequelize(

    // Database ka naam
    process.env.DB_NAME,

    // PostgreSQL username
    process.env.DB_USER,

    // PostgreSQL password
    process.env.DB_PASSWORD,

    {
                // Database server ka address
        host: process.env.DB_HOST,

        // PostgreSQL ka port number
        port: Number(process.env.DB_PORT),

        // Database ka type define karna
        dialect: "postgres",

        // Generated SQL queries terminal mein show karna
        logging: console.log
    }
);

// Connection instance doosri files mein use karne ke liye
module.exports = sequelize;

