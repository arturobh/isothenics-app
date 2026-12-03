//express + router + controller
const router = require("express").Router();
const workoutController = require("./workout.controller");
const { authenticate } = require("../../middlewares/auth.middleware");
const { validate } = require("../../middlewares/validation.middleware");
const { registerSetSchema, editSetSchema } = require("./workout.schemas");

/*
        /workout              ruta base en index

POST    /                                       ← iniciar workout      OK
GET     /                                       ← historial            OK
GET     /:workoutId                             ← detalle de workout   OK
POST    /:workoutId/sets                        ← registrar set        OK
PATCH   /:workoutId/complete                    ← completar workout    OK
PATCH   /:workoutId/exercises/:wbeId/complete   ← completar exercise   OK
PATCH   /:workoutId/sets/:setId                 ← editar set           OK
*/

router
  .route("/")
  .get(authenticate, workoutController.getWorkoutHistory)
  .post(authenticate, workoutController.startWorkout);

router
  .route("/:workoutId")
  .get(authenticate, workoutController.getWorkoutDetail);

router
  .route("/:workoutId/sets")
  .post(
    authenticate,
    validate(registerSetSchema),
    workoutController.registerSet,
  );
router
  .route("/:workoutId/sets/:setId")
  .patch(authenticate, validate(editSetSchema), workoutController.editSet);

router
  .route("/:workoutId/complete")
  .patch(authenticate, workoutController.completeWorkout);

router
  .route("/:workoutId/exercises/:wbeId/complete")
  .patch(authenticate, workoutController.completeExercise);

module.exports = router;
