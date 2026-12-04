import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";
import Checkbox from "../components/ui/Checkbox";
import Chip from "../components/ui/Chip";
import SelectField from "../components/ui/SelectField";
import TextField from "../components/ui/TextField";
import { useAppData } from "../context/AppDataContext";

const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const fields = [
	{ key: "sets", label: "Sets", min: 1, max: 100 },
	{ key: "reps", label: "Reps", min: 1, max: 999 },
	{ key: "rest", label: "Rest (s)", min: 0, max: 3600 },
];

export default function RoutineBuilder() {
	const { id } = useParams();
	const { exercises, routines, saveRoutine } = useAppData();
	const routine = routines.find((entry) => String(entry.id) === id);

	if (id && !routine) {
		return (
			<Card className="mx-auto my-6 max-w-3xl">
				<h1 className="mb-4 font-display text-3xl">Routine not found</h1>
				<Button to="/routines/new">Create a routine</Button>
			</Card>
		);
	}

	return (
		<RoutineForm
			key={id ?? "new"}
			routine={routine}
			exercises={exercises}
			saveRoutine={saveRoutine}
		/>
	);
}

function RoutineForm({ routine, exercises, saveRoutine }) {
	const navigate = useNavigate();
	const [name, setName] = useState(routine?.name ?? "");
	const [schedule, setSchedule] = useState(routine?.schedule ?? []);
	const [items, setItems] = useState(() =>
		(routine?.items ?? []).map((item) => ({
			...item,
			rowId: crypto.randomUUID(),
		})),
	);
	const [selectedId, setSelectedId] = useState("");
	const [submitted, setSubmitted] = useState(false);
	const [saveError, setSaveError] = useState("");

	const exerciseById = new Map(
		exercises.map((exercise) => [String(exercise.id), exercise]),
	);
	const totalSets = items.reduce(
		(total, item) => total + (Number(item.sets) || 0),
		0,
	);
	const nameError = name.trim() ? "" : "Enter a routine name.";
	const itemErrors = items.map((item) => {
		const errors = {};
		if (!exerciseById.has(String(item.exerciseId)))
			errors.exercise =
				"This exercise is no longer available. Remove it to save.";
		for (const { key, min, max } of fields) {
			const value = Number(item[key]);
			if (
				String(item[key]).trim() === "" ||
				!Number.isInteger(value) ||
				value < min ||
				value > max
			) {
				errors[key] = `Enter a whole number from ${min} to ${max}.`;
			}
		}
		return errors;
	});

	function addExercise() {
		const exercise = exerciseById.get(selectedId);
		if (!exercise) return;
		const item = {
			rowId: crypto.randomUUID(),
			exerciseId: exercise.id,
			sets: 3,
			reps: 10,
			rest: 60,
		};
		setItems((previous) => [...previous, item]);
		setSelectedId("");
	}

	function moveItem(index, direction) {
		setItems((previous) => {
			const next = [...previous];
			const destination = index + direction;
			[next[index], next[destination]] = [next[destination], next[index]];
			return next;
		});
	}

	function submit(event) {
		event.preventDefault();
		setSubmitted(true);
		setSaveError("");
		if (
			nameError ||
			!items.length ||
			itemErrors.some((errors) => Object.keys(errors).length)
		)
			return;

		// Hazem: expose saveRoutine(routine) from useAppData when persistence is ready.
		if (typeof saveRoutine !== "function") {
			setSaveError(
				"Routine saving is not available yet. Your edits are still on this page.",
			);
			return;
		}

		saveRoutine({
			...routine,
			name: name.trim(),
			schedule: days
				.map((day) => day.toLowerCase())
				.filter((day) => schedule.includes(day)),
			items: items.map(({ exerciseId, sets, reps, rest }) => ({
				exerciseId,
				sets: Number(sets),
				reps: Number(reps),
				rest: Number(rest),
			})),
		});
		navigate("/dashboard");
	}

	return (
		<main className="mx-auto max-w-4xl space-y-5 px-4 py-6 sm:px-6 lg:py-10">
			<header>
				<p className="mb-1 font-mono text-sm uppercase tracking-wide text-accent-soft">
					{routine ? "Edit routine" : "New routine"}
				</p>
				<h1 className="font-display text-3xl font-bold sm:text-4xl">
					Routine Builder
				</h1>
				<p className="mt-2 text-muted">
					Choose your training days and put your exercises in order.
				</p>
			</header>
			<form noValidate onSubmit={submit} className="space-y-5">
				<Card>
					<h2 className="mb-4 font-display text-xl">Details</h2>
					<TextField
						label="Routine name"
						required
						placeholder="e.g. Push Day A"
						value={name}
						onChange={(event) => setName(event.target.value)}
						error={submitted && nameError}
					/>
					<fieldset className="mt-4">
						<legend className="font-semibold">
							Schedule{" "}
							<span className="font-normal text-muted">(optional)</span>
						</legend>
						<div className="flex flex-wrap gap-x-4">
							{days.map((day) => {
								const value = day.toLowerCase();
								return (
									<Checkbox
										key={value}
										label={day}
										checked={schedule.includes(value)}
										onChange={(event) => {
											const { checked } = event.target;
											setSchedule((previous) =>
												checked
													? [...previous, value]
													: previous.filter((entry) => entry !== value),
											);
										}}
									/>
								);
							})}
						</div>
					</fieldset>
				</Card>
				<Card>
					<div className="mb-4 flex flex-wrap items-center justify-between gap-2">
						<h2 className="font-display text-xl">Exercises</h2>
						<Chip>
							{items.length} EXERCISES · {totalSets} SETS
						</Chip>
					</div>
					<ol className="space-y-3">
						{items.map((item, index) => {
							const exercise = exerciseById.get(String(item.exerciseId));
							const exerciseName = exercise?.name ?? "Unavailable exercise";
							const errors = submitted ? itemErrors[index] : {};
							return (
								<li
									key={item.rowId}
									className="rounded-control border border-line bg-surface-2 p-3 sm:p-4"
								>
									<div className="mb-3 flex flex-wrap items-start justify-between gap-2">
										<div className="flex min-w-0 items-center gap-3">
											<Chip>{index + 1}</Chip>
											<div>
												<h3 className="font-semibold">{exerciseName}</h3>
												{exercise && (
													<p className="text-sm text-muted">
														{exercise.muscle} · {exercise.equipment}
													</p>
												)}
											</div>
										</div>
										<div className="flex gap-2">
											<Button
												variant="secondary"
												disabled={index === 0}
												onClick={() => moveItem(index, -1)}
												aria-label={`Move ${exerciseName}, exercise ${index + 1}, up`}
											>
												↑
											</Button>
											<Button
												variant="secondary"
												disabled={index === items.length - 1}
												onClick={() => moveItem(index, 1)}
												aria-label={`Move ${exerciseName}, exercise ${index + 1}, down`}
											>
												↓
											</Button>
											<Button
												variant="ghost"
												onClick={() =>
													setItems((previous) =>
														previous.filter(
															(entry) => entry.rowId !== item.rowId,
														),
													)
												}
												aria-label={`Remove ${exerciseName}, exercise ${index + 1}`}
											>
												Remove
											</Button>
										</div>
									</div>
									<div className="grid grid-cols-3 gap-2 sm:gap-4">
										{fields.map(({ key, label, min, max }) => (
											<TextField
												key={key}
												label={label}
												type="number"
												min={min}
												max={max}
												step={1}
												required
												value={item[key]}
												error={errors[key]}
												onChange={(event) => {
													const { value } = event.target;
													setItems((previous) =>
														previous.map((entry) =>
															entry.rowId === item.rowId
																? { ...entry, [key]: value }
																: entry,
														),
													);
												}}
											/>
										))}
									</div>
									{errors.exercise && (
										<p className="mt-2 text-sm text-error">{errors.exercise}</p>
									)}
								</li>
							);
						})}
					</ol>
					<div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end">
						<SelectField
							className="flex-1"
							label="Exercise library"
							value={selectedId}
							onChange={(event) => setSelectedId(event.target.value)}
							options={exercises.map((exercise) => ({
								value: String(exercise.id),
								label: exercise.name,
							}))}
						>
							<option value="">Choose an exercise</option>
						</SelectField>
						<Button
							variant="secondary"
							className="min-h-12"
							onClick={addExercise}
							disabled={!selectedId}
						>
							Add exercise
						</Button>
					</div>
					{submitted && items.length === 0 && (
						<p role="alert" className="mt-2 text-sm text-error">
							Add at least one exercise.
						</p>
					)}
				</Card>
				{saveError && (
					<p role="alert" className="text-error">
						{saveError}
					</p>
				)}
				<div className="flex flex-wrap justify-end gap-3">
					<Button to="/dashboard" variant="secondary">
						Cancel
					</Button>
					<Button type="submit">Save routine</Button>
				</div>
			</form>
		</main>
	);
}
