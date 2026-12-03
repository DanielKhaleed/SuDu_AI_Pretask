const AppError = require('../utils/AppError');
const { canTransition, TRANSITIONS } = require('../domain/orderStatus');
const { computePriorityScore } = require('../domain/priority');

/** Business rules live here; no HTTP and no SQL. */
function createOrderService(repo, { now = () => new Date() } = {}) {
  const withPriority = (order) => ({
    ...order,
    priorityScore: computePriorityScore(order, now()),
  });

  return {
    listOrders({ limit, offset, status }) {
      const data = repo.list({ limit, offset, status }).map(withPriority);
      const total = repo.count({ status });
      return { data, pagination: { limit, offset, total } };
    },

    createOrder(input) {
      return withPriority(repo.create(input));
    },

    updateStatus(id, nextStatus) {
      const order = repo.findById(id);
      if (!order) throw AppError.notFound(`Order ${id} not found`);

      if (order.status === nextStatus) return withPriority(order);

      if (!canTransition(order.status, nextStatus)) {
        const allowed = TRANSITIONS[order.status].join(', ') || 'none';
        throw AppError.conflict(
          `Cannot change status from "${order.status}" to "${nextStatus}". Allowed: ${allowed}`
        );
      }
      return withPriority(repo.updateStatus(id, nextStatus));
    },
  };
}

module.exports = { createOrderService };
