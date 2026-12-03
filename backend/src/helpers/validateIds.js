const AppError = require("../errors/AppError");

const validateIds = (label, elements, ids) => {
  const foundIds = elements.map((x) => x.id);
  const invalidIds = ids.filter((id) => !foundIds.includes(id));
  if (invalidIds.length > 0)
    throw new AppError(422, `${label} inválidos: ${invalidIds.join(", ")}`);
};

module.exports = validateIds;
