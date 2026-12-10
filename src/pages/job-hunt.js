import "../styles/styles.css";
import { renderLandingPage } from "../components/LandingPage/LandingPage.js";
import { jobHunt } from "../data/landingPages/job-hunt.js";

renderLandingPage(document.querySelector("#app"), jobHunt);
