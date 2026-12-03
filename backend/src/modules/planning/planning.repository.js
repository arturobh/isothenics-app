const { prisma } = require("../../config/db");

// C
const createRoutineByNestedWrite = async (data) => {
  return prisma.routine.create({
    data: {
      name: data.name,
      objective: data.objective,
      user_id: data.user_id,
      block: {
        create: data.blocks.map((block) => ({
          name: block.name,
          order: block.order,
          block_exercise: {
            create: block.exercises.map((exercise) => ({
              min_sets: exercise.min_sets,
              max_sets: exercise.max_sets,
              rest_seconds: exercise.rest_seconds,
              order: exercise.order,
              internal_reps: exercise.internal_reps ?? null,
              rpe_target: exercise.rpe_target ?? null,
              notes: exercise.notes ?? null,
              block_exercise_component: {
                create: exercise.components.map((component) => ({
                  element_progression_id: component.element_progression_id,
                  movement_id: component.movement_id,
                  reps_min: component.reps_min ?? null,
                  reps_max: component.reps_max ?? null,
                  hold_seconds_min: component.hold_seconds_min ?? null,
                  hold_seconds_max: component.hold_seconds_max ?? null,
                  order: component.order,
                })),
              },
            })),
          },
        })),
      },
    },
    include: {
      block: {
        orderBy: { order: "asc" },
        include: {
          block_exercise: {
            orderBy: { order: "asc" },
            include: {
              block_exercise_component: {
                orderBy: { order: "asc" },
              },
            },
          },
        },
      },
    },
  });
};
// U
const editRoutine = async (routineId, data) => {
  return prisma.$transaction(async (tx) => {
    // borrar bloques existentes
    await tx.block.deleteMany({ where: { routine_id: routineId } });

    // actualizar routine y recrear bloques
    return tx.routine.update({
      where: { id: routineId },
      data: {
        objective: data.objective,
        block: {
          create: data.blocks.map((block) => ({
            name: block.name,
            order: block.order,
            block_exercise: {
              create: block.exercises.map((exercise) => ({
                min_sets: exercise.min_sets,
                max_sets: exercise.max_sets ?? null,
                rest_seconds: exercise.rest_seconds,
                order: exercise.order,
                internal_reps: exercise.internal_reps ?? null,
                rpe_target: exercise.rpe_target ?? null,
                notes: exercise.notes ?? null,
                block_exercise_component: {
                  create: exercise.components.map((component) => ({
                    element_progression_id: component.element_progression_id,
                    movement_id: component.movement_id,
                    reps_min: component.reps_min ?? null,
                    reps_max: component.reps_max ?? null,
                    hold_seconds_min: component.hold_seconds_min ?? null,
                    hold_seconds_max: component.hold_seconds_max ?? null,
                    order: component.order,
                  })),
                },
              })),
            },
          })),
        },
      },
      include: {
        block: {
          orderBy: { order: "asc" },
          include: {
            block_exercise: {
              orderBy: { order: "asc" },
              include: {
                block_exercise_component: {
                  orderBy: { order: "asc" },
                },
              },
            },
          },
        },
      },
    });
  });
};

// R
const findRoutineById = async (routineId) => {
  return prisma.routine.findUnique({
    where: { id: routineId, deleted_at: null },
  });
};
const findRoutineForDisplay = async (id) => {
  return prisma.routine.findUnique({
    where: { id: id, deleted_at: null },
    include: {
      block: {
        orderBy: { order: "asc" },
        include: {
          block_exercise: {
            orderBy: { order: "asc" },
            include: {
              block_exercise_component: {
                orderBy: { order: "asc" },
                include: {
                  movement: {
                    select: { id: true, name: true, type: true },
                  },
                  element_progression: {
                    select: {
                      id: true,
                      level: true,
                      element: { select: { name: true } },
                      progression: { select: { name: true } },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
  });
};
const findRoutinesByUserId = async (userId) => {
  return await prisma.routine.findMany({
    where: { user_id: userId, deleted_at: null },
    include: {
      block: {
        orderBy: { order: "asc" },
        include: {
          block_exercise: {
            orderBy: { order: "asc" },
            include: {
              block_exercise_component: {
                include: { movement: true },
              },
            },
          },
        },
      },
    },
  });
};
const findRoutinesByUserIdAndName = async (userId, name) => {
  return await prisma.routine.findFirst({
    where: {
      name,
      user_id: userId,
      deleted_at: null,
    },
  });
};
const findBlockExerciseById = async (blockExerciseId) => {
  return prisma.block_exercise.findUnique({
    where: {
      id: blockExerciseId,
    },
  });
};
const findBlockById = async (blockId) => {
  return prisma.block.findUnique({
    where: { id: blockId },
  });
};
// D
const softDeleteRoutine = async (routineId) => {
  return prisma.routine.update({
    where: { id: routineId },
    data: {
      deleted_at: new Date(),
    },
  });
};
const hardDeleteRoutine = async (routineId) => {
  return prisma.routine.delete({ where: { id: routineId } });
};

module.exports = {
  createRoutineByNestedWrite,
  editRoutine,
  findRoutineById,
  findRoutineForDisplay,
  findRoutinesByUserId,
  findRoutinesByUserIdAndName,
  findBlockExerciseById,
  findBlockById,
  softDeleteRoutine,
  hardDeleteRoutine,
};
