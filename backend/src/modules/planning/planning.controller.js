const AppError = require("../../errors/AppError");
const { formatRoutine } = require("../../helpers/formatters");
const planningService = require("./planning.service");
const parseId = require("../../helpers/parseId");

const getUserRoutines = async (req, res, next) => {
  try {
    //obtener id del user desde el token
    const { id } = req.user;
    const userRoutines = await planningService.getRoutinesByUserId(id);

    res.status(200).json(userRoutines);
  } catch (err) {
    next(err);
  }
};

const getRoutineById = async (req, res, next) => {
  try {
    //Check id numerico
    const id = parseId(req.params.routineId, "Routine Id");
    const { id: user_id } = req.user;

    //derivar al service
    const routine = await planningService.getRoutineForDisplay(id, user_id);
    res.status(200).json(routine);
  } catch (err) {
    next(err);
  }
};

const getRoutineByIdSimple = async (req, res, next) => {
  try {
    //Check id numerico
    const id = parseId(req.params.routineId, "Routine Id");

    //derivar al service
    const routine = await planningService.getRoutineById(id);
    res.status(200).json(routine);
  } catch (err) {
    next(err);
  }
};

const createRoutine = async (req, res, next) => {
  try {
    //recibir datos necesarios y checkear body
    const { id: user_id } = req.user;

    const data = {
      user_id,
      ...req.body,
    };

    const routine = await planningService.createRoutine(data);
    res.status(201).json(routine);
  } catch (err) {
    next(err);
  }
};
const editRoutine = async (req, res, next) => {
  try {
    //No se cambia ni el nombre, objetivo es opcional, y se reemplazan los bloques por los actualizados
    const { id: user_id } = req.user;
    const routineId = parseId(req.params.routineId, "Routine id");

    const data = {
      user_id,
      ...req.body,
    };
    //service call
    const updatedRoutine = await planningService.editRoutine(routineId, data);
    res.status(200).json(updatedRoutine);
  } catch (err) {
    next(err);
  }
};
const deleteRoutine = async (req, res, next) => {
  try {
    const routineId = parseId(req.params.routineId, "Routine Id");
    const { id: userId } = req.user;
    await planningService.softDeleteRoutine(routineId, userId);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
};

const copyRoutine = async (req, res, next) => {
  try {
    //obtener userId de req.user y id de la rutina original de params
    const routineId = parseId(req.params.routineId, "Routine id");

    const { id: userId } = req.user;
    const { name: newName, objective: newObjective } = req.body;

    const newRoutine = await planningService.copyRoutine(
      routineId,
      newName,
      newObjective,
      userId,
    );

    //retornar rutina nueva
    res.status(201).json(newRoutine);
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getUserRoutines,
  getRoutineById,
  getRoutineByIdSimple,
  createRoutine,
  editRoutine,
  deleteRoutine,
  copyRoutine,
};
