const AppError = require("../errors/AppError");

function findDuplicateOrders(items, context) {
  const seen = new Set();
  for (const item of items) {
    if (seen.has(item.order)) {
      throw new AppError(
        400,
        `Orden duplicado (${item.order}) encontrado en ${context}`,
      );
    }
    seen.add(item.order);
  }
}

function validateRoutineOrders(routine) {
  findDuplicateOrders(routine.blocks, "los bloques");

  routine.blocks.forEach((block) => {
    findDuplicateOrders(
      block.exercises,
      `los exercises del bloque "${block.name}"`,
    );
  });
}

module.exports = { validateRoutineOrders };
