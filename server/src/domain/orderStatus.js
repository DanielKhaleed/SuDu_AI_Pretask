const ORDER_STATUSES = Object.freeze(['Pending', 'In Progress', 'Completed']);

/** Allowed status transitions. Completed is terminal. */
const TRANSITIONS = Object.freeze({
  Pending: ['In Progress'],
  'In Progress': ['Pending', 'Completed'],
  Completed: [],
});

function canTransition(from, to) {
  return (TRANSITIONS[from] || []).includes(to);
}

module.exports = { ORDER_STATUSES, TRANSITIONS, canTransition };
