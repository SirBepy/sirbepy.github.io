import "../styles/styles.css";
import { renderLandingPage } from "../components/LandingPage/LandingPage.js";
import { taskbarWidgets } from "../data/landingPages/taskbar-widgets.js";

renderLandingPage(document.querySelector("#app"), taskbarWidgets);
