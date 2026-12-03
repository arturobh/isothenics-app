const AppError = require("../errors/AppError");

const validateBlockOrder = async (blocks) => {
  const orders = blocks.map((b) => b.order);
  const uniqueOrders = new Set(orders);
  if (orders.length !== uniqueOrders.size)
    throw new AppError(
      400,
      `El campo 'order' no puede estar repetido en los bloques`,
    );
  blocks.forEach((block) => {
    const exerciseOrders = block.exercises.map((e) => e.order);
    const uniqueExerciseOrders = new Set(exerciseOrders);
    if (exerciseOrders.length !== uniqueExerciseOrders.size)
      throw new AppError(
        400,
        `Campo 'order' repetido en los exercise. Bloque: '${block.name}'`,
      );
    block.exercises.forEach((exercise) => {
      const componentOrders = exercise.components.map((c) => c.order);
      const uniqueComponentOrders = new Set(componentOrders);
      if (componentOrders.length !== uniqueComponentOrders.size)
        throw new AppError(
          400,
          `Campo 'order' repetido en los components. Exercise: ${exercise.order}, '${block.name}' `,
        );
    });
  });
};

module.exports = validateBlockOrder;
