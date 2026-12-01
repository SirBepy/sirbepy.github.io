import "../styles/styles.css";
import { renderLandingPage } from "../components/LandingPage/LandingPage.js";
import { hubbub } from "../data/landingPages/hubbub.js";

renderLandingPage(document.querySelector("#app"), hubbub);
