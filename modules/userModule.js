const mongoose = require("mongoose");
const validator = require("validator");
const role = require("../utils/userRole");

const userSchema = new mongoose.Schema({
  firstName: {
    type: String,
    required: true,
  },
  lastName: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
    validate: [validator.isEmail, "filed must be a valid email address"],
  },
  password: {
    type: String,
    required: true,
  },
  token: {
    type: String,
  },
  role: {
    type: String,
    enum: [role.USER, role.ADMIN, role.MANGER],
    default: role.USER,
  },
  avatar: {
    type: String,
    default: "/uploads/profile.png",
  },
});

module.exports = mongoose.model("User", userSchema);
