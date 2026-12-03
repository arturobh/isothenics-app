const { prisma } = require("../../config/db");

//workout
const createWorkout = async ({ routineId, userId, routineSnapshot }) => {
  return prisma.$transaction(async (tx) => {
    const workout = await tx.workout.create({
      data: {
        routine_id: routineId,
        user_id: userId,
        status: "in_progress",
        date: new Date(),
        routine_snapshot: routineSnapshot, // JSON serializado
      },
    });

    // trae los blockExercises para crear los WorkoutBlockExercise
    const blockExercises = await tx.block_exercise.findMany({
      where: {
        block: { routine_id: routineId },
      },
    });

    await tx.workout_block_exercise.createMany({
      data: blockExercises.map((be, index) => ({
        workout_id: workout.id,
        block_exercise_id: be.id,
        order: be.order,
        status: "pending",
      })),
    });

    return tx.workout.findUnique({
      where: { id: workout.id },
      include: { workout_block_exercise: true },
    });
  });
};

const findWorkoutById = async (workoutId) => {
  return prisma.workout.findUnique({
    where: { id: workoutId },
  });
};

const findWorkoutByIdDetail = async (workoutId) => {
  return prisma.workout.findUnique({
    where: { id: workoutId },
    include: {
      workout_block_exercise: {
        include: {
          workout_set: {
            include: {
              workout_set_component: true,
            },
          },
        },
      },
    },
  });
};

const findWorkoutsByUserId = async (userId) => {
  return prisma.workout.findMany({
    where: { user_id: userId },
    orderBy: { date: "desc" },
    select: {
      id: true,
      date: true,
      status: true,
      rpe: true,
      routine_snapshot: true, // solo para extraer el nombre en el service
    },
  });
};

const completeWorkout = async (workoutId, rpe) => {
  return prisma.workout.update({
    where: {
      id: workoutId,
    },
    data: {
      rpe: rpe,
      status: "completed",
    },
  });
};

//blocks
const findWorkoutBlockExerciseById = async (workoutBlockExerciseId) => {
  /*return prisma.workout_block_exercise.findUnique({
    where: { id: workoutBlockExerciseId },
    include: {
      block_exercise: {
        include: {
          block_exercise_component: {
            include: {
              movement: true,
              element_progression: {
                include: {
                  element: {
                    select: { name: true },
                  },
                  progression: {
                    select: { name: true },
                  },
                },
              },
            },
          },
        },
      },
    },
  });
*/
  return prisma.workout_block_exercise.findUnique({
    where: { id: workoutBlockExerciseId },
  });
};

const updateWorkoutBlockExercise = async (wbeId, data) => {
  return prisma.workout_block_exercise.update({
    where: { id: wbeId },
    data,
  });
};

//sets
const createSet = async ({
  workoutBlockExerciseId,
  setNumber,
  rpe,
  rir,
  components,
}) => {
  return prisma.$transaction(async (tx) => {
    const set = await tx.workout_set.create({
      data: {
        workout_block_exercise_id: workoutBlockExerciseId,
        set_number: setNumber,
        rpe: rpe ?? null,
        rir: rir ?? null,
        completed_at: new Date(),
      },
    });

    await tx.workout_set_component.createMany({
      data: components.map((comp) => ({
        workout_set_id: set.id,
        block_exercise_component_id: comp.blockExerciseComponentId,
        reps: comp.reps ?? null,
        hold_seconds: comp.holdSeconds ?? null,
      })),
    });

    return tx.workout_set.findUnique({
      where: { id: set.id },
      include: { workout_set_component: true },
    });
  });
};

const findSetById = async (setId) => {
  return prisma.workout_set.findUnique({
    where: { id: setId },
    include: {
      workout_block_exercise: {
        select: { workout: true, block_exercise_id: true },
      },
    },
  });
};

const findSetsByWorkoutId = async (workoutId) => {
  return prisma.workout_set.findMany({
    where: {
      workout_block_exercise: {
        workout_id: workoutId,
      },
    },
    orderBy: { set_number: "asc" },
  });
};

const findSetByNumberAndWBE = async (setNumber, workoutBlockExerciseId) => {
  return prisma.workout_set.findFirst({
    where: {
      set_number: setNumber,
      workout_block_exercise_id: workoutBlockExerciseId,
    },
  });
};

const editSet = async (setId, data) => {
  return prisma.$transaction(async (tx) => {
    //eliminar components existentes
    await tx.workout_set_component.deleteMany({
      where: { workout_set_id: setId },
    });

    //actualizar set y recrear components
    return tx.workout_set.update({
      where: { id: setId },
      data: {
        rpe: data.rpe,
        rir: data.rir,
        notes: data.notes,
        workout_set_component: {
          create: data.components.map((comp) => ({
            block_exercise_component_id: comp.blockExerciseComponentId,
            reps: comp.reps ?? null,
            hold_seconds: comp.holdSeconds ?? null,
          })),
        },
      },
      include: {
        workout_set_component: { orderBy: { id: "asc" } },
      },
    });
  });
};

//component
const findBlockExerciseComponentById = async (blockExerciseComponentId) => {
  return prisma.block_exercise_component.findUnique({
    where: { id: blockExerciseComponentId },
  });
};

module.exports = {
  findWorkoutById,
  findSetById,
  findSetByNumberAndWBE,
  findSetsByWorkoutId,
  findWorkoutBlockExerciseById,
  updateWorkoutBlockExercise,
  findWorkoutsByUserId,
  findBlockExerciseComponentById,
  findWorkoutByIdDetail,
  createWorkout,
  completeWorkout,
  createSet,
  editSet,
};
