import mongoose from "mongoose";
import Book from "../models/bookModel.js";

// Mongoose converts values such as "yes" to true, so types are checked first
const fieldTypes = {
    title: "string",
    author: "string",
    category: "string",
    publishedYear: "number",
    available: "boolean"
};

const checkBody = (data) => {
    if (!data || typeof data !== "object" || Array.isArray(data)) {
        return ["Request body must be a JSON object"];
    }

    return Object.entries(data).flatMap(([field, value]) => {
        if (!Object.hasOwn(fieldTypes, field)) return [`Invalid field: ${field}`];
        if (typeof value !== fieldTypes[field]) return [`${field} must be a ${fieldTypes[field]}`];
        return [];
    });
};

const fail = (res, status, message) =>
    res.status(status).json({ success: false, message });

const failValidation = (res, errors) =>
    res.status(400).json({ success: false, message: "Validation failed", errors });

const sendBook = (res, status, message, book) =>
    res.status(status).json({ success: true, message, data: book });

const sendList = (res, books) =>
    res.status(200).json({
        success: true,
        message: "Books retrieved successfully",
        count: books.length,
        data: books
    });

// Finds the book for /:id, or sends the error response and returns null
const findBook = async (req, res) => {
    const { id } = req.params;

    if (!mongoose.isObjectIdOrHexString(id)) {
        fail(res, 400, "Invalid book ID");
        return null;
    }

    const book = await Book.findById(id);
    if (!book) fail(res, 404, "Book not found");
    return book;
};

// GET /api/books
export const getAllBooks = async (req, res) => sendList(res, await Book.find());

// GET /api/books/search?title=Node
export const searchBooks = async (req, res) => {
    const { title } = req.query;

    if (typeof title !== "string" || title.trim() === "") {
        return fail(res, 400, "Query parameter 'title' is required");
    }

    // Treat characters such as ( or + as normal text, not as regex symbols
    const safeTitle = title.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    sendList(res, await Book.find({ title: { $regex: safeTitle, $options: "i" } }));
};

// GET /api/books/available
export const getAvailableBooks = async (req, res) =>
    sendList(res, await Book.find({ available: true }));

// GET /api/books/:id
export const getBookById = async (req, res) => {
    const book = await findBook(req, res);
    if (book) sendBook(res, 200, "Book retrieved successfully", book);
};

// POST /api/books
export const createBook = async (req, res) => {
    const errors = checkBody(req.body);
    if (errors.length > 0) return failValidation(res, errors);

    const book = await Book.create(req.body);
    sendBook(res, 201, "Book created successfully", book);
};

// PUT /api/books/:id (replace the whole book)
export const updateBook = async (req, res) => {
    const book = await findBook(req, res);
    if (!book) return;

    const errors = checkBody(req.body);
    if (errors.length > 0) return failValidation(res, errors);

    // Fields that are not sent are removed, so required fields must all be present
    book.overwrite({ available: true, ...req.body, _id: book._id });
    await book.save();
    sendBook(res, 200, "Book updated successfully", book);
};

// PATCH /api/books/:id (change only the given fields)
export const patchBook = async (req, res) => {
    const book = await findBook(req, res);
    if (!book) return;

    const errors = checkBody(req.body);
    if (errors.length > 0) return failValidation(res, errors);
    if (Object.keys(req.body).length === 0) {
        return failValidation(res, ["Provide at least one field to update"]);
    }

    book.set(req.body);
    await book.save();
    sendBook(res, 200, "Book updated successfully", book);
};

// DELETE /api/books/:id
export const deleteBook = async (req, res) => {
    const book = await findBook(req, res);
    if (!book) return;

    await book.deleteOne();
    sendBook(res, 200, "Book deleted successfully", book);
};
