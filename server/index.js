
import "dotenv/config";
import connectDB from "./config/db.js";
import { app } from "./app.js";

if (!process.env.VERCEL) {
    connectDB()
        .then(() => {
            const port = process.env.PORT || 8000;

            app.listen(port, () => {
                console.log(`Server is running at port ${port}`);
            });
        })
        .catch((err) => {
            console.error("MongoDB connection failed:", err);
        });
}

export default app;
