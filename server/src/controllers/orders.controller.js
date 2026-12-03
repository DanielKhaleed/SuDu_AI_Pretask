/** HTTP adapter: translates requests into service calls. No business logic here. */
function createOrderController(service) {
  return {
    list(req, res) {
      res.json(service.listOrders(req.valid.query));
    },
    create(req, res) {
      const order = service.createOrder(req.valid.body);
      res.status(201).location(`/api/orders/${order.id}`).json({ data: order });
    },
    updateStatus(req, res) {
      const order = service.updateStatus(req.valid.params.id, req.valid.body.status);
      res.json({ data: order });
    },
  };
}

module.exports = { createOrderController };
