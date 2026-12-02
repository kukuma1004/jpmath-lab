export const officialEvent = Object.freeze({
  vehicle: 'model-3',
  laps: 2,
  board: 'apexCircuitRankedWeeklyV1/weeks'
});

const firstWeek = Date.parse('2026-12-02T00:00:00+09:00');
const weekDuration = 7 * 24 * 60 * 60 * 1000;
const rotation = ['sunset', 'summit', 'metro', 'frost', 'redrock', 'windway', 'foundry'];
export const officialSubmissionGrace = 10 * 60 * 1000;

export function getOfficialRound(now = Date.now()) {
  const week = Math.max(0, Math.floor((now - firstWeek) / weekDuration));
  const start = firstWeek + week * weekDuration;
  return { week, course: rotation[week % rotation.length], start, end: start + weekDuration };
}
