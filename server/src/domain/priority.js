const MS_PER_DAY = 24 * 60 * 60 * 1000;
const URGENCY_WINDOW_DAYS = 30; // due dates further out than this get zero urgency
const VOLUME_CAP = 1000;        // quantities at or above this get full volume weight
const URGENCY_WEIGHT = 0.7;
const VOLUME_WEIGHT = 0.3;

/**
 * Mock "AI" priority score, 0-100. Closer due date and higher quantity => higher score.
 * Completed orders always score 0. Pure function so it is trivial to unit test
 * and to replace later with a real model behind the same signature.
 */
function computePriorityScore({ quantity, dueDate, status }, now = new Date()) {
  if (status === 'Completed') return 0;

  const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  const daysLeft = (Date.parse(`${dueDate}T00:00:00Z`) - today) / MS_PER_DAY;

  const urgency = daysLeft <= 0 ? 1 : Math.max(0, 1 - daysLeft / URGENCY_WINDOW_DAYS);
  const volume = Math.min(quantity / VOLUME_CAP, 1);

  return Math.round(100 * (URGENCY_WEIGHT * urgency + VOLUME_WEIGHT * volume));
}

module.exports = { computePriorityScore };
