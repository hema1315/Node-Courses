const User = require("../modules/userModule");
const asyncWrapper = require("../middlewares/asyncWrapper");
const status = require("../utils/statusText");
const appError = require("../utils/appError");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const fs = require("fs");

const getUsers = asyncWrapper(async (req, res) => {
  const query = req.query;
  const limit = parseInt(query.limit) || 20;
  const page = parseInt(query.page) || 1;
  const skip = (page - 1) * limit;
  const users = await User.find({}, { __v: false, password: false })
    .limit(limit)
    .skip(skip);
  res.json({
    status: status.SUCCESS,
    data: {
      users,
    },
  });
});
const register = asyncWrapper(async (req, res, next) => {
  const { firstName, lastName, email, password, role } = req.body;

  const exiUser = await User.findOne({ email: email });

  if (exiUser) {
    const error = appError.createError(
      "email is already exists",
      400,
      status.FAIL
    );
    return next(error);
  }

  const hashPassword = await bcrypt.hash(password, 10);

  const newUser = new User({
    firstName,
    lastName,
    email,
    password: hashPassword,
    role,
  });

  //jwt token

  const token = await jwt.sign(
    { email: newUser.email, id: newUser._id, role: newUser.role },
    process.env.secret_key,
    { expiresIn: "1d" }
  );
  newUser.token = token;
  if (req.file) {
    newUser.avatar = req.file.filename;
  }

  await newUser.save();
  res.status(201).json({
    status: status.SUCCESS,
    data: {
      user: newUser,
      token,
    },
  });
});

const login = asyncWrapper(async (req, res, next) => {
  const { email, password } = req.body;

  if (!email || !password) {
    const error = appError.createError(
      "email and password are required",
      400,
      status.FAIL
    );
    return next(error);
  }
  const user = await User.findOne({ email: email });
  if (!user) {
    const error = appError.createError(
      "Invalid email or password",
      401,
      status.FAIL
    );
    return next(error);
  }
  const matchedPassword = await bcrypt.compare(password, user.password);
  if (matchedPassword) {
    const token = await jwt.sign(
      { email: user.email, id: user._id, role: user.role },
      process.env.secret_key,
      { expiresIn: "1d" }
    );
    console.log(user.role);
    return res.json({
      status: status.SUCCESS,
      data: {
        message: "logged in successfully",
        token,
      },
    });
  } else {
    const error = appError.createError(
      "Invalid email or password",
      400,
      status.FAIL
    );
    return next(error);
  }
});

module.exports = {
  getUsers,
  register,
  login,
};
