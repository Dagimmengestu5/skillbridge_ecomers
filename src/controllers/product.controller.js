const pool = require('../config/db');
const { success, error } = require('../utils/response');

exports.list = async (req, res) => {
    try {
        let { page = 1, limit = 10, search = '' } = req.query;
        const offset = (page - 1) * limit;
        
        // Search & Count Logic (Story 5 & 6)
        let countQuery = "SELECT COUNT(*) as total FROM products";
        let dataQuery = "SELECT id, name, price, stock, category, image_url FROM products";
        let params = [];

        if (search) {
            countQuery += " WHERE name LIKE ?";
            dataQuery += " WHERE name LIKE ?";
            params.push(`%${search}%`);
        }

        dataQuery += " LIMIT ? OFFSET ?";
        const [countRes] = await pool.execute(countQuery, params.length ? [params[0]] : []);
        const totalProducts = countRes[0].total;

        const [products] = await pool.execute(dataQuery, [...params, String(limit), String(offset)]);

        res.status(200).json({
            currentPage: Number(page),
            pageSize: products.length,
            totalPages: Math.ceil(totalProducts / limit),
            totalProducts,
            products
        });
    } catch (err) {
        error(res, err.message);
    }
};

exports.create = async (req, res) => {
    const { name, description, price, stock, category, image_url } = req.body;

    // Validation (Story 3)
    if (!name || name.length < 3) return error(res, "Invalid Name (min 3 chars)", [], 400);
    if (!description || description.length < 10) return error(res, "Invalid Description (min 10 chars)", [], 400);
    if (Number(price) <= 0) return error(res, "Price must be > 0", [], 400);
    if (Number(stock) < 0) return error(res, "Stock cannot be negative", [], 400);

    try {
        const [result] = await pool.execute(
            "INSERT INTO products (name, description, price, stock, category, image_url) VALUES (?,?,?,?,?,?)",
            [name, description, price, stock, category, image_url]
        );
        const [newProduct] = await pool.execute("SELECT * FROM products WHERE id = ?", [result.insertId]);
        res.status(201).json(newProduct[0]);
    } catch (err) {
        error(res, err.message);
    }
};

exports.getById = async (req, res) => {
    try {
        const [product] = await pool.execute("SELECT * FROM products WHERE id = ?", [req.params.id]);
        if (product.length === 0) return error(res, "Product not found", [], 404);
        res.status(200).json(product[0]);
    } catch (err) {
        error(res, err.message);
    }
};

exports.remove = async (req, res) => {
    try {
        const [result] = await pool.execute("DELETE FROM products WHERE id = ?", [req.params.id]);
        if (result.affectedRows === 0) return error(res, "Product not found", [], 404);
        success(res, "Product deleted successfully");
    } catch (err) {
        error(res, err.message);
    }
};
exports.update = async (req, res) => {
  try {
    const fields = Object.keys(req.body);
    if (!fields.length) return error(res, 'No fields to update');

    const values = Object.values(req.body);
    const setClause = fields.map(f => `${f} = ?`).join(', ');

    await pool.execute(
      `UPDATE products SET ${setClause} WHERE id = ?`,
      [...values, req.params.id]
    );

    success(res, 'Product updated successfully');
  } catch (err) {
    error(res, err.message);
  }
};
