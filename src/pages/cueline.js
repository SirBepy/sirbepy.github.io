import "../styles/styles.css";
import { renderLandingPage } from "../components/LandingPage/LandingPage.js";
import { cueline } from "../data/landingPages/cueline.js";

renderLandingPage(document.querySelector("#app"), cueline);
