import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, vi } from "vitest";
import { AppDataProvider } from "../frontend/src/context/AppDataContext";
import { AuthProvider } from "../frontend/src/context/AuthContext";
import RoutineBuilder from "../frontend/src/pages/RoutineBuilder";
import Workout from "../frontend/src/pages/Workout";

const routine = {
	id: 7,
	userId: 23,
	name: "Upper body",
	items: [{ exerciseId: 5, sets: 1, reps: 8, rest: 0 }],
};

function openPage(path) {
	localStorage.setItem(
		"fitplanner:session",
		JSON.stringify({ id: 23, name: "Sam", email: "sam@example.org" }),
	);
	const responses = {
		"/exercises": [{ id: 5, name: "Row", muscle: "Back" }],
		"/routines?userId=23": [routine],
		"/history?userId=23": [],
	};
	const writes = [];
	vi.stubGlobal(
		"fetch",
		vi.fn(async (url, options) => {
			if (options.method) {
				const body = JSON.parse(options.body);
				writes.push({ method: options.method, body, url });
				if (writes.length === 1) return { ok: false, status: 500 };
				return Response.json(body);
			}
			const key = Object.keys(responses).find((key) => url.endsWith(key));
			return Response.json(responses[key]);
		}),
	);
	render(
		<MemoryRouter initialEntries={[path]}>
			<AuthProvider>
				<AppDataProvider>
					<Routes>
						<Route path="/routines/:id/edit" element={<RoutineBuilder />} />
						<Route path="/workout/:routineId" element={<Workout />} />
						<Route path="/dashboard" element={<p>Dashboard</p>} />
					</Routes>
				</AppDataProvider>
			</AuthProvider>
		</MemoryRouter>,
	);
	return writes;
}

afterEach(() => {
	localStorage.clear();
	vi.unstubAllGlobals();
});

test("an unsuccessful edit retains the account draft until retry succeeds", async () => {
	const writes = openPage("/routines/7/edit");
	const input = await screen.findByLabelText("Routine name");
	await userEvent.type(input, " B");
	const save = screen.getByRole("button", { name: "Save routine" });
	await userEvent.click(save);
	expect(await screen.findByRole("alert")).toHaveTextContent(
		"server had a problem",
	);
	const key = "fitplanner:routine-draft:23:7";
	expect(JSON.parse(localStorage.getItem(key)).name).toBe("Upper body B");
	await userEvent.click(save);
	await screen.findByText("Dashboard");
	expect(localStorage.getItem(key)).toBeNull();
	expect(writes[1]).toMatchObject({
		method: "PUT",
		url: expect.stringMatching(/\/routines\/7$/),
		body: { ...routine, name: "Upper body B" },
	});
});

test("a failed workout save keeps completed sets and retries with the user's bests", async () => {
	const writes = openPage("/workout/7");
	await userEvent.type(
		await screen.findByLabelText(/weight in kilograms/),
		"25",
	);
	await userEvent.click(screen.getByRole("checkbox"));
	const finish = screen.getByRole("button", { name: "Finish workout" });
	await userEvent.click(finish);
	expect(await screen.findByRole("alert")).toHaveTextContent(
		"server had a problem",
	);
	expect(screen.getByRole("checkbox")).toBeChecked();
	await userEvent.click(finish);
	await screen.findByText("Dashboard");
	expect(writes[1]).toMatchObject({
		method: "POST",
		url: expect.stringMatching(/\/history$/),
		body: {
			userId: 23,
			routineId: 7,
			sets: 1,
			volumeKg: 200,
			bests: { 5: 25 },
			muscles: { back: 1 },
		},
	});
});
