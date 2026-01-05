const express = require('express');
const router = express.Router();
const orderController = require('../controllers/order.controller');
const auth = require('../middleware/auth.middleware');

router.get('/history', (req, res) => {
    res.send(`
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>My Orders | Luxe Store</title>
    <script>
        if (!localStorage.getItem('token')) window.location.href = '/auth';
    </script>
    <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&display=swap" rel="stylesheet">
    <style>
        :root { --primary: #4f46e5; --bg: #f8fafc; --text-main: #0f172a; --text-muted: #64748b; }
        * { margin:0; padding:0; box-sizing:border-box; font-family: 'Plus Jakarta Sans', sans-serif; }
        body { background-color: var(--bg); color: var(--text-main); }
        nav { background: white; padding: 1rem 8%; display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #e2e8f0; position: sticky; top:0; z-index:100;}
        .logo { font-size: 1.5rem; font-weight: 800; color: var(--primary); text-decoration: none; }
        header { padding: 40px 8%; text-align: center; }
        .container { padding: 0 8% 80px; }
        
        /* Grid layout for order cards */
        .order-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 25px; }
        @media (max-width: 900px) { .order-grid { grid-template-columns: 1fr; } }

        .order-card { background: white; border-radius: 24px; padding: 25px; border: 1px solid #f1f5f9; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05); }
        .order-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 20px; border-bottom: 1px solid #f1f5f9; padding-bottom: 15px; }
        
        .status-badge { padding: 4px 12px; border-radius: 100px; font-size: 11px; font-weight: 700; text-transform: uppercase; background: #dcfce7; color: #166534; }
        
        /* Product Item Styles */
        .product-item { display: flex; align-items: center; gap: 15px; margin-bottom: 12px; padding: 10px; background: #fbfcfe; border-radius: 12px; }
        .product-img { width: 60px; height: 60px; object-fit: cover; border-radius: 8px; background: #eee; }
        .product-info { flex: 1; }
        .product-name { font-weight: 700; font-size: 14px; }
        .product-meta { font-size: 12px; color: var(--text-muted); }

        .order-footer { margin-top: 20px; display: flex; justify-content: space-between; align-items: center; }
        .order-total { font-size: 20px; font-weight: 800; color: var(--primary); }
        .btn-shop { background: var(--primary); color: white; padding: 10px 20px; border-radius: 12px; text-decoration: none; font-weight: 600; font-size: 14px; }
    </style>
</head>
<body>
    <nav>
        <a href="/products" class="logo">DAGI STORE</a>
        <a href="/products" class="btn-shop">← Back to Shop</a>
    </nav>
    <header>
        <h1>Order History</h1>
        <p style="color: var(--text-muted)">Tracking your style journey</p>
    </header>
    <div class="container">
        <div id="orderGrid" class="order-grid"></div>
    </div>
    <script>
        async function fetchHistory() {
            try {
                const res = await fetch('/orders', {
                    headers: { 'Authorization': 'Bearer ' + localStorage.getItem('token') }
                });
                const orders = await res.json();
                const grid = document.getElementById('orderGrid');
                
                if (!orders || orders.length === 0) {
                    grid.innerHTML = '<div style="grid-column: 1/-1; text-align: center; padding: 40px; background:white; border-radius:20px;">No orders yet. Start shopping!</div>';
                    return;
                }

                grid.innerHTML = orders.map(o => {
                    // Items are returned as a JSON array from the backend
                    const itemsHtml = o.items.map(item => \`
                        <div class="product-item">
                            <img src="\${item.image_url}" class="product-img" onerror="this.src='https://via.placeholder.com/60/f1f5f9/64748b?text=Product'">
                            <div class="product-info">
                                <div class="product-name">\${item.name}</div>
                                <div class="product-meta">Qty: \${item.quantity} × $\${parseFloat(item.price).toLocaleString()}</div>
                            </div>
                        </div>
                    \`).join('');

                    return \`
                        <div class="order-card">
                            <div class="order-header">
                                <div>
                                    <div class="order-id">ID: #\${o.order_id.slice(0,8).toUpperCase()}</div>
                                    <div style="font-size: 12px; color: var(--text-muted)">\${new Date(o.created_at).toLocaleString()}</div>
                                </div>
                                <span class="status-badge">\${o.status}</span>
                            </div>
                            
                            <div class="order-items-list">
                                \${itemsHtml}
                            </div>

                            <div class="order-footer">
                                <div style="font-size: 14px; font-weight: 600;">Total Amount</div>
                                <div class="order-total">$\${parseFloat(o.total_price).toLocaleString()}</div>
                            </div>
                        </div>
                    \`;
                }).join('');
            } catch (err) {
                console.error(err);
            }
        }
        fetchHistory();
    </script>
</body>
</html>
    `);
});

router.get('/', auth, orderController.getMyOrders);

module.exports = router;