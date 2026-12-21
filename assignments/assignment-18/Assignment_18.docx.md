**Assignment No. 18**

**Inventory Management Application with PostgreSQL**

**Technologies:** Node.js, Express.js, PostgreSQL, Sequelize ORM, Postman and pgAdmin

# **Question 1: Project – Inventory Management System**

Develop a small Inventory Management Application for a shop using PostgreSQL and Sequelize ORM. The application should allow users to manage products and their categories through REST APIs.

## **Project Requirements**

1. Create a PostgreSQL database named inventory\_db and connect it to Node.js using Sequelize. Store database credentials in a .env file.  
2. Create two Sequelize models: Category (id, name) and Product (id, name, price, quantity, categoryId).  
3. Establish a one-to-many relationship: one category can contain multiple products, and each product belongs to one category.  
4. Implement REST APIs to add and view categories, and to add, view, update and delete products (CRUD).  
5. Display product details along with their associated category.  
6. Validate required fields and ensure that price and quantity cannot be negative.  
7. Test all REST APIs using Postman and verify stored records in pgAdmin.  
8. Ensure that records remain available after restarting the server.

**Expected Output:** A working inventory management backend with PostgreSQL storage, related tables and CRUD APIs.

**Submission Requirements:** Submit the complete project source code and screenshots of Postman API tests and database records in pgAdmin. Include an .env.example file without real credentials.