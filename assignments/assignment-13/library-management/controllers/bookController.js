import * as Book from "../models/bookModel.js";

const textFields = ["title", "author", "category"];
const allFields = [...textFields, "publishedYear", "available"];

// Validate book data (isPartial = true for PATCH)
const validateBook = (data, isPartial = false) => {
    if (!data || typeof data !== "object" || Array.isArray(data)) {
        return ["Request body must be a JSON object"];
    }

    const errors = [];
    const keys = Object.keys(data);

    if (isPartial && keys.length === 0) {
        errors.push("Provide at least one field to update");
    }

    keys.forEach((field) => {
        if (!allFields.includes(field)) {
            errors.push(`Invalid field: ${field}`);
        }
    });

    if (!isPartial) {
        allFields.forEach((field) => {
            if (data[field] === undefined) {
                errors.push(`${field} is required`);
            }
        });
    }

    textFields.forEach((field) => {
        if (data[field] !== undefined &&
            (typeof data[field] !== "string" || data[field].trim() === "")) {
            errors.push(`${field} must be a non-empty string`);
        }
    });

    const currentYear = new Date().getFullYear();
    const year = data.publishedYear;

    if (year !== undefined &&
        (!Number.isInteger(year) || year < 1 || year > currentYear)) {
        errors.push(`publishedYear must be a whole number from 1 to ${currentYear}`);
    }

    if (data.available !== undefined && typeof data.available !== "boolean") {
        errors.push("available must be true or false");
    }

    return errors;
};

// Remove extra spaces from text values
const cleanData = (data) =>
    Object.fromEntries(
        Object.entries(data).map(([key, value]) =>
            [key, typeof value === "string" ? value.trim() : value])
    );

const validateId = (id) => {
    const bookId = Number(id);
    return Number.isInteger(bookId) && bookId > 0 ? bookId : null;
};

const fail = (res, status, message) =>
    res.status(status).json({ success: false, message });

const sendList = (res, books) =>
    res.status(200).json({ success: true, count: books.length, data: books });

// GET /api/books
export const getAllBooks = (req, res) => sendList(res, Book.getAllBooks());

// GET /api/books/search?title=Node
export const searchBooks = (req, res) => {
    const { title } = req.query;

    if (typeof title !== "string" || title.trim() === "") {
        return fail(res, 400, "Query parameter 'title' is required");
    }

    sendList(res, Book.searchByTitle(title.trim()));
};

// GET /api/books/available
export const getAvailableBooks = (req, res) =>
    sendList(res, Book.getAvailableBooks());

// GET /api/books/:id
export const getBookById = (req, res) => {
    const id = validateId(req.params.id);
    if (!id) return fail(res, 400, "Invalid book ID");

    const book = Book.getBookById(id);
    if (!book) return fail(res, 404, "Book not found");

    res.status(200).json({ success: true, data: book });
};

// POST /api/books
export const createBook = (req, res) => {
    const errors = validateBook(req.body);
    if (errors.length > 0) {
        return res.status(400).json({ success: false, errors });
    }

    res.status(201).json({
        success: true,
        message: "Book created successfully",
        data: Book.createBook(cleanData(req.body))
    });
};

// Shared logic for PUT and PATCH
const saveBook = (req, res, isPartial) => {
    const id = validateId(req.params.id);
    if (!id) return fail(res, 400, "Invalid book ID");
    if (!Book.getBookById(id)) return fail(res, 404, "Book not found");

    const errors = validateBook(req.body, isPartial);
    if (errors.length > 0) {
        return res.status(400).json({ success: false, errors });
    }

    const save = isPartial ? Book.patchBook : Book.updateBook;

    res.status(200).json({
        success: true,
        message: "Book updated successfully",
        data: save(id, cleanData(req.body))
    });
};

// PUT /api/books/:id
export const updateBook = (req, res) => saveBook(req, res, false);

// PATCH /api/books/:id
export const patchBook = (req, res) => saveBook(req, res, true);

// DELETE /api/books/:id
export const deleteBook = (req, res) => {
    const id = validateId(req.params.id);
    if (!id) return fail(res, 400, "Invalid book ID");

    const book = Book.deleteBook(id);
    if (!book) return fail(res, 404, "Book not found");

    res.status(200).json({
        success: true,
        message: "Book deleted successfully",
        data: book
    });
};
