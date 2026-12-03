import "../styles/styles.css";
import { renderLandingPage } from "../components/LandingPage/LandingPage.js";
import { pomodoroOverlay } from "../data/landingPages/pomodoro-overlay.js";

renderLandingPage(document.querySelector("#app"), pomodoroOverlay);
