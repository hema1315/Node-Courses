const express = require("express");

const cors = require("cors");

const fs = require("fs");

const path = require("path");

const dotenv = require("dotenv").config();

const status = require("./utils/statusText");

const app = express();

app.use("/uploads", express.static(path.join(__dirname, "/uploads")));

const mongoose = require("mongoose");

const url = process.env.MONGO_URL;

mongoose.connect(url).then(() => {
  console.log("connected");
});

const { body, validationResult } = require("express-validator");

let events = require("./controllers/courses_controllers");

app.use(cors());
app.use(express.json());

const port = process.env.PORT;

console.log(url);

let CoursesRouter = require("./Route/coursesRoute");
let UsersRouter = require("./Route/usersRoute");

app.use("/api/courses", CoursesRouter);
app.use("/api/users", UsersRouter);

// middleware for not found route

app.all("*", (req, res, next) => {
  res
    .status(404)
    .json({ status: status.ERROR, message: "this resource is not available" });
});

// global error handler

app.use((error, req, res, next) => {
  if (req.file) {
    fs.unlink(req.file.path, (err) => {
      if (err) console.log(err);
    });
  }
  res.status(error.statusCode || 500).json({
    status: error.statusText || status.ERROR,
    message: error.message,
    code: error.statusCode || 500,
    data: null,
  });
});

app.listen(port, () => {
  console.log(events.Course);
});



