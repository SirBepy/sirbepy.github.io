// A project nobody has committed to for this long is called stable instead of active.
export const STABLE_AFTER_DAYS = 30;

const DAY_MS = 24 * 3600 * 1000;

// The one-line note under the activity numbers. It is worked out from the last commit's date each
// time the page loads, so a snapshot that has aged still says the right thing.
export function activityStatus(lastCommit, now = Date.now()) {
  if (!lastCommit) return null;
  const days = (now - new Date(lastCommit).getTime()) / DAY_MS;
  // A missing or unreadable date says nothing about the project, so no note is shown.
  if (!Number.isFinite(days)) return null;
  return days > STABLE_AFTER_DAYS
    ? { stable: true, text: "Currently stable, not actively worked on." }
    : { stable: false, text: "Actively worked on." };
}
