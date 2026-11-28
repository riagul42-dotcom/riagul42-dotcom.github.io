const { initializeDatabase, db } = require('../src/database');

initializeDatabase();
const products = db.prepare('SELECT COUNT(*) AS count FROM products').get().count;
const categories = db.prepare('SELECT category, COUNT(*) AS count FROM products GROUP BY category ORDER BY category').all();
console.log(`Database ready with ${products} products.`);
console.table(categories);
db.close();
