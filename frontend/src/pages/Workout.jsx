import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import RoutineData from "../components/RoutineData";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";
import Checkbox from "../components/ui/Checkbox";
import Chip from "../components/ui/Chip";
import TextField from "../components/ui/TextField";
import { useAppData } from "../context/AppDataContext";

export default function Workout() {
	return (
		<RoutineData>
			<WorkoutContent />
		</RoutineData>
	);
}

function WorkoutContent() {
	const { routineId } = useParams();
	const { routines, exercises, addHistory } = useAppData();
	const routine = routines.find((entry) => String(entry.id) === routineId);

	if (!routine?.items.length) {
		return (
			<Card className="mx-auto my-6 max-w-3xl">
				<h1 className="mb-4 font-display text-3xl">
					{routine ? "This routine has no exercises" : "Routine not found"}
				</h1>
				<Button to={routine ? `/routines/${routine.id}/edit` : "/dashboard"}>
					{routine ? "Edit routine" : "Back to dashboard"}
				</Button>
			</Card>
		);
	}

	return (
		<WorkoutSession
			key={routineId}
			routine={routine}
			exercises={exercises}
			addHistory={addHistory}
		/>
	);
}

function WorkoutSession({ routine, exercises, addHistory }) {
	const navigate = useNavigate();
	const [startedAt] = useState(Date.now);
	const [groups] = useState(() => {
		const exerciseById = new Map(
			exercises.map((exercise) => [String(exercise.id), exercise]),
		);
		return routine.items.map((item) => ({
			id: crypto.randomUUID(),
			exercise: exerciseById.get(String(item.exerciseId)),
			sets: Array.from({ length: item.sets }, (_, index) => ({
				id: crypto.randomUUID(),
				number: index + 1,
				reps: item.reps,
				rest: item.rest,
			})),
		}));
	});
	const [logs, setLogs] = useState({});
	const [restEndsAt, setRestEndsAt] = useState(null);
	const [clock, setClock] = useState(startedAt);
	const [finishError, setFinishError] = useState("");
	const [saving, setSaving] = useState(false);

	const totalSets = groups.reduce(
		(total, group) => total + group.sets.length,
		0,
	);
	const completedSets = Object.values(logs).filter((log) => log.done).length;
	const seconds = Math.max(0, Math.ceil((restEndsAt - clock) / 1000));
	const timer = `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;

	useEffect(() => {
		if (restEndsAt === null) return;
		const intervalId = window.setInterval(() => {
			const now = Date.now();
			setClock(now);
			if (now >= restEndsAt) setRestEndsAt(null);
		}, 250);
		return () => window.clearInterval(intervalId);
	}, [restEndsAt]);

	function updateLog(id, changes) {
		setLogs((previous) => ({
			...previous,
			[id]: { ...previous[id], ...changes },
		}));
	}

	function toggleSet(set, done) {
		updateLog(set.id, { done });
		if (done && set.rest > 0) {
			const now = Date.now();
			setClock(now);
			setRestEndsAt(now + set.rest * 1000);
		}
	}

	function adjustRest(amount) {
		const now = Date.now();
		const nextEnd = Math.max(now, restEndsAt ?? now) + amount * 1000;
		setClock(now);
		setRestEndsAt(nextEnd > now ? nextEnd : null);
	}

	async function finish() {
		if (saving) return;
		if (!completedSets) {
			setFinishError("Mark at least one set complete before finishing.");
			return;
		}

		const muscles = { chest: 0, back: 0, legs: 0, cardio: 0, core: 0 };
		const bests = {};
		let volumeKg = 0;
		for (const { exercise, sets } of groups) {
			const muscle = exercise?.muscle?.trim().toLowerCase();
			for (const set of sets) {
				const log = logs[set.id];
				if (!log?.done) continue;
				if (muscle)
					muscles[muscle] =
						(Object.hasOwn(muscles, muscle) ? muscles[muscle] : 0) + 1;
				const weight = Number(log.weight || 0);
				if (
					exercise &&
					Number.isFinite(weight) &&
					weight > (bests[exercise.id] ?? 0)
				) {
					bests[exercise.id] = weight;
				}
				volumeKg += weight * Number(log.reps ?? set.reps);
			}
		}

		const now = new Date();
		const minutes = Math.max(
			1,
			Math.round((now.getTime() - startedAt) / 60000),
		);
		const date = new Intl.DateTimeFormat("sv-SE", {
			year: "numeric",
			month: "2-digit",
			day: "2-digit",
		}).format(now);
		setFinishError("");
		setSaving(true);
		try {
			await addHistory({
				date,
				routineId: routine.id,
				routineName: routine.name,
				minutes,
				sets: completedSets,
				volumeKg: Math.round(volumeKg * 100) / 100,
				kcal: minutes * 5, // Demo estimate for moderate activity.
				muscles,
				bests,
			});
		} catch (error) {
			setFinishError(error.message);
			setSaving(false);
			return;
		}
		navigate("/dashboard", { replace: true });
	}

	return (
		<div className="mx-auto max-w-6xl space-y-5 py-6">
			<header className="flex flex-wrap items-end justify-between gap-4">
				<div>
					<Chip>ACTIVE WORKOUT</Chip>
					<h1 className="mt-2 font-display text-3xl font-bold sm:text-4xl">
						{routine.name}
					</h1>
				</div>
				<Button onClick={finish} disabled={saving}>
					{saving ? "Saving…" : "Finish workout"}
				</Button>
			</header>
			{finishError && (
				<p role="alert" className="text-error">
					{finishError}
				</p>
			)}
			<Card>
				<p id="workout-progress" className="mb-2 font-semibold">
					{completedSets} of {totalSets} sets complete
				</p>
				<progress
					aria-labelledby="workout-progress"
					max={totalSets || 1}
					value={completedSets}
					className="block h-3 w-full overflow-hidden rounded-full bg-surface-2 accent-accent [&::-webkit-progress-bar]:bg-surface-2 [&::-webkit-progress-value]:bg-accent [&::-moz-progress-bar]:bg-accent"
				/>
			</Card>
			<div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_20rem]">
				<Card
					as="aside"
					className="lg:sticky lg:top-5 lg:col-start-2 lg:row-start-1"
				>
					<h2 className="font-display text-xl">Rest timer</h2>
					<p
						role="timer"
						aria-label={`${seconds} seconds remaining`}
						className="my-2 font-mono text-4xl text-accent-soft"
					>
						{timer}
					</p>
					<div className="flex flex-wrap gap-2">
						<Button
							variant="secondary"
							onClick={() => adjustRest(-15)}
							disabled={!seconds}
						>
							−15 s
						</Button>
						<Button variant="secondary" onClick={() => adjustRest(15)}>
							+15 s
						</Button>
						<Button
							variant="ghost"
							onClick={() => setRestEndsAt(null)}
							disabled={!seconds}
						>
							Skip
						</Button>
					</div>
				</Card>
				<div inert={saving} className="space-y-4 lg:col-start-1 lg:row-start-1">
					{groups.map(({ id, exercise, sets }, index) => (
						<Card key={id} as="section" aria-labelledby={id}>
							<Chip>
								EXERCISE {index + 1} OF {groups.length}
							</Chip>
							<h2 id={id} className="mb-3 mt-2 font-display text-2xl">
								{exercise?.name ?? "Unavailable exercise"}
							</h2>
							<ol className="space-y-2">
								{sets.map((set) => {
									const log = logs[set.id];
									const setName = `${exercise?.name ?? "Exercise"} (${index + 1}), set ${set.number}`;
									return (
										<li
											key={set.id}
											className="grid grid-cols-2 items-end gap-2 rounded-control border border-line bg-surface-2 p-2 sm:grid-cols-[auto_1fr_1fr_auto] sm:gap-3 sm:p-3"
										>
											<span className="col-span-2 font-semibold text-accent-soft sm:col-span-1 sm:self-center">
												Set {set.number}
											</span>
											<TextField
												label="Weight (kg)"
												aria-label={`${setName} weight in kilograms`}
												type="number"
												min="0"
												step="any"
												placeholder="0"
												value={log?.weight ?? ""}
												onChange={(event) =>
													updateLog(set.id, {
														weight:
															event.target.value === ""
																? ""
																: Math.max(0, Number(event.target.value)),
													})
												}
											/>
											<TextField
												label="Reps"
												aria-label={`${setName} reps`}
												type="number"
												min="0"
												step="1"
												value={log?.reps ?? set.reps}
												onChange={(event) =>
													updateLog(set.id, {
														reps:
															event.target.value === ""
																? ""
																: Math.max(
																		0,
																		Math.trunc(Number(event.target.value)),
																	),
													})
												}
											/>
											<Checkbox
												className="col-span-2 sm:col-span-1"
												label="Done"
												aria-label={`Mark ${setName} complete`}
												checked={Boolean(log?.done)}
												onChange={(event) =>
													toggleSet(set, event.target.checked)
												}
											/>
										</li>
									);
								})}
							</ol>
						</Card>
					))}
				</div>
			</div>
		</div>
	);
}
