// A commits-per-week chart of a few busy weeks looks thin rather than impressive, so it only
// shows when at least this many of the weeks have commits.
export const MIN_CHART_WEEKS = 7;

export const showCommitChart = (weekly) => weekly.filter((n) => n > 0).length >= MIN_CHART_WEEKS;
