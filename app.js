require("dotenv").config();
var createError = require("http-errors");
var express = require("express");
var path = require("path");
var cookieParser = require("cookie-parser");
var logger = require("morgan");

var indexRouter = require("./routes/index");
var contactRouter = require("./routes/contact");
var { getTechIcon } = require("./public/javascripts/tech-icons");

var app = express();

// Configuración del motor de vistas optimizada para Vercel Serverless
app.set("views", path.join(process.cwd(), "views"));
app.set("view engine", "ejs");

app.use(logger("dev"));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(process.cwd(), "public")));

// Helper global para iconos de tecnologías
app.use(function (req, res, next) {
  res.locals.getTechIcon = getTechIcon;
  next();
});

app.use("/", indexRouter);
app.use("/api/contact", contactRouter);

// Manejo de errores 404
app.use(function (req, res, next) {
  next(createError(404));
});

// Handler de errores
app.use(function (err, req, res, next) {
  res.locals.message = err.message;
  res.locals.error = req.app.get("env") === "development" ? err : {};

  res.status(err.status || 500);
  res.render("error");
});

module.exports = app;
