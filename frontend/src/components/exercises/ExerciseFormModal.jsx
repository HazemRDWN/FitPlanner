import { useState } from "react";
import Modal from "../ui/Modal";
import Button from "../ui/Button";
import TextField from "../ui/TextField";
import SelectField from "../ui/SelectField";
import Field from "../ui/Field";

const toOptions = (list) => list.map((item) => ({ value: item, label: item }));

const MUSCLES = ["Chest", "Back", "Legs", "Shoulders", "Triceps", "Biceps", "Core", "Cardio"];
const EQUIPMENT = ["Barbell", "Dumbbell", "Machine", "Bodyweight", "Cable"];
const DIFFICULTIES = ["Beginner", "Intermediate", "Advanced"];

const MUSCLE_OPTIONS = toOptions(MUSCLES);
const EQUIPMENT_OPTIONS = toOptions(EQUIPMENT);
const DIFFICULTY_OPTIONS = toOptions(DIFFICULTIES);

function linesToArray(text) {

  return text.split("\n").map((line) => line.trim()).filter(Boolean);

}

function validate(values) {
    
  const errors = {};
  const name = values.name.trim();

  if (name === "") {

    errors.name = "Name is required.";

  } else if (name.length < 3) {

    errors.name = "Name must be at least 3 characters.";

  } else if (name.length > 40) {

    errors.name = "Name must be 40 characters or fewer.";

  }

  if (!MUSCLES.includes(values.muscle)) errors.muscle = "Pick a muscle group.";
  if (!EQUIPMENT.includes(values.equipment)) errors.equipment = "Pick the equipment.";
  if (!DIFFICULTIES.includes(values.difficulty)) errors.difficulty = "Pick a difficulty.";

  const kcal = Number(values.kcalPerMin);
  if (values.kcalPerMin.trim() === "" || Number.isNaN(kcal)) {

    errors.kcalPerMin = "Enter a number.";

  } else if (kcal < 1 || kcal > 30) {

    errors.kcalPerMin = "Must be between 1 and 30.";

  }

  if (linesToArray(values.steps).length === 0) {

    errors.steps = "Add at least one step (one per line).";

  }

  return errors;

}

export default function ExerciseFormModal({ mode, exercise, onSave, onClose }) {

  const isEdit = mode === "edit";

  const [values, setValues] = useState(() => ({

    name: exercise?.name ?? "",
    muscle: exercise?.muscle ?? MUSCLES[0],
    equipment: exercise?.equipment ?? EQUIPMENT[0],
    difficulty: exercise?.difficulty ?? DIFFICULTIES[0],
    kcalPerMin: String(exercise?.kcalPerMin ?? 6),
    image: exercise?.image ?? "",
    steps: (exercise?.steps ?? []).join("\n"),
    safetyTips: (exercise?.safetyTips ?? []).join("\n"),

  }));

  const [errors, setErrors] = useState({});

  function handleChange(event) {

    const { name, value } = event.target;
    setValues((prev) => ({ ...prev, [name]: value }));

    setErrors((prev) => ({ ...prev, [name]: undefined }));

  }

  function handleSubmit(event) {

    event.preventDefault();

    const foundErrors = validate(values);
    setErrors(foundErrors);

    if (Object.keys(foundErrors).length > 0) return;

    onSave({

      name: values.name.trim(),
      muscle: values.muscle,
      equipment: values.equipment,
      difficulty: values.difficulty,
      kcalPerMin: Number(values.kcalPerMin), // back to a number for storage
      image: values.image.trim(),
      video: exercise?.video ?? "",
      steps: linesToArray(values.steps),
      safetyTips: linesToArray(values.safetyTips),
      // Keep the existing targets unless the muscle changed
      targets:
        exercise && exercise.muscle === values.muscle
          ? exercise.targets
          : [{ name: values.muscle, level: "primary", percent: 100 }]

    });

  }

  return (

    <Modal open onClose={onClose} title={isEdit ? "Edit exercise" : "New exercise"}>

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">

        <TextField
          label="NAME"
          name="name"
          type="text"
          value={values.name}
          onChange={handleChange}
          error={errors.name}
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <SelectField
            label="MUSCLE"
            name="muscle"
            value={values.muscle}
            onChange={handleChange}
            options={MUSCLE_OPTIONS}
            error={errors.muscle}
          />
          <SelectField
            label="EQUIPMENT"
            name="equipment"
            value={values.equipment}
            onChange={handleChange}
            options={EQUIPMENT_OPTIONS}
            error={errors.equipment}
          />
          <SelectField
            label="DIFFICULTY"
            name="difficulty"
            value={values.difficulty}
            onChange={handleChange}
            options={DIFFICULTY_OPTIONS}
            error={errors.difficulty}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <TextField
            label="KCAL / MIN"
            name="kcalPerMin"
            type="number"
            min="1"
            max="30"
            step="0.5"
            value={values.kcalPerMin}
            onChange={handleChange}
            error={errors.kcalPerMin}
          />

          <TextField
            label="IMAGE PATH (OPTIONAL)"
            name="image"
            type="text"
            placeholder="/assets/exercises/my-exercise.jpg"
            value={values.image}
            onChange={handleChange}
            className="sm:col-span-2"
          />
        </div>

        <Field id="steps" label="STEPS (ONE PER LINE)" error={errors.steps}>
          <textarea
            name="steps"
            rows={4}
            value={values.steps}
            onChange={handleChange}
            {...Field.controlProps("steps", errors.steps)}
          />
        </Field>

        <Field id="safetyTips" label="SAFETY TIPS (OPTIONAL, ONE PER LINE)">
          <textarea
            name="safetyTips"
            rows={2}
            value={values.safetyTips}
            onChange={handleChange}
            {...Field.controlProps("safetyTips", undefined)}
          />
        </Field>

        <div className="flex flex-row justify-end gap-3">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">{isEdit ? "Save changes" : "Add exercise"}</Button>
        </div>

      </form>
    </Modal>

  );

}