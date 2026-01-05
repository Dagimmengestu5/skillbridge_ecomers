const db = require('../config/db'); 
const { v4: uuidv4 } = require('uuid');

exports.placeOrder = async (req, res) => {
    // 1. Safety Check: Ensure user is authenticated and ID exists
    if (!req.user || !req.user.id) {
        return res.status(401).json({ message: "User not authenticated or ID missing" });
    }

    const userId = req.user.id; 
    const items = req.body; 

    // 2. Safety Check: Ensure items were sent
    if (!items || !Array.isArray(items) || items.length === 0) {
        return res.status(400).json({ message: "No items provided for the order" });
    }
    
    const connection = await db.getConnection();

    try {
        await connection.beginTransaction();
        
        let totalOrderPrice = 0;
        const orderId = uuidv4();

        // STEP 1: Insert Parent Order
        // Using columns: id, user_id, total_price, status
        await connection.execute(
            'INSERT INTO orders (id, user_id, total_price, status) VALUES (?, ?, ?, ?)',
            [orderId, userId, 0, 'pending']
        );

        // STEP 2: Process Items
        for (let item of items) {
            // Check if productId is missing
            if(!item.productId) throw new Error("Missing productId in request");

            const [products] = await connection.execute(
                'SELECT id, name, price, stock FROM products WHERE id = ? FOR UPDATE', 
                [item.productId]
            );

            if (products.length === 0) {
                throw new Error(`Product not found`);
            }

            const product = products[0];

            if (product.stock < item.quantity) {
                throw new Error(`Insufficient stock for \${product.name}`);
            }

            const itemTotal = product.price * item.quantity;
            totalOrderPrice += itemTotal;

            // Update Stock
            await connection.execute(
                'UPDATE products SET stock = stock - ? WHERE id = ?',
                [item.quantity, item.productId]
            );

            // Insert Item (Using your column name 'price')
            await connection.execute(
                'INSERT INTO order_items (id, order_id, product_id, quantity, price) VALUES (?, ?, ?, ?, ?)',
                [uuidv4(), orderId, item.productId, item.quantity, product.price]
            );
        }

        // STEP 3: Finalize Price
        await connection.execute(
            'UPDATE orders SET total_price = ? WHERE id = ?',
            [totalOrderPrice, orderId]
        );

        await connection.commit();
        res.status(201).json({ order_id: orderId, total_price: totalOrderPrice });

    } catch (error) {
        await connection.rollback();
        console.error("Order Transaction Error:", error.message);
        res.status(400).json({ message: error.message || 'Order placement failed' });
    } finally {
        connection.release();
    }
};

exports.getMyOrders = async (req, res) => {
    try {
        if (!req.user || !req.user.id) {
            return res.status(401).json({ message: 'User ID missing' });
        }

        // This query joins orders, order_items, and products to get full info
        const query = `
            SELECT 
                o.id AS order_id, 
                o.total_price, 
                o.status, 
                o.created_at,
                JSON_ARRAYAGG(
                    JSON_OBJECT(
                        'name', p.name,
                        'image_url', p.image_url,
                        'quantity', oi.quantity,
                        'price', oi.price
                    )
                ) AS items
            FROM orders o
            JOIN order_items oi ON o.id = oi.order_id
            JOIN products p ON oi.product_id = p.id
            WHERE o.user_id = ?
            GROUP BY o.id
            ORDER BY o.created_at DESC
        `;

        const [orders] = await db.execute(query, [req.user.id]);
        res.status(200).json(orders);
    } catch (error) {
        console.error("Fetch Orders Error:", error);
        res.status(500).json({ message: 'Error retrieving order history' });
    }
};