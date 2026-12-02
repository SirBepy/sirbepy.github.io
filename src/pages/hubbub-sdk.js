import "../styles/styles.css";
import { renderDocPage } from "../components/LandingPage/LandingPage.js";
import { hubbub } from "../data/landingPages/hubbub.js";

// The SDK guide reuses the project's data: same theme, brand and footer.
renderDocPage(document.querySelector("#app"), { ...hubbub, homeHref: "/hubbub/" });
