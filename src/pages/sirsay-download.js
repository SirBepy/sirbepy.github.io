import "../styles/styles.css";
import { renderDownloadPage } from "../components/LandingPage/LandingPage.js";
import { sirsay } from "../data/landingPages/sirsay.js";

// The download page reuses the project's data: same theme, brand, footer and release snapshot.
renderDownloadPage(document.querySelector("#app"), {
  ...sirsay,
  homeHref: "/sirsay/",
  nav: sirsay.downloadPage.nav,
  cta: sirsay.downloadPage.cta,
});
