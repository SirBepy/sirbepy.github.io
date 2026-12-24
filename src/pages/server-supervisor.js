import "../styles/styles.css";
import { renderLandingPage } from "../components/LandingPage/LandingPage.js";
import { serverSupervisor } from "../data/landingPages/server-supervisor.js";

renderLandingPage(document.querySelector("#app"), serverSupervisor);
