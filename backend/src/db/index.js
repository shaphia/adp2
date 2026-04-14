const { Pool } = require('pg');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
});

const initDB = async () => {
  const client = await pool.connect();
  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(150) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        role VARCHAR(10) DEFAULT 'student' CHECK (role IN ('student', 'admin')),
        phone VARCHAR(15),
        created_at TIMESTAMP DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS categories (
        id SERIAL PRIMARY KEY,
        name VARCHAR(80) NOT NULL,
        icon VARCHAR(10),
        created_at TIMESTAMP DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS menu_items (
        id SERIAL PRIMARY KEY,
        name VARCHAR(150) NOT NULL,
        description TEXT,
        price NUMERIC(8,2) NOT NULL,
        category_id INTEGER REFERENCES categories(id) ON DELETE SET NULL,
        image_url TEXT,
        is_available BOOLEAN DEFAULT TRUE,
        prep_time INTEGER DEFAULT 10,
        is_veg BOOLEAN DEFAULT TRUE,
        created_at TIMESTAMP DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS orders (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending','confirmed','preparing','ready','completed','cancelled')),
        total_amount NUMERIC(10,2) NOT NULL,
        payment_method VARCHAR(20) DEFAULT 'cash' CHECK (payment_method IN ('cash','upi','card','online')),
        payment_status VARCHAR(20) DEFAULT 'pending' CHECK (payment_status IN ('pending','paid','failed')),
        estimated_time INTEGER DEFAULT 15,
        pickup_time TIMESTAMP,
        notes TEXT,
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS order_items (
        id SERIAL PRIMARY KEY,
        order_id INTEGER REFERENCES orders(id) ON DELETE CASCADE,
        menu_item_id INTEGER REFERENCES menu_items(id) ON DELETE SET NULL,
        quantity INTEGER NOT NULL CHECK (quantity > 0),
        unit_price NUMERIC(8,2) NOT NULL,
        subtotal NUMERIC(10,2) NOT NULL
      );

      INSERT INTO categories (name, icon) VALUES
        ('All', '🍽️'),
        ('Rice & Meals', '🍚'),
        ('Snacks', '🥪'),
        ('Beverages', '☕'),
        ('Desserts', '🍮'),
        ('South Indian', '🫓')
      ON CONFLICT DO NOTHING;

      INSERT INTO users (name, email, password, role) VALUES
        ('Admin', 'admin@canteen.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'admin')
      ON CONFLICT DO NOTHING;

      INSERT INTO menu_items (name, description, price, category_id, is_available, prep_time, is_veg) VALUES
        ('Veg Meals', 'Rice, sambar, rasam, 2 curries, papad', 60.00, 2, TRUE, 10, TRUE),
        ('Chicken Biryani', 'Fragrant basmati rice with spiced chicken', 120.00, 2, TRUE, 20, FALSE),
        ('Masala Dosa', 'Crispy dosa with spiced potato filling & chutneys', 45.00, 6, TRUE, 8, TRUE),
        ('Idli Sambar', '3 soft idlis with sambar and coconut chutney', 35.00, 6, TRUE, 5, TRUE),
        ('Vada', '2 crispy medu vadas with sambar', 30.00, 6, TRUE, 6, TRUE),
        ('Samosa', '2 crispy samosas with mint chutney', 25.00, 3, TRUE, 3, TRUE),
        ('Bread Omelette', 'Egg omelette with toasted bread', 40.00, 3, FALSE, 7, FALSE),
        ('Filter Coffee', 'Traditional South Indian filter coffee', 20.00, 4, TRUE, 3, TRUE),
        ('Masala Chai', 'Ginger spiced tea with milk', 15.00, 4, TRUE, 3, TRUE),
        ('Badam Milk', 'Chilled almond flavoured milk', 30.00, 4, TRUE, 2, TRUE),
        ('Gulab Jamun', '2 pieces warm gulab jamun', 25.00, 5, TRUE, 2, TRUE),
        ('Kheer', 'Creamy rice pudding with cardamom', 35.00, 5, TRUE, 2, TRUE)
      ON CONFLICT DO NOTHING;
    `);
    console.log('✅ Database initialized successfully');
  } catch (err) {
    console.error('❌ Database init error:', err.message);
  } finally {
    client.release();
  }
};

module.exports = { pool, initDB };
