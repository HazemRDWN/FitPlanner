import { BrowserRouter, Route, Routes } from "react-router-dom";
import AppLayout from "./components/layout/AppLayout";
import PublicLayout from "./components/layout/PublicLayout";
import ProtectedRoute from "./components/ProtectedRoute";
import Dashboard from "./pages/Dashboard";
import ExerciseDetail from "./pages/ExerciseDetail";
import Exercises from "./pages/Exercises";
import History from "./pages/History";
import Home from "./pages/Home";
import Login from "./pages/Login";
import NotFound from "./pages/NotFound";
import Register from "./pages/Register";
import RoutineBuilder from "./pages/RoutineBuilder";
import Settings from "./pages/Settings";
import Workout from "./pages/Workout";
import Routines from './pages/Routines'

export default function App() {
	return (
		<BrowserRouter>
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
		</BrowserRouter>
	);
}
