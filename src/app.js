const express = require('express');
const cors = require('cors');

// In your main app file (app.js or server.js)
const path = require('path');

const authRoutes = require('./routes/auth.routes');
const productRoutes = require('./routes/product.routes');
const orderRoutes = require('./routes/order.routes');
const errorMiddleware = require('./middleware/error.middleware');

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static('public'));
app.use(express.static(path.join(__dirname, 'public')));

/* ===========================
   PREMIUM LIGHT HOME PAGE
   =========================== */
app.get('/', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Dagi | Store</title>
      <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&display=swap" rel="stylesheet">
      <style>
        :root {
          --primary: #4f46e5;
          --text-main: #18181b;
          --text-muted: #71717a;
          --bg: #ffffff;
          --card-bg: #ffffff;
          --border: #f4f4f5;
        }

        * { margin: 0; padding: 0; box-sizing: border-box; font-family: 'Plus Jakarta Sans', sans-serif; }
        
        body { background-color: var(--bg); color: var(--text-main); line-height: 1.6; }

        /* Elegant Sticky Navbar */
        nav {
          position: fixed; top: 0; width: 100%; z-index: 1000;
          padding: 15px 8%; display: flex; justify-content: space-between; align-items: center;
          background: rgba(255, 255, 255, 0.8); backdrop-filter: blur(20px);
          border-bottom: 1px solid var(--border);
        }
        .logo { font-size: 1.4rem; font-weight: 800; color: var(--text-main); text-decoration: none; letter-spacing: -0.5px; }
        .logo span { color: var(--primary); }
        
        .nav-links a { color: var(--text-main); text-decoration: none; font-weight: 600; font-size: 0.9rem; margin-left: 25px; transition: 0.2s; }
        .nav-links a:hover { color: var(--primary); }
        
        .btn-auth { 
            background: var(--text-main); color: #fff !important; 
            padding: 10px 22px; border-radius: 12px; font-size: 0.85rem;
        }

        /* Hero Section */
        .hero {
          padding: 160px 8% 100px;
          background: radial-gradient(circle at 80% 20%, #eef2ff 0%, transparent 40%);
          text-align: center;
        }
        .hero-badge {
          display: inline-block; padding: 6px 16px; background: #eef2ff; color: var(--primary);
          border-radius: 100px; font-size: 0.75rem; font-weight: 700; margin-bottom: 20px;
        }
        .hero h1 { font-size: clamp(2.5rem, 6vw, 4.5rem); font-weight: 800; letter-spacing: -2px; line-height: 1.1; margin-bottom: 24px; }
        .hero p { color: var(--text-muted); font-size: 1.1rem; max-width: 600px; margin: 0 auto; }

        /* Product Grid */
        .container { max-width: 1300px; margin: 0 auto; padding: 60px 8%; }
        .grid-header { display: flex; justify-content: space-between; align-items: flex-end; margin-bottom: 40px; }
        .grid-header h2 { font-size: 1.8rem; font-weight: 800; letter-spacing: -0.5px; }

        .product-grid {
          display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 32px;
        }

        .product-card {
          background: var(--card-bg); border-radius: 20px; transition: all 0.4s ease;
          position: relative; cursor: pointer;
        }
        .product-card:hover { transform: translateY(-8px); }
        
        .img-box {
          width: 100%; aspect-ratio: 1/1; background: #f8f8f8; border-radius: 20px;
          overflow: hidden; margin-bottom: 15px; border: 1px solid var(--border);
        }
        .img-box img { width: 100%; height: 100%; object-fit: contain; padding: 20px; transition: 0.5s; }
        .product-card:hover .img-box img { transform: scale(1.08); }

        .p-cat { font-size: 0.7rem; font-weight: 700; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px; }
        .p-name { font-size: 1.1rem; font-weight: 700; color: var(--text-main); margin-bottom: 6px; }
        .p-price { font-size: 1.2rem; font-weight: 800; color: var(--primary); }
        
        .btn-view {
          margin-top: 15px; width: 100%; padding: 12px; border-radius: 12px; border: 1px solid var(--border);
          background: transparent; color: var(--text-main); font-weight: 700; font-size: 0.9rem;
          cursor: pointer; transition: 0.3s;
        }
        .product-card:hover .btn-view { background: var(--text-main); color: #fff; border-color: var(--text-main); }

        footer { padding: 60px 8%; text-align: center; border-top: 1px solid var(--border); color: var(--text-muted); font-size: 0.9rem; }
      </style>
    </head>
    <body>

      <nav>
        <a href="/" class="logo">DAGI<span>STORE</span></a>
        <div class="nav-links" id="navLinks">
          </div>
      </nav>

      <section class="hero">
        <div class="hero-badge">2026 WINTER COLLECTION</div>
        <h1>Hardware for the <br> Modern Professional.</h1>
        <p>Curated high-performance computing components with industry-leading reliability and design.</p>
      </section>

      <div class="container">
        <div class="grid-header">
          <h2>Featured Products</h2>
        </div>
        <div id="productGrid" class="product-grid">
          </div>
      </div>

      <footer>
        <p>© 2026 DagiStore Systems Inc. All Rights Reserved.</p>
      </footer>

      <script>
        document.addEventListener('DOMContentLoaded', () => {
          updateUI();
          fetchItems();
        });

        function updateUI() {
          const links = document.getElementById('navLinks');
          const token = localStorage.getItem('token');
          if (token) {
            links.innerHTML = \`
              <a href="/orders/history">My Orders</a>
              <a href="/products" class="btn-auth">Dashboard</a>
            \`;
          } else {
            links.innerHTML = \`<a href="/auth" class="btn-auth">Sign In</a>\`;
          }
        }

        async function fetchItems() {
          try {
            const res = await fetch('/products/api/list');
            const data = await res.json();
            const grid = document.getElementById('productGrid');
            
            // Randomize product display
            const list = data.products.sort(() => 0.5 - Math.random());

            grid.innerHTML = list.map(p => \`
              <div class="product-card" onclick="handleDetail('\${p.id}')">
                <div class="img-box">
                  <img src="\${p.image_url}" onerror="this.src='https://via.placeholder.com/400?text=Hardware'">
                </div>
                <div class="p-cat">\${p.category}</div>
                <div class="p-name">\${p.name}</div>
                <div class="p-price">$\${parseFloat(p.price).toLocaleString()}</div>
                <button class="btn-view">View Specs</button>
              </div>
            \`).join('');
          } catch (err) {
            console.error("Error fetching products:", err);
          }
        }

        function handleDetail(id) {
          const token = localStorage.getItem('token');
          if (!token) {
            // Immediate silent redirect to auth
            window.location.href = '/auth?productId=' + id;
          } else {
            // Logged in: go to products page and trigger detail view
            window.location.href = '/products?view=' + id;
          }
        }
      </script>
    </body>
    </html>
  `);
});

app.use('/auth', authRoutes);
app.use('/products', productRoutes);
app.use('/orders', orderRoutes);
app.use(errorMiddleware);

module.exports = app;