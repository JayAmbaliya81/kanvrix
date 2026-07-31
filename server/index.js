import "dotenv/config"
import connectDB from "./config/db.js";
import { app } from "./app.js";

connectDB()
  .then(() => {

    app.on("error", (err) => {
      console.log("ERROR: ", err);
      throw err
    })

    let port = process.env.PORT || 8000
    const server = app.listen(port, () => {
      console.log(`Server is running at port ${port}`);
    })

    process.on("unhandledRejection", (err) => {
      console.error('ERROR :: index.js :: unhandledRejection :: ', err)
      server.close(() => process.exit(1));
    });

    process.on("uncaughtException", (err) => {
      console.error('ERROR :: index.js :: uncaughtException :: ', err)
      process.exit(1);
    });
    
  })
  .catch((err) => {
    console.log('mongoDB connection failed!! :: ', err);
  })

