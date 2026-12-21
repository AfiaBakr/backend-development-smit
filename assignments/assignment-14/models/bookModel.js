import mongoose from "mongoose";

const requiredText = (field) => ({
    type: String,
    required: [true, `${field} is required`],
    trim: true
});

const bookSchema = new mongoose.Schema(
    {
        title: requiredText("title"),
        author: requiredText("author"),
        category: requiredText("category"),
        publishedYear: {
            type: Number,
            required: [true, "publishedYear is required"],
            validate: {
                validator: (year) =>
                    Number.isInteger(year) && year >= 1 && year <= new Date().getFullYear(),
                message: "publishedYear must be a whole number, from 1 to the current year"
            }
        },
        available: {
            type: Boolean,
            default: true
        }
    },
    { versionKey: false }
);

const Book = mongoose.model("Book", bookSchema);

export default Book;
