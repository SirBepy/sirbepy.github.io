import "../styles/styles.css";
import { renderLandingPage } from "../components/LandingPage/LandingPage.js";
import { modUpdater } from "../data/landingPages/mod-updater.js";

renderLandingPage(document.querySelector("#app"), modUpdater);
