// In-memory store — no PostgreSQL needed
const data = {
  users: [
    {
      id: 1,
      name: 'Admin',
      email: 'admin@canteen.com',
      // password = "password"
      password: '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',
      role: 'admin',
      phone: null,
    },
  ],
  categories: [
    { id: 1, name: 'All', icon: '🍽️' },
    { id: 2, name: 'Rice & Meals', icon: '🍚' },
    { id: 3, name: 'Snacks', icon: '🥪' },
    { id: 4, name: 'Beverages', icon: '☕' },
    { id: 5, name: 'Desserts', icon: '🍮' },
    { id: 6, name: 'South Indian', icon: '🫓' },
  ],
  menuItems: [
    { id: 1,  name: 'Veg Meals',       description: 'Rice, sambar, rasam, 2 curries, papad',          price: 60,  category_id: 2, image_url: null, is_available: true,  prep_time: 10, is_veg: true  },
    { id: 2,  name: 'Chicken Biryani', description: 'Fragrant basmati rice with spiced chicken',       price: 120, category_id: 2, image_url: null, is_available: true,  prep_time: 20, is_veg: false },
    { id: 3,  name: 'Masala Dosa',     description: 'Crispy dosa with spiced potato filling',          price: 45,  category_id: 6, image_url: null, is_available: true,  prep_time: 8,  is_veg: true  },
    { id: 4,  name: 'Idli Sambar',     description: '3 soft idlis with sambar and coconut chutney',   price: 35,  category_id: 6, image_url: null, is_available: true,  prep_time: 5,  is_veg: true  },
    { id: 5,  name: 'Vada',            description: '2 crispy medu vadas with sambar',                price: 30,  category_id: 6, image_url: null, is_available: true,  prep_time: 6,  is_veg: true  },
    { id: 6,  name: 'Samosa',          description: '2 crispy samosas with mint chutney',             price: 25,  category_id: 3, image_url: null, is_available: true,  prep_time: 3,  is_veg: true  },
    { id: 7,  name: 'Bread Omelette',  description: 'Egg omelette with toasted bread',                price: 40,  category_id: 3, image_url: null, is_available: false, prep_time: 7,  is_veg: false },
    { id: 8,  name: 'Filter Coffee',   description: 'Traditional South Indian filter coffee',         price: 20,  category_id: 4, image_url: null, is_available: true,  prep_time: 3,  is_veg: true  },
    { id: 9,  name: 'Masala Chai',     description: 'Ginger spiced tea with milk',                    price: 15,  category_id: 4, image_url: null, is_available: true,  prep_time: 3,  is_veg: true  },
    { id: 10, name: 'Badam Milk',      description: 'Chilled almond flavoured milk',                  price: 30,  category_id: 4, image_url: null, is_available: true,  prep_time: 2,  is_veg: true  },
    { id: 11, name: 'Gulab Jamun',     description: '2 pieces warm gulab jamun',                      price: 25,  category_id: 5, image_url: null, is_available: true,  prep_time: 2,  is_veg: true  },
    { id: 12, name: 'Kheer',           description: 'Creamy rice pudding with cardamom',              price: 35,  category_id: 5, image_url: null, is_available: true,  prep_time: 2,  is_veg: true  },
  ],
  orders: [],
  orderItems: [],
  nextId: { users: 2, orders: 1, orderItems: 1, menuItems: 13 },
};

const initDB = async () => {
  console.log('✅ Using in-memory store — no database needed');
};

module.exports = { data, initDB };