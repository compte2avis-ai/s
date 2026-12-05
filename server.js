
const express = require("express");
const twilio = require("twilio");
const path = require("path");
require("dotenv").config();

const app = express();

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

app.post("/api/send", async (req, res) => {
    try {
        const { phone, message, consent } = req.body;

        if (consent !== true) {
            return res.status(400).json({
                error: "Le consentement est obligatoire."
            });
        }

        if (!/^\+33[1-9]\d{8}$/.test(phone || "")) {
            return res.status(400).json({
                error: "Numéro français invalide."
            });
        }

        if (!message || message.trim().length > 500) {
            return res.status(400).json({
                error: "Message invalide (500 caractères maximum)."
            });
        }

        const client = twilio(
            process.env.TWILIO_ACCOUNT_SID,
            process.env.TWILIO_AUTH_TOKEN
        );

        const result = await client.messages.create({
            body: message.trim(),
            from: process.env.TWILIO_PHONE_NUMBER,
            to: phone
        });

        res.json({
            success: true,
            status: result.status
        });

    } catch (error) {
        console.error("Erreur SMS :", error.message);

        res.status(500).json({
            error: "Impossible d'envoyer le SMS. Vérifie la configuration."
        });
    }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Site disponible sur http://localhost:${PORT}`);
});
