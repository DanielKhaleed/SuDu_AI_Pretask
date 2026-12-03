/**
 * Data-access layer. The only module that knows about SQL.
 * Swapping SQLite for Postgres means re-implementing this interface only.
 */
function toOrder(row) {
  return row && {
    id: row.id,
    productName: row.product_name,
    quantity: row.quantity,
    status: row.status,
    dueDate: row.due_date,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function createOrderRepository(db) {
  const stmts = {
    list: db.prepare(
      `SELECT * FROM orders
       WHERE (@status IS NULL OR status = @status)
       ORDER BY due_date ASC, id ASC
       LIMIT @limit OFFSET @offset`
    ),
    count: db.prepare(
      'SELECT COUNT(*) AS total FROM orders WHERE (@status IS NULL OR status = @status)'
    ),
    findById: db.prepare('SELECT * FROM orders WHERE id = ?'),
    insert: db.prepare(
      `INSERT INTO orders (product_name, quantity, due_date)
       VALUES (@productName, @quantity, @dueDate)`
    ),
    updateStatus: db.prepare(
      `UPDATE orders SET status = @status, updated_at = datetime('now') WHERE id = @id`
    ),
  };

  return {
    list({ limit, offset, status = null }) {
      return stmts.list.all({ limit, offset, status }).map(toOrder);
    },
    count({ status = null } = {}) {
      return stmts.count.get({ status }).total;
    },
    findById(id) {
      return toOrder(stmts.findById.get(id));
    },
    create({ productName, quantity, dueDate }) {
      const { lastInsertRowid } = stmts.insert.run({ productName, quantity, dueDate });
      return this.findById(lastInsertRowid);
    },
    updateStatus(id, status) {
      stmts.updateStatus.run({ id, status });
      return this.findById(id);
    },
  };
}

module.exports = { createOrderRepository };
