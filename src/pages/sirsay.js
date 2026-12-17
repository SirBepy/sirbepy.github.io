import "../styles/styles.css";
import { renderLandingPage } from "../components/LandingPage/LandingPage.js";
import { sirsay } from "../data/landingPages/sirsay.js";

renderLandingPage(document.querySelector("#app"), sirsay);
