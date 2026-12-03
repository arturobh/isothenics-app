//express + router + controller
const router = require("express").Router();
const planningController = require("./planning.controller");
const { authenticate } = require("../../middlewares/auth.middleware");
const { validate } = require("../../middlewares/validation.middleware");
const {
  createRoutineSchema,
  editRoutineSchema,
} = require("./planning.schemas");

/*
        /routines       ruta base

POST    /                                     ← crear rutina                          OK
GET     /                                     ← listar rutinas del usuario            OK
GET     /:routineId                           ← obtener rutina                        OK
PATCH   /:routineId                           ← editar rutina                         OK
DELETE  /:routineId                           ← eliminar rutina                       OK
v2:
GET     /:routineId/detail                    ← obtener rutina con detalle            OK
POST    /:routineId/copy                      ← crea una nueva basada en la existente OK

*/

router
  .route("/")
  .get(authenticate, planningController.getUserRoutines)
  .post(
    authenticate,
    validate(createRoutineSchema),
    planningController.createRoutine,
  );

router
  .route("/:routineId")
  .get(authenticate, planningController.getRoutineById)
  .patch(
    authenticate,
    validate(editRoutineSchema),
    planningController.editRoutine,
  )
  .delete(authenticate, planningController.deleteRoutine);
router.route("/:routineId/simple").get(planningController.getRoutineByIdSimple);
router
  .route("/:routineId/copy")
  .post(authenticate, planningController.copyRoutine);

module.exports = router;
