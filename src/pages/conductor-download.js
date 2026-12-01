import "../styles/styles.css";
import { renderDownloadPage } from "../components/LandingPage/LandingPage.js";
import { conductor } from "../data/landingPages/conductor.js";

// The download page reuses the project's data: same theme, brand, footer and release snapshot.
renderDownloadPage(document.querySelector("#app"), {
  ...conductor,
  homeHref: "/conductor/",
  nav: [
    { label: "Overview", href: "/conductor/" },
    { label: "Activity", href: "#activity" },
  ],
  cta: { label: "View on GitHub", href: conductor.githubUrl },
});
