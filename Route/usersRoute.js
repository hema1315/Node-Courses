const express = require("express");

const app = express();

const multer = require("multer");

const diskStorage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "uploads");
  },
  filename: function (req, file, cb) {
    const ext = file.mimetype.split("/")[1];
    const filename = `user-${Date.now()}.${ext}`;
    cb(null, filename);
  },
});
const fileFilter = (req, file, cb) => {
  const image = file.mimetype.split("/")[0];
  if (image == "image") {
    return cb(null, true);
  } else {
    return cb(appError.createError("image must be an image", 400), false);
  }
};
const upload = multer({ storage: diskStorage, fileFilter: fileFilter });

const router = express.Router();

const { body, validationResult } = require("express-validator");
const usersEvent = require("../controllers/users_controllers");
const verify = require("../middlewares/verifyToken");
const appError = require("../utils/appError");

router.route("/").get(verify, usersEvent.getUsers);
router.route("/register").post(upload.single("avatar"), usersEvent.register);
router.route("/login").post(usersEvent.login);

module.exports = router;
