import "../styles/styles.css";
import { renderLandingPage } from "../components/LandingPage/LandingPage.js";
import { assetVault } from "../data/landingPages/asset-vault.js";

renderLandingPage(document.querySelector("#app"), assetVault);
