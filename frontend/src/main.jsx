import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";
import { AppDataProvider } from "./context/AppDataContext";
import { AuthProvider } from "./context/AuthContext";
import { ThemeProvider } from './context/ThemeContext'

createRoot(document.getElementById("root")).render(
	<StrictMode>
		<ThemeProvider>
			<AuthProvider>
				<AppDataProvider>
					<App />
				</AppDataProvider>
			</AuthProvider>
		</ThemeProvider>
	</StrictMode>,
);
