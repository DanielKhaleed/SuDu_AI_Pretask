const { createDb } = require('./index');

function isoDaysFromNow(days) {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

const samples = [
  { productName: 'Steel Bracket A-12', quantity: 500, status: 'Pending', dueDate: isoDaysFromNow(3) },
  { productName: 'Aluminium Housing X', quantity: 120, status: 'In Progress', dueDate: isoDaysFromNow(7) },
  { productName: 'Hydraulic Valve V2', quantity: 40, status: 'Pending', dueDate: isoDaysFromNow(14) },
  { productName: 'Control Panel CP-9', quantity: 15, status: 'Completed', dueDate: isoDaysFromNow(-2) },
  { productName: 'Rubber Gasket 30mm', quantity: 2000, status: 'Pending', dueDate: isoDaysFromNow(1) },
];

const db = createDb();

const count = db.prepare('SELECT COUNT(*) as n FROM orders').get().n;
if (count > 0) {
  console.log(`Database already has ${count} orders — skipping seed.`);
  db.close();
  process.exit(0);
}

const insert = db.prepare(
  `INSERT INTO orders (product_name, quantity, status, due_date)
   VALUES (@productName, @quantity, @status, @dueDate)`
);
db.transaction((rows) => rows.forEach((r) => insert.run(r)))(samples);

console.log(`Seeded ${samples.length} orders.`);
db.close();
