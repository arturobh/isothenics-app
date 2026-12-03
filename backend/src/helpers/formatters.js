const formatRoutine = (routine, newName, newObjective) => ({
  user_id: routine.user_id,
  name: newName,
  objective: newObjective ?? routine.objective,
  blocks: routine.block.map((block) => ({
    name: block.name,
    order: block.order,
    exercises: block.block_exercise.map((ex) => ({
      min_sets: ex.min_sets,
      max_sets: ex.max_sets,
      rest_seconds: ex.rest_seconds,
      order: ex.order,
      components: ex.block_exercise_component.map((comp) => ({
        element_progression_id: comp.element_progression_id,
        movement_id: comp.movement_id,
        reps_min: comp.reps_min,
        order: comp.order,
      })),
    })),
  })),
});

module.exports = { formatRoutine };
