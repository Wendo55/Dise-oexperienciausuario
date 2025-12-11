const express = require("express");
const cors = require("cors");

const fetch = (...args) =>
    import('node-fetch').then(({ default: fetch }) => fetch(...args));

const app = express();
app.use(express.json());
app.use(cors());

const API_KEY = "AIzaSyAkNVTu1mTDhkhntqlljZxJsbV4CIqQsLM";

app.post("/api/gemini", async (req, res) => {
    try {
        const prompt = req.body.prompt;

        const response = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${API_KEY}`,
            {
                method: "POST",
                headers: { 
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    contents: [
                        {
                            role: "user",
                            parts: [
                                { text: prompt }
                            ]
                        }
                    ]
                })
            }
        );

        const data = await response.json();

        const text =
            data?.candidates?.[0]?.content?.parts?.[0]?.text ||
            JSON.stringify(data, null, 2);

        res.json({ respuesta: text });

    } catch (err) {
        console.error("ERROR BACKEND:", err);
        res.status(500).json({ error: err.message });
    }
});

app.listen(3000, () => {
    console.log("Servidor listo en http://localhost:3000");
});