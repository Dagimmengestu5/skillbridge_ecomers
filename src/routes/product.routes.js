const express = require('express');
const router = express.Router();
const productController = require('../controllers/product.controller');
const auth = require('../middleware/auth.middleware');
const role = require('../middleware/role.middleware');

router.get('/', (req, res) => {
    res.send(`
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>Luxe Store | Premium Collection</title>
    <script>
        (function() {
            if (!localStorage.getItem('token')) window.location.href = '/auth';
        })();
    </script>
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&display=swap" rel="stylesheet">
    <style>
        :root {
            --primary: #4f46e5; 
            --primary-hover: #4338ca;
            --bg: #f8fafc;
            --text-main: #0f172a; 
            --text-muted: #64748b; 
            --danger: #ef4444; 
            --success: #22c55e;
            --glass: rgba(255, 255, 255, 0.8);
            --admin-display: none;
        }

        * { margin:0; padding:0; box-sizing:border-box; font-family: 'Plus Jakarta Sans', sans-serif; }
        body { background-color: var(--bg); color: var(--text-main); visibility: hidden; transition: opacity 0.3s; }

        nav {
            background: var(--glass); backdrop-filter: blur(12px);
            padding: 1rem 8%; display: flex; justify-content: space-between; align-items: center;
            position: sticky; top: 0; z-index: 1000; border-bottom: 1px solid #e2e8f0;
        }
        .logo { font-size: 1.5rem; font-weight: 800; color: var(--primary); letter-spacing: -1px; text-decoration: none;}

        .nav-btns { display: flex; gap: 12px; align-items: center; }
        
        .btn-orders { 
            background: white; color: var(--text-main); padding: 10px 20px; 
            border-radius: 12px; border: 1px solid #e2e8f0; font-weight: 600; 
            cursor: pointer; text-decoration: none; font-size: 14px; transition: 0.2s;
        }
        .btn-orders:hover { background: #f1f5f9; }

        .btn-add { 
            background: linear-gradient(135deg, var(--primary) 0%, #7c3aed 100%);
            color: white; padding: 12px 24px; border-radius: 14px; font-weight: 700;
            border: none; cursor: pointer; display: var(--admin-display) !important;
        }

        .btn-logout { background: #fee2e2; color: var(--danger); padding: 10px 20px; border-radius: 12px; border: none; font-weight: 600; cursor: pointer; }

        header { padding: 40px 8% 20px; text-align: center; }
        .search-container { padding: 0 8% 40px; display: flex; justify-content: center; }
        .search-bar { width: 100%; max-width: 600px; padding: 18px 28px; border-radius: 100px; border: 1px solid #e2e8f0; outline: none; font-size: 16px;}

        .grid { 
            display: grid; 
            grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); 
            gap: 25px; 
            padding: 0 8% 80px; 
        }

        .card { background: white; border-radius: 24px; overflow: hidden; border: 1px solid #f1f5f9; position: relative; cursor: pointer; transition: 0.3s; display: flex; flex-direction: column; }
        .card:hover { transform: translateY(-8px); box-shadow: 0 20px 25px -5px rgba(0,0,0,0.1); }
        .card-img-box { height: 240px; background: #f1f5f9; overflow: hidden; }
        .card-img-box img { width: 100%; height: 100%; object-fit: cover; transition: 0.5s; }
        .card:hover .card-img-box img { transform: scale(1.1); }
        
        .card-body { padding: 20px; flex-grow: 1; }
        .card-cat { font-size: 10px; font-weight: 800; color: var(--primary); text-transform: uppercase; letter-spacing: 1px; }
        .card-title { font-size: 1.1rem; font-weight: 700; margin: 8px 0; color: var(--text-main); }
        .card-price { font-size: 1.2rem; font-weight: 800; color: var(--text-main); }

        .modal { display: none; position: fixed; inset: 0; background: rgba(15, 23, 42, 0.6); backdrop-filter: blur(8px); z-index: 2000; justify-content: center; align-items: center; padding: 20px; }
        .modal-content { background: white; padding: 40px; border-radius: 30px; width: 100%; max-width: 600px; position: relative; max-height: 90vh; overflow-y: auto; }
        .close-btn { position: absolute; top: 20px; right: 20px; cursor: pointer; font-size: 24px; color: var(--text-muted); }
        
        .detail-img { width: 100%; height: 300px; object-fit: cover; border-radius: 20px; margin-bottom: 25px; }
        .btn-submit { width: 100%; background: var(--primary); color: white; padding: 16px; border-radius: 16px; border: none; font-weight: 700; cursor: pointer; margin-top: 15px; font-size: 16px; transition: 0.3s; }
        .btn-submit:hover { background: var(--primary-hover); transform: translateY(-2px); }

        .admin-actions { position: absolute; top: 15px; right: 15px; display: var(--admin-display); gap: 8px; z-index: 10; }
        .action-btn { width: 35px; height: 35px; border-radius: 10px; border: none; color: white; cursor: pointer; display: flex; align-items: center; justify-content: center; font-size: 16px; }
    </style>
</head>
<body>

    <nav>
        <a href="/products" class="logo">DAGI STORE</a>
        <div class="nav-btns">
            <a href="/orders/history" class="btn-orders">📦 My Orders</a>
            <button id="adminAddBtn" class="btn-add" onclick="openAddModal()">+ Create Product</button>
            <button class="btn-logout" onclick="logout()">Logout</button>
        </div>
    </nav>

    <header>
        <h1>Our Full Collection</h1>
        <p style="color: var(--text-muted)">Discover premium items crafted for your lifestyle.</p>
    </header>

    <div class="search-container">
        <input type="text" class="search-bar" placeholder="Search across all products..." oninput="doSearch(this.value)">
    </div>

    <div id="productGrid" class="grid"></div>

    <div id="detailModal" class="modal">
        <div class="modal-content">
            <span class="close-btn" onclick="closeModal('detailModal')">✕</span>
            <div id="detailContent"></div>
        </div>
    </div>

    <div id="adminModal" class="modal">
        <div class="modal-content">
            <span class="close-btn" onclick="closeModal('adminModal')">✕</span>
            <h2 id="modalTitle" style="margin-bottom: 20px;">Product Editor</h2>
            <form id="productForm">
                <input type="hidden" id="editId">
                <div style="margin-bottom: 15px;">
                    <label style="display:block; font-size:12px; font-weight:700; margin-bottom:5px;">NAME</label>
                    <input type="text" id="name" style="width:100%; padding:12px; border-radius:10px; border:1px solid #e2e8f0;" required>
                </div>
                <div style="margin-bottom: 15px;">
                    <label style="display:block; font-size:12px; font-weight:700; margin-bottom:5px;">IMAGE URL</label>
                    <input type="url" id="image_url" style="width:100%; padding:12px; border-radius:10px; border:1px solid #e2e8f0;" required>
                </div>
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px; margin-bottom: 15px;">
                    <div>
                        <label style="display:block; font-size:12px; font-weight:700; margin-bottom:5px;">PRICE ($)</label>
                        <input type="number" id="price" step="0.01" style="width:100%; padding:12px; border-radius:10px; border:1px solid #e2e8f0;" required>
                    </div>
                    <div>
                        <label style="display:block; font-size:12px; font-weight:700; margin-bottom:5px;">STOCK</label>
                        <input type="number" id="stock" style="width:100%; padding:12px; border-radius:10px; border:1px solid #e2e8f0;" required>
                    </div>
                </div>
                <div style="margin-bottom: 15px;">
                    <label style="display:block; font-size:12px; font-weight:700; margin-bottom:5px;">CATEGORY</label>
                    <input type="text" id="category" style="width:100%; padding:12px; border-radius:10px; border:1px solid #e2e8f0;" required>
                </div>
                <div style="margin-bottom: 15px;">
                    <label style="display:block; font-size:12px; font-weight:700; margin-bottom:5px;">DESCRIPTION</label>
                    <textarea id="description" rows="3" style="width:100%; padding:12px; border-radius:10px; border:1px solid #e2e8f0;"></textarea>
                </div>
                <button type="submit" class="btn-submit">Save Product Changes</button>
            </form>
        </div>
    </div>

    <script>
        let userRole = null;

        document.addEventListener('DOMContentLoaded', () => {
            document.body.style.visibility = 'visible';
            const token = localStorage.getItem('token');
            if(token) {
                try {
                    const payload = JSON.parse(atob(token.split('.')[1]));
                    userRole = payload.role;
                    if (userRole === 'Admin') document.documentElement.style.setProperty('--admin-display', 'flex');
                } catch(e) { console.error("Token error"); }
            }
            loadProducts();
        });

        async function loadProducts(search = '') {
            // FIX: We pass limit=100 (or remove limit) to show all products on one page
            const res = await fetch(\`/products/api/list?limit=100&search=\${search}\`);
            const data = await res.json();
            const grid = document.getElementById('productGrid');
            
            if (!data.products || data.products.length === 0) {
                grid.innerHTML = '<p style="grid-column: 1/-1; text-align: center; padding: 50px; color: var(--text-muted);">No products found matching your search.</p>';
                return;
            }

            grid.innerHTML = data.products.map(p => \`
                <div class="card" onclick="openDetail('\${p.id}')">
                    <div class="admin-actions">
                        <button class="action-btn" style="background:var(--success)" onclick="event.stopPropagation(); openEditModal('\${p.id}')">✎</button>
                        <button class="action-btn" style="background:var(--danger)" onclick="event.stopPropagation(); handleDelete('\${p.id}')">✕</button>
                    </div>
                    <div class="card-img-box"><img src="\${p.image_url}" onerror="this.src='https://via.placeholder.com/300'"></div>
                    <div class="card-body">
                        <div class="card-cat">\${p.category}</div>
                        <div class="card-title">\${p.name}</div>
                        <div class="card-price">$\${parseFloat(p.price).toLocaleString()}</div>
                        <div style="font-size: 12px; color: \${p.stock > 0 ? 'var(--success)' : 'var(--danger)'}; margin-top: 10px; font-weight: 600;">
                            \${p.stock > 0 ? p.stock + ' in stock' : 'Out of Stock'}
                        </div>
                    </div>
                </div>
            \`).join('');
        }

        async function openDetail(id) {
            const res = await fetch(\`/products/\${id}\`);
            const p = await res.json();
            const content = document.getElementById('detailContent');
            content.innerHTML = \`
                <img src="\${p.image_url}" class="detail-img" onerror="this.src='https://via.placeholder.com/600'">
                <div class="card-cat">\${p.category}</div>
                <h2 style="font-size: 2rem; margin: 10px 0;">\${p.name}</h2>
                <p style="color:var(--primary); font-weight:800; font-size:28px; margin-bottom: 15px;">$\${parseFloat(p.price).toLocaleString()}</p>
                <p style="margin: 15px 0; color:var(--text-muted); line-height: 1.6;">\${p.description}</p>
                <div style="background: #f8fafc; padding: 15px; border-radius: 12px; margin: 20px 0; border: 1px solid #e2e8f0;">
                    <span style="font-weight: 700;">Availability:</span> \${p.stock > 0 ? p.stock + ' Units' : 'Out of Stock'}
                </div>
                <button class="btn-submit" \${p.stock <= 0 ? 'disabled style="background:#cbd5e1; cursor:not-allowed;"' : ''} onclick="handleAddToCart('\${p.id}')">
                    \${p.stock > 0 ? 'Add to Cart & Buy Now' : 'Currently Unavailable'}
                </button>
            \`;
            document.getElementById('detailModal').style.display = 'flex';
        }

        async function handleAddToCart(productId) {
            const token = localStorage.getItem('token');
            const orderData = [{ productId: productId, quantity: 1 }];

            try {
                const res = await fetch('/orders', {
                    method: 'POST',
                    headers: { 
                        'Content-Type': 'application/json',
                        'Authorization': 'Bearer ' + token 
                    },
                    body: JSON.stringify(orderData)
                });

                if (res.ok) {
                    alert('Success! Your order has been placed.');
                    window.location.href = '/orders/history';
                } else {
                    const err = await res.json();
                    alert('Error: ' + err.message);
                }
            } catch (e) {
                alert('Connection error. Please try again.');
            }
        }

        // Admin Edit Logic
        async function openEditModal(id) {
            const res = await fetch(\`/products/\${id}\`);
            const p = await res.json();
            document.getElementById('modalTitle').innerText = "Edit Product";
            document.getElementById('editId').value = p.id;
            document.getElementById('name').value = p.name;
            document.getElementById('image_url').value = p.image_url;
            document.getElementById('price').value = p.price;
            document.getElementById('stock').value = p.stock;
            document.getElementById('category').value = p.category;
            document.getElementById('description').value = p.description;
            document.getElementById('adminModal').style.display = 'flex';
        }

        document.getElementById('productForm').onsubmit = async (e) => {
            e.preventDefault();
            const id = document.getElementById('editId').value;
            const method = id ? 'PUT' : 'POST';
            const url = id ? \`/products/\${id}\` : '/products';

            const res = await fetch(url, {
                method: method,
                headers: { 
                    'Content-Type': 'application/json',
                    'Authorization': 'Bearer ' + localStorage.getItem('token')
                },
                body: JSON.stringify({
                    name: document.getElementById('name').value,
                    image_url: document.getElementById('image_url').value,
                    price: document.getElementById('price').value,
                    stock: document.getElementById('stock').value,
                    category: document.getElementById('category').value,
                    description: document.getElementById('description').value
                })
            });

            if(res.ok) { closeModal('adminModal'); loadProducts(); }
            else { const err = await res.json(); alert(err.message); }
        };

        async function handleDelete(id) {
            if(!confirm('Are you sure you want to delete this product?')) return;
            await fetch(\`/products/\${id}\`, {
                method: 'DELETE',
                headers: { 'Authorization': 'Bearer ' + localStorage.getItem('token') }
            });
            loadProducts();
        }

        function openAddModal() {
            document.getElementById('modalTitle').innerText = "Create New Product";
            document.getElementById('productForm').reset();
            document.getElementById('editId').value = "";
            document.getElementById('adminModal').style.display = 'flex';
        }

        function closeModal(id) { document.getElementById(id).style.display = 'none'; }
        function logout() { localStorage.clear(); window.location.href = '/auth'; }
        
        let sTimer;
        function doSearch(val) {
            clearTimeout(sTimer);
            sTimer = setTimeout(() => loadProducts(val), 400);
        }
    </script>
</body>
</html>
    `);
});

// API Routes
router.get('/api/list', productController.list);
router.get('/:id', productController.getById);
router.post('/', auth, role('Admin'), productController.create);
router.put('/:id', auth, role('Admin'), productController.update);
router.delete('/:id', auth, role('Admin'), productController.remove);

module.exports = router;