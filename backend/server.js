const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");

const apiRoutes = require("./src/routes/index.routes");

const {
  securityHeaders,
  globalRateLimiter
} = require("./src/middlewares/security.middleware");

const {
  notFoundHandler,
  globalErrorHandler
} = require("./src/middlewares/error.middleware");

dotenv.config();

const app = express();

const PORT = process.env.PORT || 5000;

const allowedOrigins = [
  "http://localhost:5173",
  "http://127.0.0.1:5173"
];

app.use(securityHeaders);

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"]
  })
);

app.use(globalRateLimiter);

app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));

app.use("/api", apiRoutes);

app.get("/", (req, res) => {
  res.json({
    message: "Bienvenue sur l'API ISE",
    status: "OK",
    app: "Institut des Soirées Étudiantes"
  });
});

app.use(notFoundHandler);
app.use(globalErrorHandler);

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Backend ISE lancé sur le port ${PORT}`);
});