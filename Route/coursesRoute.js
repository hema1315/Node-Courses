const express = require("express");

const app = express();

const router = express.Router();

const { body, validationResult } = require("express-validator");

let events = require("../controllers/courses_controllers");
const allowedTo = require("../middlewares/allowedTo");
const verify = require("../middlewares/verifyToken");
const role = require("../utils/userRole");

router
  .route("/")
  .get(events.getCourses)
  .post(
    verify,
    allowedTo(role.ADMIN, role.MANGER),
    events.addCourseBody,
    events.addCourse
  );
router
  .route("/:id")
  .get(events.getCourse)
  .patch(events.updateCourse)
  .delete(verify, allowedTo(role.ADMIN, role.MANGER), events.delCourse);

module.exports = router;
