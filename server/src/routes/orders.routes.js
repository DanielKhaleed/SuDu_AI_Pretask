const express = require('express');
const validate = require('../middleware/validate');
const {
  createOrderSchema,
  updateStatusSchema,
  listQuerySchema,
  idParamSchema,
} = require('../validation/orders.schema');

function createOrderRouter(controller) {
  const router = express.Router();

  router.get('/', validate(listQuerySchema, 'query'), controller.list);
  router.post('/', validate(createOrderSchema), controller.create);
  router.patch(
    '/:id',
    validate(idParamSchema, 'params'),
    validate(updateStatusSchema),
    controller.updateStatus
  );

  return router;
}

module.exports = { createOrderRouter };
