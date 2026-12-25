import "../styles/styles.css";
import { renderLandingPage } from "../components/LandingPage/LandingPage.js";
import { countoff } from "../data/landingPages/countoff.js";

renderLandingPage(document.querySelector("#app"), countoff);
