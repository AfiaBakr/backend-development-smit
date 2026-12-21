import books from "../data/books.js";

// Keeps IDs unique, even after the last book is deleted
let nextId = Math.max(0, ...books.map((book) => book.id)) + 1;

export const getAllBooks = () => books;

export const getBookById = (id) => books.find((book) => book.id === id);

export const createBook = (bookData) => {
    const newBook = { id: nextId++, ...bookData };
    books.push(newBook);
    return newBook;
};

// PUT: replace the whole book, keeping its ID
export const updateBook = (id, bookData) => {
    const index = books.findIndex((book) => book.id === id);
    if (index === -1) return null;

    books[index] = { id, ...bookData };
    return books[index];
};

// PATCH: change only the given fields
export const patchBook = (id, updateData) => {
    const book = getBookById(id);
    if (!book) return null;

    return Object.assign(book, updateData);
};

export const deleteBook = (id) => {
    const index = books.findIndex((book) => book.id === id);
    if (index === -1) return null;

    return books.splice(index, 1)[0];
};

export const searchByTitle = (title) =>
    books.filter((book) => book.title.toLowerCase().includes(title.toLowerCase()));

export const getAvailableBooks = () => books.filter((book) => book.available);
