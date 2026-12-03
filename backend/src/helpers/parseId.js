const AppError = require("../errors/AppError");

const parseId = (value, label = "ID") => {
  const id = parseInt(value);
  if (isNaN(id)) throw new AppError(400, `${label} debe ser numérico`);
  return id;
};

module.exports = parseId;
