import express from "express";
import * as bookController from "../controllers/bookController.js";

const router = express.Router();

// Specific routes must come before /:id
router.get("/search", bookController.searchBooks);
router.get("/available", bookController.getAvailableBooks);

router.get("/", bookController.getAllBooks);
router.post("/", bookController.createBook);

router.get("/:id", bookController.getBookById);
router.put("/:id", bookController.updateBook);
router.patch("/:id", bookController.patchBook);
router.delete("/:id", bookController.deleteBook);

export default router;
