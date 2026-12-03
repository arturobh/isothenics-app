const AppError = require("../../errors/AppError");
const workoutService = require("./workout.service");
const parseId = require("../../helpers/parseId");

const getWorkoutHistory = async (req, res, next) => {
  try {
    const { id: user_id } = req.user;
    const workouts = await workoutService.getWorkoutHistory(user_id);
    res.status(200).json(workouts);
  } catch (err) {
    next(err);
  }
};
const startWorkout = async (req, res, next) => {
  try {
    const { id: userId } = req.user;
    const routineId = parseId(req.body.routineId, "Routine Id");

    //service call
    const workout = await workoutService.startWorkout(routineId, userId);
    res.status(201).json(workout);
  } catch (err) {
    next(err);
  }
};
const getWorkoutDetail = async (req, res, next) => {
  try {
    //Verifica si es numerico
    const { id: user_id } = req.user;
    const id = parseId(req.params.workoutId, "Workout ID");
    const workout = await workoutService.getWorkoutDetail(id, user_id);
    res.status(200).json(workout);
  } catch (err) {
    next(err);
  }
};
const registerSet = async (req, res, next) => {
  try {
    //verifica si es numérico
    const workoutId = parseId(req.params.workoutId, "Workout ID");

    const { id: user_id } = req.user;

    const set = await workoutService.registerSet(workoutId, req.body, user_id);
    res.status(201).json(set);
  } catch (err) {
    next(err);
  }
};
const editSet = async (req, res, next) => {
  try {
    const { id: user_id } = req.user;
    const setId = parseId(req.params.setId, "Set id");
    const workoutId = parseId(req.params.workoutId, "Workout id");

    const data = {
      user_id,
      ...req.body,
    };
    //service call
    const updatedSet = await workoutService.editSet(setId, workoutId, data);
    res.status(200).json(updatedSet);
  } catch (err) {
    next(err);
  }
};
const completeWorkout = async (req, res, next) => {
  try {
    const { id: user_id } = req.user;
    const id = parseId(req.params.workoutId, "Workout ID");
    const workout = await workoutService.completeWorkout(id, user_id);
    res.status(200).json(workout);
  } catch (err) {
    next(err);
  }
};

const completeExercise = async (req, res, next) => {
  try {
    const { id: user_id } = req.user;
    var { workoutId, wbeId } = req.params;
    workoutId = parseId(workoutId, "Workout ID");
    wbeId = parseId(wbeId, "Workout_block_exercise ID");
    const wbe = await workoutService.completeExercise(
      workoutId,
      wbeId,
      user_id,
    );
    res.status(200).json(wbe);
  } catch (err) {
    next(err);
  }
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
