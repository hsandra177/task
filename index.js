// app.js
const express = require("express");
const path = require("path");
const fs = require("fs");
const app = express();

// Middleware vormiandmete jaoks
app.use(express.urlencoded({ extended: false }));
app.use(express.json());

// EJS vaatemootor
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// STAATILISED FAILID
app.use('/public', express.static(path.join(__dirname, "public")));

// TEST
app.get("/test", (req, res) => res.send("Test töötab!"));

// Avaleht
app.get("/", (req, res) => res.render("index"));

// Hobid
app.get("/hobid", (req, res) => res.render("hobid"));

// Külastuse registreerimine
app.get("/regvisit", (req, res) => res.render("regvisit"));

// POST vormi andmete salvestamiseks
app.post("/regvisit", (req, res) => {
    const { firstNameInput: firstName, lastNameInput: lastName } = req.body;
    if (!firstName || !lastName) return res.status(400).send("Palun täida kõik väljad!");

    const now = new Date();
    const dateString = now.toLocaleDateString("et-EE", { day: "numeric", month: "long", year: "numeric" });
    const timeString = now.toLocaleTimeString("et-EE", { hour: "2-digit", minute: "2-digit" });

    const logLine = `${firstName} ${lastName}, ${dateString} kell ${timeString}\n`;

    const logDir = path.join(__dirname, "public", "txt");
    fs.mkdirSync(logDir, { recursive: true });

    const filePath = path.join(logDir, "visitlog.txt");

    fs.appendFile(filePath, logLine, (err) => {
        if (err) return res.status(500).send("Viga faili salvestamisel");
        res.render("visitregistered", { firstName, lastName });
    });
});

// Külastuse logi
app.get("/visitlog", (req, res) => {
    const filePath = path.join(__dirname, "public", "txt", "visitlog.txt");

    fs.readFile(filePath, "utf8", (err, data) => {
        if (err) return res.render("visitlog", { visits: [] });

        const visits = data.split("\n").filter(line => line.trim() !== "");
        res.render("visitlog", { visits });
    });
});

// SERVER
const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`Server kuulab http://localhost:${PORT}`));
