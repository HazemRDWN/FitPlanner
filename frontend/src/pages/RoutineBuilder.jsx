import { useId, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import RoutineData from "../components/RoutineData";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";
import Chip from "../components/ui/Chip";
import Modal from "../components/ui/Modal";
import SelectField from "../components/ui/SelectField";
import TextField from "../components/ui/TextField";
import { useAppData } from "../context/AppDataContext";
import { useAuth } from "../context/AuthContext";
import useLocalStorage from "../hooks/useLocalStorage";

const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const focusOptions = [
	{ value: "push", label: "Push (chest, shoulders, triceps)" },
	{ value: "pull", label: "Pull (back, biceps)" },
	{ value: "legs", label: "Legs" },
	{ value: "full", label: "Full body" },
];
const compactLabel =
	"[&_label]:font-mono [&_label]:text-xs [&_label]:font-normal [&_label]:tracking-wide [&_label]:text-muted [&_label]:uppercase";
const compactField = `${compactLabel} [&_input]:min-h-10 [&_select]:min-h-10`;
const fields = [
	{ key: "sets", label: "Sets", min: 1, max: 100 },
	{ key: "reps", label: "Reps", min: 1, max: 999 },
	{ key: "rest", label: "Rest (s)", min: 0, max: 3600 },
];

export default function RoutineBuilder() {
	const { id } = useParams();
	return (
		<RoutineData needsRoutine={Boolean(id)}>
			<BuilderContent id={id} />
		</RoutineData>
	);
}

function BuilderContent({ id }) {
	const { user } = useAuth();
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
			key={`${user.id}:${id ?? "new"}`}
			userId={user.id}
			routine={routine}
			exercises={exercises}
			saveRoutine={saveRoutine}
		/>
	);
}

