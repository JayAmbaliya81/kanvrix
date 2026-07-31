
const errorHandler = (err, req, res, next) => {


    res.status(err.statusCode || 500).json({
        success: false,
        message:
            process.env.NODE_ENV === "production"
                ? "Internal Server Error"
                : err.message || "Something went wrong",
        errors: err.errors || [],
        data: err.data || null

    });
};

export { errorHandler }

