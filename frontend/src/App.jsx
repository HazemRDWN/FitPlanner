import { lazy, Suspense } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import AppLayout from "./components/layout/AppLayout";
import PublicLayout from "./components/layout/PublicLayout";
import ProtectedRoute from "./components/ProtectedRoute";
import PageLoader from "./components/ui/PageLoader";
const Home = lazy(() => import("./pages/Home"));
const Login = lazy(() => import("./pages/Login"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const ExerciseDetail = lazy(() => import("./pages/ExerciseDetail"));
const Exercises = lazy(() => import("./pages/Exercises"));
const History = lazy(() => import("./pages/History"));
const NotFound = lazy(() => import("./pages/NotFound"));
const Register = lazy(() => import("./pages/Register"));
const RoutineBuilder = lazy(() => import("./pages/RoutineBuilder"));
const Settings = lazy(() => import("./pages/Settings"));
const Workout = lazy(() => import("./pages/Workout"));
const Routines = lazy(() => import("./pages/Routines"));

export default function App() {
	return (
		<BrowserRouter>
			<Suspense fallback={<PageLoader />}>
				<Routes>
					<Route element={<PublicLayout />}>
						<Route path="/" element={<Home />} />
					</Route>
					<Route path="/login" element={<Login />} />
					<Route path="/register" element={<Register />} />

					<Route element={<ProtectedRoute />}>
						<Route element={<AppLayout />}>
							<Route path="/dashboard" element={<Dashboard />} />
							<Route path="/exercises" element={<Exercises />} />
							<Route path="/exercises/:id" element={<ExerciseDetail />} />
							<Route path="/routines" element={<Routines />} />
							<Route path="/routines/new" element={<RoutineBuilder />} />
							<Route path="/routines/:id/edit" element={<RoutineBuilder />} />
							<Route path="/workout/:routineId" element={<Workout />} />
							<Route path="/history" element={<History />} />
							<Route path="/settings" element={<Settings />} />
						</Route>
					</Route>

					<Route path="*" element={<NotFound />} />
				</Routes>
			</Suspense>
		</BrowserRouter>
	);
}
