const errorHandler = (err, req, res, next) => {
    console.error("Error:", err.message);

    // Errors thrown by the Mongoose schema
    if (err.name === "ValidationError") {
        return res.status(400).json({
            success: false,
            message: "Validation failed",
            errors: Object.values(err.errors).map((error) => error.message)
        });
    }

    const statusCode = err.status || err.statusCode || 500;

    res.status(statusCode).json({
        success: false,
        message: statusCode === 500 ? "Internal Server Error" : err.message
    });
};

export default errorHandler;
