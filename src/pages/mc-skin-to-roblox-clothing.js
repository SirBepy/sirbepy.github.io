import "../styles/styles.css";
import { renderLandingPage } from "../components/LandingPage/LandingPage.js";
import { mcSkinToRobloxClothing } from "../data/landingPages/mc-skin-to-roblox-clothing.js";

renderLandingPage(document.querySelector("#app"), mcSkinToRobloxClothing);
