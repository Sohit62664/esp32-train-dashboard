
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());

const API_KEY = process.env.RAILRADAR_API_KEY;
const PORT = process.env.PORT || 5000;

// Bhopal Junction train timetable
app.get("/api/trains/bhopal", async (req, res) => {
    try {
        if (!API_KEY) {
            return res.status(500).json({
                success: false,
                error: "RailRadar API key is missing"
            });
        }

        const response = await fetch(
            "https://api.railradar.in/v1/stations/BPL/trains",
            {
                headers: {
                    Authorization: `Bearer ${API_KEY}`
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            return res.status(response.status).json(data);
        }

        res.json(data);

    } catch (error) {
        console.error("Train API error:", error.message);

        res.status(500).json({
            success: false,
            error: "Unable to fetch train information"
        });
    }
});

app.listen(PORT, () => {
    console.log(`Backend running on port ${PORT}`);
});
