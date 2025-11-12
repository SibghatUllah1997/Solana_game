require("dotenv").config();
const cors = require("cors");
const express = require("express");
const package = require("./package.json");
const app = express();
const commonRoutes = require('./src/routes/index.route')

app.use(cors());
app.use(express.json());
app.use("/public", express.static("public"));

app.get("/", (_, res) =>
  res.json({ name: package.name, version: package.version })
);

app.use("/api", commonRoutes);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
