const jwt = require('jsonwebtoken');

module.exports = (req, res, next) => {
    try {
        const token = req.headers.authorization.split(' ')[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        
        // IMPORTANT: Make sure 'id' matches what you put in the token during login
        req.user = { id: decoded.id, role: decoded.role }; 
        next();
    } catch (error) {
        res.status(401).json({ message: 'Authentication failed' });
    }
};