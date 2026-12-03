const AppError = require("../../errors/AppError");
const workoutRepository = require("./workout.repository");
const planningService = require("../planning/planning.service");
const { formatWorkout } = require("../../helpers/formatters");

//private functions
const buildSnapshot = (routine) => ({
  name: routine.name,
  blocks: routine.block.map((block) => ({
    name: block.name,
    order: block.order,
    exercises: block.block_exercise.map((ex) => ({
      blockExerciseId: ex.id,
      order: ex.order,
      minSets: ex.min_sets,
      maxSets: ex.max_sets,
      restSeconds: ex.rest_seconds,
      internalReps: ex.internal_reps ?? null,
      rpeTarget: ex.rpe_target ?? null,
      notes: ex.notes ?? null,
      components: ex.block_exercise_component.map((comp) => ({
        label: `${comp.movement.name} en ${comp.element_progression.progression.name} de ${comp.element_progression.element.name}`,
        labelShort: `${comp.movement.name} en ${comp.element_progression.progression.name}`,
        blockExerciseComponentId: comp.id,
        order: comp.order,
        repsMin: comp.reps_min ?? null,
        repsMax: comp.reps_max ?? null,
        holdSecondsMin: comp.hold_seconds_min ?? null,
        holdSecondsMax: comp.hold_seconds_max ?? null,
        movement: {
          name: comp.movement.name,
          type: comp.movement.type,
        },
        elementProgression: {
          level: comp.element_progression.level,
          element: comp.element_progression.element.name,
          progression: comp.element_progression.progression.name,
        },
      })),
    })),
  })),
});

const calculateRPE = (sets) => {
  sets = sets.filter((set) => set.rpe !== null);
  const avgRPE =
    sets.length > 0
      ? sets.reduce((total, set) => total + parseFloat(set.rpe), 0) /
        sets.length
      : null;
  return avgRPE;
};

const checkSetComponents = async (snapshot, block_exercise_id, components) => {
  const snapshotExercise = snapshot.blocks
    .flatMap((b) => b.exercises)
    .find((ex) => ex.blockExerciseId === block_exercise_id);

  if (!snapshotExercise)
    throw new AppError(404, "Ejercicio no encontrado en snapshot");

  const validComponentIds = snapshotExercise.components.map(
    (c) => c.blockExerciseComponentId,
  );

  const invalidComponents = components.filter(
    (c) => !validComponentIds.includes(c.blockExerciseComponentId),
  );

  if (invalidComponents.length > 0)
    throw new AppError(
      400,
      `Componentes inválidos: ${invalidComponents.map((c) => c.blockExerciseComponentId).join(", ")}`,
    );
};

const getWorkoutHistory = async (userId) => {
  const workouts = await workoutRepository.findWorkoutsByUserId(userId);
  return workouts.map(({ routine_snapshot, ...workout }) => ({
    name: routine_snapshot.name,
    ...workout,
  }));
};

const startWorkout = async (routineId, userId) => {
  // llama directo al planning repository — sin pasar por HTTP
  const routine = await planningService.getRoutineForDisplay(routineId, userId);
  if (routine.user_id !== userId) throw new AppError(403, "Acceso denegado");
  // construye el snapshot — congela el estado actual de la rutina
  const routineSnapshot = buildSnapshot(routine);

  return workoutRepository.createWorkout({
    routineId,
    userId,
    routineSnapshot,
  });
};
const getWorkoutDetail = async (workoutId, userId) => {
  const workout = await workoutRepository.findWorkoutByIdDetail(workoutId);
  if (!workout) throw new AppError(404, "Workout no encontrado");
  if (workout.user_id !== userId) throw new AppError(403, "Acceso denegado");

  return workout;
};

