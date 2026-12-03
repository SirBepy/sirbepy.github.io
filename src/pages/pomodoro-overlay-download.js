import "../styles/styles.css";
import { renderDownloadPage } from "../components/LandingPage/LandingPage.js";
import { pomodoroOverlay } from "../data/landingPages/pomodoro-overlay.js";

// The download page reuses the project's data: same theme, brand, footer and release snapshot.
renderDownloadPage(document.querySelector("#app"), {
  ...pomodoroOverlay,
  homeHref: "/pomodoro-overlay/",
  nav: pomodoroOverlay.downloadPage.nav,
  cta: pomodoroOverlay.downloadPage.cta,
});
