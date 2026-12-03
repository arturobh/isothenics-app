const { z } = require("zod");

const setComponentSchema = z
  .object({
    blockExerciseComponentId: z.number().int().positive(),
    reps: z.number().int().positive().optional().nullable(),
    holdSeconds: z.number().int().positive().optional().nullable(),
  })
  .strict()
  .refine(
    (data) => (data.reps !== undefined) !== (data.holdSeconds !== undefined),
    { message: "Debe ingresar reps o holdSeconds, no ambos" },
  );

const registerSetSchema = z
  .object({
    workoutBlockExerciseId: z.number().int().positive(),
    setNumber: z.number().int().positive(),
    rpe: z.number().int().positive(),
    rir: z.number().int().nonnegative(),
    notes: z.string().optional().nullable(),
    components: z.array(setComponentSchema).min(1),
  })
  .strict();

const editSetSchema = z
  .object({
    rpe: z.number().int().positive().optional().nullable(),
    rir: z.number().int().nonnegative().optional().nullable(),
    notes: z.string().optional().nullable(),
    components: z
      .array(setComponentSchema)
      .min(1, "No se ingresaron components para el set"),
  })
  .strict();

module.exports = { registerSetSchema, editSetSchema };
