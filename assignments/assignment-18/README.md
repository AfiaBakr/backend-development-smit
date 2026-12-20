# Inventory Management System

Node.js + Express + PostgreSQL + Sequelize REST API for managing products and categories.

## Setup
1. Install Node.js and PostgreSQL.
2. `npm install`
3. Copy `.env.example` to `.env` and enter your PostgreSQL username and password.
4. `npm run db:create` (creates `inventory_db`; or create it in pgAdmin)
5. `npm start` (tables are created automatically on first run)

## Endpoints
| Method | URL | Purpose |
|---|---|---|
| POST | /api/categories | Add a category `{ "name": "Electronics" }` |
| GET | /api/categories | View categories (with their products) |
| GET | /api/categories/:id | View one category |
| POST | /api/products | Add a product `{ name, price, quantity, categoryId }` |
| GET | /api/products | View products with category (`?categoryId=1` to filter) |
| GET | /api/products/:id | View one product with category |
| PUT | /api/products/:id | Update a product (send only changed fields) |
| DELETE | /api/products/:id | Delete a product |

## Validation
- name (category and product), price, quantity, categoryId are required
- price >= 0, quantity >= 0 and a whole number
- category name is unique; categoryId must exist