const registerSet = async (workoutId, payload, userId) => {
  const { workoutBlockExerciseId, setNumber, rpe, rir, components } = payload;

  // verifica que el workout existe y está activo
  const workout = await workoutRepository.findWorkoutById(workoutId);
  if (!workout) throw new AppError(404, "Workout no encontrado");
  if (workout.user_id !== userId) throw new AppError(403, "Acceso denegado");

  if (workout.status !== "in_progress")
    throw new AppError(409, `Workout no está en estado "in_progress"`);

  // verifica que el workoutBlockExercise pertenece a este workout
  const wbe = await workoutRepository.findWorkoutBlockExerciseById(
    workoutBlockExerciseId,
  );
  if (!wbe) throw new AppError(404, "WorkoutBlockExercise no encontrado");
  if (wbe.workout_id !== workoutId) console.log("wbe.workout_id", wbe);
  console.log("workoutId", workoutId);
  throw new AppError(403, "Este block_exercise pertenece a otro workout");

  const existingSet = await workoutRepository.findSetByNumberAndWBE(
    setNumber,
    workoutBlockExerciseId,
  );
  if (existingSet)
    throw new AppError(409, `Set ${setNumber} ya fue registrado`);

  // verificar que los componentes pertenecen al ejercicio via snapshot
  await checkSetComponents(
    workout.routine_snapshot,
    wbe.block_exercise_id,
    components,
  );

  return workoutRepository.createSet({
    workoutBlockExerciseId,
    setNumber,
    rpe,
    rir,
    components,
  });
};

const editSet = async (setId, workoutId, payload) => {
  const { user_id } = payload;
  //verificar workout
  const workout = await workoutRepository.findWorkoutById(workoutId);
  if (!workout) throw new AppError(404, "Workout no encontrado");
  if (workout.user_id !== user_id) throw new AppError(403, "Acceso denegado");
  if (workout.status !== "in_progress")
    throw new AppError(409, `Workout no está en estado "in_progress"`);

  //verificar set
  const set = await workoutRepository.findSetById(setId);
  if (!set) throw new AppError(404, "Set no encontrado");
  //verificar pertenencia de set al workout
  if (workoutId !== set.workout_block_exercise.workout.id)
    throw new AppError(403, "Acceso denegado");

  const snapshot = set.workout_block_exercise.workout.routine_snapshot;
  const blockExerciseId = set.workout_block_exercise.block_exercise_id;

  //verifica componentes
  await checkSetComponents(snapshot, blockExerciseId, payload.components);

  return workoutRepository.editSet(setId, payload);
};

const completeWorkout = async (workoutId, userId) => {
  //checks iniciales
  const workout = await workoutRepository.findWorkoutById(workoutId);
  if (!workout) throw new AppError(404, "Workout no encontrado");
  if (workout.user_id !== userId) throw new AppError(403, "Acceso denegado");
  if (workout.status !== "in_progress")
    throw new AppError(409, `Workout no está en estado "in_progress"`);

  //busca todos los sets del workout
  const sets = await workoutRepository.findSetsByWorkoutId(workoutId);

  //calcula RPE promedio
  const globalRPE = calculateRPE(sets);

  return (completedWorkout = await workoutRepository.completeWorkout(
    workoutId,
    globalRPE,
  ));
};

const completeExercise = async (workoutId, wbeId, userId) => {
  const workout = await workoutRepository.findWorkoutById(workoutId);
  if (!workout) throw new AppError(404, "Workout no encontrado");
  if (workout.status !== "in_progress")
    throw new AppError(409, `Workout no está en estado "in_progress"`);
  if (workout.user_id !== userId) throw new AppError(403, "Acceso denegado");

  const wbe = await workoutRepository.findWorkoutBlockExerciseById(wbeId);
  if (!wbe) throw new AppError(404, "Workout Block Exercise no encontrado");
  if (workout.id !== wbe.workout_id)
    throw new AppError(403, "Este block_exercise pertenece a otro workout");

  if (wbe.status == "completed")
    throw new AppError(409, "Este WBE ya está completado");

  const completedWbe = await workoutRepository.updateWorkoutBlockExercise(
    wbeId,
    {
      status: "completed",
    },
  );
  return completedWbe;
};

module.exports = {
  getWorkoutHistory,
  startWorkout,
  getWorkoutDetail,
  registerSet,
  editSet,
  completeWorkout,
  completeExercise,
};
