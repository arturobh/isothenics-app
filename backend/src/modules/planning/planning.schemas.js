const { z } = require("zod");
const findDuplicateIndex = require("../../helpers/findDuplicateIndex");

const componentSchema = z.object({
  element_progression_id: z.number().int().positive(),
  movement_id: z.number().int().positive(),
  reps_min: z.number().int().positive().optional().nullable(),
  reps_max: z.number().int().positive().optional().nullable(),
  hold_seconds_min: z.number().int().positive().optional().nullable(),
  hold_seconds_max: z.number().int().positive().optional().nullable(),
  order: z.number().int().positive(),
});

const exerciseSchema = z.object({
  min_sets: z.number().int().positive(),
  max_sets: z.number().int().positive().optional().nullable(),
  rest_seconds: z.number().int().positive(),
  order: z.number().int().positive(),
  internal_reps: z.number().int().positive().optional().nullable(),
  rpe_target: z.number().positive().optional().nullable(),
  notes: z.string().optional().nullable(),
  components: z.array(componentSchema).min(1),
});

const blockSchema = z.object({
  name: z.string().min(1),
  order: z.number().int().positive(),
  exercises: z.array(exerciseSchema).min(1),
});

const createRoutineSchema = z
  .object({
    name: z.string().min(1, "No se ingresó el nombre de la rutina"),
    objective: z.string().optional().nullable(),
    blocks: z
      .array(blockSchema)
      .min(1, "No se ingresó el detalle de la rutina"),
  })
  .superRefine((routine, ctx) => {
    //checkear order en los blocks
    const blocksDuplicated = findDuplicateIndex(
      routine.blocks,
      (block) => block.order,
    );
    if (blocksDuplicated) {
      ctx.addIssue({
        code: "custom",
        path: ["blocks", blocksDuplicated.duplicatedIndex, "order"],
        message: `Order duplicado (${blocksDuplicated.value}) en los blocks`,
      });
    }
    //recorrer cada exercise de los blocks
    routine.blocks.forEach((block, i) => {
      const exercisesDuplicated = findDuplicateIndex(
        block.exercises,
        (exercise) => exercise.order,
      );
      if (exercisesDuplicated) {
        ctx.addIssue({
          code: "custom",
          path: [
            "blocks",
            i,
            "exercises",
            exercisesDuplicated.duplicatedIndex,
            "order",
          ],
          message: `Order duplicado (${exercisesDuplicated.value}) en los exercises del bloque ${block.name}`,
        });
      }
      //recorrer cada component de los exercises
      block.exercises.forEach((ex, j) => {
        const componentsDuplicated = findDuplicateIndex(
          ex.components,
          (component) => component.order,
        );
        if (componentsDuplicated) {
          ctx.addIssue({
            code: "custom",
            path: [
              "blocks",
              i,
              "exercises",
              j,
              "components",
              componentsDuplicated.duplicatedIndex,
              "order",
            ],
            message: `Order duplicado (${componentsDuplicated.value}) en los components del exercise N°${j} del bloque ${block.name}`,
          });
        }
      });
    });
  });

const editRoutineSchema = z
  .object({
    objective: z.string().optional().nullable(),
    blocks: z
      .array(blockSchema)
      .min(1, "No se ingresó el detalle de la rutina"),
  })
  .strict();

module.exports = { createRoutineSchema, editRoutineSchema };