function RoutineForm({ userId, routine, exercises, saveRoutine }) {
	const navigate = useNavigate();
	const descriptionId = useId();
	const draftKey = `fitplanner:routine-draft:${userId}:${routine?.id ?? "new"}`;
	const [saving, setSaving] = useState(false);
	const [saveError, setSaveError] = useState("");
	const [draft, setDraft] = useLocalStorage(draftKey, null);
	const [initial] = useState(() => ({
		name: routine?.name ?? "",
		description: routine?.description ?? "",
		focus: routine?.focus ?? "",
		schedule: routine?.schedule ?? [],
		items: (routine?.items ?? []).map((item) => ({
			...item,
			rowId: crypto.randomUUID(),
		})),
	}));
	const { name, description, focus, schedule, items } = draft ?? initial;
	const [libraryOpen, setLibraryOpen] = useState(false);
	const [selectedId, setSelectedId] = useState("");
	const [submitted, setSubmitted] = useState(false);

	function update(field, value) {
		setDraft((previous) => ({ ...(previous ?? initial), [field]: value }));
	}

	function updateItems(change) {
		setDraft((previous) => {
			const current = previous ?? initial;
			return { ...current, items: change(current.items) };
		});
	}

	const exerciseById = new Map(
		exercises.map((exercise) => [String(exercise.id), exercise]),
	);
	const totalSets = items.reduce(
		(total, item) => total + (Number(item.sets) || 0),
		0,
	);
	const estimatedMinutes = Math.ceil(
		items.reduce((total, item) => {
			const sets = Math.max(0, Number(item.sets) || 0);
			const rest = Math.max(0, Number(item.rest) || 0);
			return total + sets * (30 + rest);
		}, 0) / 60,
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
		updateItems((previous) => [...previous, item]);
		setSelectedId("");
		setLibraryOpen(false);
	}

	function moveItem(index, direction) {
		updateItems((previous) => {
			const next = [...previous];
			const destination = index + direction;
			[next[index], next[destination]] = [next[destination], next[index]];
			return next;
		});
	}

	async function submit(event) {
		event.preventDefault();
		if (saving) return;
		setSaveError("");
		setSubmitted(true);
		if (
			nameError ||
			!items.length ||
			itemErrors.some((errors) => Object.keys(errors).length)
		)
			return;

		setSaving(true);
		try {
			await saveRoutine({
				...routine,
				name: name.trim(),
				description: description.trim(),
				focus,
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
		} catch (error) {
			setSaveError(error.message);
			setSaving(false);
			return;
		}
		// Clear synchronously because navigating unmounts the form.
		try {
			localStorage.removeItem(draftKey);
		} catch {
			// Saving the routine does not require the draft to be accessible.
		}
		navigate("/dashboard");
	}

	return (
		<div className="mx-auto max-w-6xl space-y-5 pt-4 lg:pt-0">
			<header className="flex flex-wrap items-end justify-between gap-2">
				<div>
					<p className="mb-1 text-sm text-muted">
						<Link to="/routines" className="text-accent-soft underline">
							Routines
						</Link>
						<span className="mx-2">/</span>
						{routine ? "Edit" : "New"}
					</p>
					<h1 className="font-display text-3xl font-bold sm:text-4xl">
						Routine Builder
					</h1>
				</div>
				{draft && (
					<p className="flex items-center gap-2 pb-1 text-xs text-muted">
						<span className="size-2 rounded-full bg-success" />
						Draft saved on this device
					</p>
				)}
			</header>
			<form
				noValidate
				onSubmit={submit}
				inert={saving}
				aria-busy={saving}
				className="grid items-start gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]"
			>
				<Card className="border-transparent">
					<h2 className="mb-4 font-display text-xl">Details</h2>
					<TextField
						className={compactField}
						label="Routine name"
						required
						placeholder="e.g. Push Day A"
						value={name}
						onChange={(event) => update("name", event.target.value)}
						error={submitted && nameError}
					/>
					<div className={`mt-4 ${compactLabel}`}>
						<label htmlFor={descriptionId} className="mb-1.5 block">
							Description <span className="normal-case">(optional)</span>
						</label>
						<textarea
							id={descriptionId}
							placeholder="e.g. Heavy chest focus, finish with triceps"
							rows={2}
							value={description}
							onChange={(event) => update("description", event.target.value)}
							className="block w-full resize-y rounded-control bg-surface-2 px-3 py-2 text-sm focus-visible:outline-2 focus-visible:outline-accent-soft"
						/>
					</div>
					<fieldset className="mt-4">
						<legend className="mb-1.5 font-mono text-xs tracking-wide text-muted uppercase">
							Schedule
						</legend>
						<div className="grid grid-cols-7 gap-1">
							{days.map((day) => {
								const value = day.toLowerCase();
								return (
									<button
										key={value}
										type="button"
										aria-pressed={schedule.includes(value)}
										onClick={() =>
											update(
												"schedule",
												schedule.includes(value)
													? schedule.filter((entry) => entry !== value)
													: [...schedule, value],
											)
										}
										className="min-h-10 rounded-chip border border-transparent bg-surface-2 text-xs text-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-soft aria-pressed:border-accent aria-pressed:text-fg"
									>
										{day}
									</button>
								);
							})}
						</div>
					</fieldset>
					<SelectField
						className={`mt-4 ${compactField}`}
						label="Focus"
						value={focus}
						onChange={(event) => update("focus", event.target.value)}
						options={focusOptions}
					>
						<option value="">Choose a focus (optional)</option>
					</SelectField>
				</Card>
				<section aria-labelledby="routine-exercises">
					<div className="mb-3 flex flex-wrap items-baseline gap-2">
						<h2 id="routine-exercises" className="font-display text-xl">
							Exercises
						</h2>
						<span className="font-mono text-xs text-muted">
							· use arrows to reorder
						</span>
					</div>
					<ol className="space-y-3">
						{items.map((item, index) => {
							const exercise = exerciseById.get(String(item.exerciseId));
							const exerciseName = exercise?.name ?? "Unavailable exercise";
							const errors = submitted ? itemErrors[index] : {};
							return (
								<li
									key={item.rowId}
									className="grid items-start gap-3 rounded-card border border-transparent bg-surface-2 p-3 focus-within:border-accent focus-within:shadow-glow sm:grid-cols-[minmax(0,1fr)_minmax(9rem,2fr)] xl:grid-cols-[minmax(0,3fr)_minmax(9rem,2fr)]"
								>
									<div className="flex min-w-0 items-center gap-2 sm:self-center">
										<Chip className="border border-line">{index + 1}</Chip>
										<div>
											<h3 className="font-semibold">{exerciseName}</h3>
											{exercise && (
												<p className="text-sm text-muted">
													{exercise.muscle} · {exercise.equipment}
												</p>
											)}
										</div>
									</div>
									<div className="order-1 flex gap-1.5 sm:col-span-2">
										<Button
											variant="ghost"
											className="bg-surface-1 px-2.5"
											disabled={index === 0}
											onClick={() => moveItem(index, -1)}
											aria-label={`Move ${exerciseName}, exercise ${index + 1}, up`}
										>
											<img
												alt=""
												className="size-4"
												src="/assets/routine-builder/chevron-up-fg.svg"
											/>
										</Button>
										<Button
											variant="ghost"
											className="bg-surface-1 px-2.5"
											disabled={index === items.length - 1}
											onClick={() => moveItem(index, 1)}
											aria-label={`Move ${exerciseName}, exercise ${index + 1}, down`}
										>
											<img
												alt=""
												className="size-4"
												src="/assets/routine-builder/chevron-down-fg.svg"
											/>
										</Button>
										<Button
											variant="ghost"
											className="bg-surface-1 px-2.5"
											onClick={() =>
												updateItems((previous) =>
													previous.filter(
														(entry) => entry.rowId !== item.rowId,
													),
												)
											}
											aria-label={`Remove ${exerciseName}, exercise ${index + 1}`}
										>
											<img
												alt=""
												className="size-4"
												src="/assets/routine-builder/trash-error.svg"
											/>
										</Button>
									</div>
									<div className="grid grid-cols-3 gap-1.5">
										{fields.map(({ key, label, min, max }) => (
											<TextField
												className={`${compactField} [&_input]:bg-surface-1 [&_input]:px-2 [&_input]:text-sm [&_input]:[appearance:textfield] [&_input::-webkit-inner-spin-button]:appearance-none`}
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
													updateItems((previous) =>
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
										<p className="text-sm text-error sm:col-span-2">
											{errors.exercise}
										</p>
									)}
								</li>
							);
						})}
					</ol>
					<Button
						variant="ghost"
						className="mt-4 w-full border-line border-dashed"
						onClick={() => setLibraryOpen(true)}
					>
						<span aria-hidden="true">＋</span> Add exercise from library
					</Button>
					{submitted && items.length === 0 && (
						<p role="alert" className="mt-2 text-sm text-error">
							Add at least one exercise.
						</p>
					)}
					<Card className="mt-4 flex flex-wrap items-center justify-between gap-4 border-transparent sm:p-4">
						<dl className="flex flex-wrap gap-x-4 gap-y-2">
							{[
								{ label: "Exercises", value: items.length },
								{ label: "Total sets", value: totalSets },
								{ label: "Est. time", value: `~${estimatedMinutes} min` },
							].map(({ label, value }) => (
								<div key={label}>
									<dt className="font-mono text-[10px] text-muted uppercase">
										{label}
									</dt>
									<dd className="font-display text-xl font-bold">{value}</dd>
								</div>
							))}
						</dl>
						<div className="flex flex-wrap gap-2">
							<Button to="/dashboard" variant="secondary">
								Cancel
							</Button>
							<Button type="submit" disabled={saving}>
								{saving ? "Saving…" : "Save routine"}
							</Button>
						</div>
						{saveError && (
							<p role="alert" className="w-full text-error">
								{saveError}
							</p>
						)}
					</Card>
				</section>
			</form>
			<Modal
				open={libraryOpen}
				onClose={() => setLibraryOpen(false)}
				title="Add exercise from library"
			>
				<div className="flex flex-col gap-3 sm:flex-row sm:items-end">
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
			</Modal>
		</div>
	);
}
