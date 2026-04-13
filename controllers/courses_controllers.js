const { body, validationResult } = require("express-validator");
const asyncWrapper = require("../middlewares/asyncWrapper");

const Course = require("../modules/courseModule");
const appError = require("../utils/appError");

const status = require("../utils/statusText");

const getCourses = asyncWrapper(async (req, res) => {
  const query = req.query;
  const limit = parseInt(query.limit) || 20;
  const page = parseInt(query.page) || 1;
  const skip = (page - 1) * limit;
  const Courses = await Course.find({}, { __v: false }).limit(limit).skip(skip);
  res.json({
    status: status.SUCCESS,
    data: {
      Courses,
    },
  });
});
const getCourse = asyncWrapper(async (req, res, next) => {
  const course = await Course.findById(req.params.id);
  if (!course) {
    const error = appError.createError("Course Not found", 404, status.FAIL);
    return next(error);
  }
  res.json({
    status: status.SUCCESS,
    data: {
      course,
    },
  });
});
const addCourse = asyncWrapper(async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const error = appError.createError(errors.array(), 404, status.FAIL);
    return next(error);
  }
  const newCourse = new Course(req.body);
  await newCourse.save();
  res.status(201).json({ status: status.SUCCESS, data: { course: newCourse } });
});
const addCourseBody = [
  body("title")
    .notEmpty()
    .withMessage("title is required")
    .isLength({ min: 2 })
    .withMessage("title is at least 2 digits"),
  body("price")
    .notEmpty()
    .withMessage("price is required")
    .isNumeric()
    .withMessage("price must be a number"),
];
const updateCourse = asyncWrapper(async (req, res) => {
  let updateCourse = await Course.updateOne(
    { _id: req.params.id },
    {
      $set: { ...req.body },
    }
  );
  return res.json({
    status: status.SUCCESS,
    data: {
      course: updateCourse,
    },
  });
  // try {
  // } catch (err) {
  //   return res.status(404).json({
  //     status: status.ERROR,
  //     message: err.message,
  //   });
  // }
});
const delCourse = asyncWrapper(async (req, res, next) => {
  const deleteCourse = await Course.deleteOne({ _id: req.params.id });
  if (deleteCourse.deletedCount === 0) {
    const error = appError.createError("No Courses Found", 404, status.FAIL);
    return next(error);
  }
  res.json({ status: status.SUCCESS, data: null });
});

module.exports = {
  getCourses,
  getCourse,
  addCourse,
  delCourse,
  updateCourse,
  addCourseBody,
  Course,
};
