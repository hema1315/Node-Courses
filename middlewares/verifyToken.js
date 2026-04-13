const jwt = require("jsonwebtoken");
const appError = require("../utils/appError");
const statusText = require("../utils/appError");
const verify =  (req, res, next) => {
  const authHeader =
    req.headers["authorization"] || req.headers["Authorization"];

  if (!authHeader) {
    const error = appError.createError(
      "token is required",
      401,
      statusText.ERROR
    );
    return next(error);
  }
  const token = authHeader.split(" ")[1];
  try {
    const currentUser = jwt.verify(token, process.env.secret_key);
    req.currentUser = currentUser;
    
    next();
  } catch (err) {
    const error = appError.createError(err, 401, statusText.ERROR);
    return next(error);
  }
};
module.exports = verify;
