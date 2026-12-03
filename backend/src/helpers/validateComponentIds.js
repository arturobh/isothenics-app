const validateIds = require("./validateIds");

const validateComponentIds = async (blocks, catalogRepository) => {
  const components = blocks.flatMap((b) =>
    b.exercises.flatMap((e) => e.components),
  );
  const movementIds = [...new Set(components.map((c) => c.movement_id))];
  const elementProgressionIds = [
    ...new Set(components.map((c) => c.element_progression_id)),
  ];

  const movements = await catalogRepository.findMovementsByIds(movementIds);
  validateIds("movement_id", movements, movementIds);

  const elementProgressions =
    await catalogRepository.findElementProgressionsByIds(elementProgressionIds);
  validateIds(
    "element_progression_id",
    elementProgressions,
    elementProgressionIds,
  );
};

module.exports = validateComponentIds;
