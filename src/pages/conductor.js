import "../styles/styles.css";
import { renderLandingPage } from "../components/LandingPage/LandingPage.js";
import { conductor } from "../data/landingPages/conductor.js";

renderLandingPage(document.querySelector("#app"), conductor);
