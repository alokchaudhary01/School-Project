import pool from "../config/db.js";
import getDistance from "../utils/distance.js";


// Add School Controller

export const addSchool = async (req, res) => {
  try {
    const { name, address, latitude, longitude } = req.body;

    if (!name || !address || latitude == null || longitude == null) {
      return res.status(400).json({ message: "All fields required" });
    }

    const lat = Number(latitude);
    const lon = Number(longitude);

    if (isNaN(lat) || isNaN(lon)) {
      return res.status(400).json({ message: "Invalid coordinates" });
    }

    // 🔍 check duplicate
    const [existing] = await pool.query(
      "SELECT * FROM schools WHERE name=? AND address=? AND latitude=? AND longitude=?",
      [name, address, lat, lon]
    );

    if (existing.length > 0) {
      return res.status(400).json({ message: "School already exists" });
    }

    // ➕ insert
    const sql = `
      INSERT INTO schools (name, address, latitude, longitude)
      VALUES (?, ?, ?, ?)
    `;

    await pool.query(sql, [name, address, lat, lon]);

    res.json({ message: "School added successfully" });

  } catch (err) {
    console.error(err);

    // 🔥 DB unique constraint error handle
    if (err.code === "ER_DUP_ENTRY") {
      return res.status(400).json({ message: "Duplicate school not allowed" });
    }

    res.status(500).json({ message: "Internal Server Error" });
  }
};


//List Schools Controller

export const listSchools = async (req, res) => {
  try {
    const { latitude, longitude } = req.query;

    if (latitude == null || longitude == null) {
      return res.status(400).json({ message: "Location required" });
    }

    const userLat = Number(latitude);
    const userLon = Number(longitude);

    if (isNaN(userLat) || isNaN(userLon)) {
      return res.status(400).json({ message: "Invalid coordinates" });
    }

    const [rows] = await pool.query("SELECT * FROM schools");

    const sorted = rows
      .map((school) => {
        const distance = getDistance(
          userLat,
          userLon,
          school.latitude,
          school.longitude
        );
        return { ...school, distance };
      })
      .sort((a, b) => a.distance - b.distance);

    res.json(sorted);

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Internal Server Error" });
  }
};