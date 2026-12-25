import "../styles/styles.css";
import { renderLandingPage } from "../components/LandingPage/LandingPage.js";
import { joesTabs } from "../data/landingPages/joes-tabs.js";

renderLandingPage(document.querySelector("#app"), joesTabs);
