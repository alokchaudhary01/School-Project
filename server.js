import dotenv from "dotenv";

dotenv.config();


import app from "./src/app.js";
import pool from "./src/config/db.js";



const PORT = process.env.PORT || 3000;

//DB connection
const startServer = async () => {
  try {
    const connection = await pool.getConnection();
    console.log("DB Connected successfully");
    connection.release(); 

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });

  } catch (err) {
    console.error("DB Connection Failed:", err);
    process.exit(1);
  }
};

startServer();