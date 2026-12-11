import "../styles/styles.css";
import { renderLandingPage } from "../components/LandingPage/LandingPage.js";
import { sirjobsalot } from "../data/landingPages/sirjobsalot.js";

renderLandingPage(document.querySelector("#app"), sirjobsalot);
