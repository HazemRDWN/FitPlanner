import { useAppData } from "../context/AppDataContext";
import Button from "./ui/Button";
import Card from "./ui/Card";
import PageLoader from "./ui/PageLoader";

// Wait for the exercise library before the builder or workout snapshots its sets.
export default function RoutineData({ children, needsRoutine = true }) {
	const { loading, errors, reload } = useAppData();
	const required = needsRoutine ? ["exercises", "routines"] : ["exercises"];
	if (required.some((name) => loading[name])) return <PageLoader />;
	const failed = required.filter((name) => errors[name]);
	if (!failed.length) return children;
	return (
		<Card className="mx-auto my-6 max-w-3xl">
			<p role="alert" className="mb-4 text-error">
				{errors[failed[0]]}
			</p>
			<Button
				onClick={() =>
					failed.forEach((name) => {
						reload(name);
					})
				}
			>
				Retry
			</Button>
		</Card>
	);
}
