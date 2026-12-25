import "../styles/styles.css";
import { renderLandingPage } from "../components/LandingPage/LandingPage.js";
import { noSleep } from "../data/landingPages/no-sleep.js";

renderLandingPage(document.querySelector("#app"), noSleep);
