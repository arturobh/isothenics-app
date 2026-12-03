const AppError = require("../../errors/AppError");
const planningRepository = require("./planning.repository");
const catalogRepository = require("./../catalog/catalog.repository");
const validateComponentIds = require("../../helpers/validateComponentIds");
const validateBlockOrder = require("../../helpers/validateBlockOrder");
const { validateRoutineOrders } = require("../../helpers/routineValidation");
const { formatRoutine } = require("../../helpers/formatters");

const getRoutineById = async (id) => {
  const routine = await planningRepository.findRoutineById(id);
  if (!routine) throw new AppError(404, "Routine no encontrada");
  return routine;
};

const getBlockExerciseById = async (id) => {
  const blockExercise = await planningRepository.findBlockExerciseById(id);
  if (!blockExercise) throw new AppError(404, "BlockExercise no encontrado");
  return blockExercise;
};

const getBlockById = async (id) => {
  const block = await planningRepository.findBlockById(id);
  if (!block) throw new AppError(404, "Block no encontrado");
  return block;
};

const getRoutinesByUserId = async (userId) => {
  const routines = await planningRepository.findRoutinesByUserId(userId);
  return routines;
};

const getRoutineForDisplay = async (id, userId) => {
  const routine = await planningRepository.findRoutineForDisplay(id);
  if (!routine) throw new AppError(404, "Routine no encontrada");
  if (routine.user_id !== userId) throw new AppError(403, "Acceso denegado");
  const formatted = {
    ...routine,
    block: routine.block.map((block) => ({
      ...block,
      block_exercise: block.block_exercise.map((ex) => ({
        ...ex,
        block_exercise_component: ex.block_exercise_component.map((comp) => ({
          ...comp,
          label: `${comp.movement.name} en ${comp.element_progression.progression.name} de ${comp.element_progression.element.name}`,
          labelShort: `${comp.movement.name} en ${comp.element_progression.progression.name}`,
        })),
      })),
    })),
  };

  return formatted;
};

const createRoutine = async (routineData) => {
  //verificar que el nombre ingresado no esté duplicado para el usuario
  const { user_id, name } = routineData;
  const existingRoutine = await planningRepository.findRoutinesByUserIdAndName(
    user_id,
    name,
  );
  if (existingRoutine) throw new AppError(409, `Routine: '${name}' ya existe`);

  // verficar el orden de los bloques y exercises
  validateRoutineOrders(routineData);

  //extraer los ids unicos de los componentes
  await validateComponentIds(routineData.blocks, catalogRepository);

  const routine =
    await planningRepository.createRoutineByNestedWrite(routineData);
  return routine;
};

const copyRoutine = async (routineId, newName, newObjective, userId) => {
  //usar id de rutina y buscar que exista y su contenido
  const original = await getRoutineById(routineId);

  if (original.user_id !== userId) throw new AppError(403, "Acceso denegado");

  const finalName = newName ?? (await generateCopyName(original.name, userId));
  const formattedData = formatRoutine(original, finalName, newObjective);

  //crear rutina nueva basada en el objeto obtenido con un id nuevo
  return await createRoutine(formattedData);
};

const editRoutine = async (routineId, routineData) => {
  //verificamos que rutina exista
  const existingRoutine = await planningRepository.findRoutineById(routineId);
  if (!existingRoutine)
    throw new AppError(404, `No existe rutina con id ${routineId}`);
  //verificamos que la rutina corresponda al usuario logeado
  if (routineData.user_id !== existingRoutine.user_id)
    throw new AppError(403, "Acceso denegado");
  //validamos que los componentes sean correctos

  await validateComponentIds(routineData.blocks, catalogRepository);
  //validamos que el 'order' (orden de ejecucion) de los bloques, exercises y componentes no se repitan (ej: dos bloques con order 2)

  await validateBlockOrder(routineData.blocks);

  const updatedRoutine = await planningRepository.editRoutine(
    routineId,
    routineData,
  );
  return updatedRoutine;
};

const softDeleteRoutine = async (routineId, userId) => {
  const routine = await planningRepository.findRoutineById(routineId);

  if (!routine) throw new AppError(404, "Routine no encontrada");

  if (routine.user_id !== userId) throw new AppError(403, "Acceso denegado");

  await planningRepository.softDeleteRoutine(routineId);
};
const hardDeleteRoutine = async (routineId, userId) => {
  const routine = await planningRepository.findRoutineById(routineId);

  if (!routine) throw new AppError(404, "Routine no encontrada");

  if (routine.user_id !== userId) throw new AppError(403, "Acceso denegado");

  await planningRepository.hardDeleteRoutine(routineId);
};

const generateCopyName = async (baseName, userId) => {
  // primero intenta "nombre (copia)"
  let candidate = `${baseName} (copia)`;
  let existing = await planningRepository.findRoutinesByUserIdAndName(
    userId,
    candidate,
  );
  if (!existing) return candidate;

  // si existe, intenta "nombre (copia 2)", "nombre (copia 3)", etc.
  let counter = 2;
  while (existing) {
    candidate = `${baseName} (copia ${counter})`;
    existing = await planningRepository.findRoutinesByUserIdAndName(
      userId,
      candidate,
    );
    counter++;
  }
  return candidate;
};

module.exports = {
  getRoutineById,
  getRoutineForDisplay,
  getRoutinesByUserId,
  getBlockExerciseById,
  getBlockById,
  createRoutine,
  editRoutine,
  copyRoutine,
  softDeleteRoutine,
  hardDeleteRoutine,
};
