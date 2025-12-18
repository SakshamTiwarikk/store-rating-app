const express = require('express');
const router = express.Router();
const db = require('../config/db');
const { auth, isStoreOwner } = require('../middleware/auth');

// Apply auth and isStoreOwner to all routes
router.use(auth, isStoreOwner);

// Get Store Dashboard
router.get('/dashboard', async (req, res) => {
  try {
    const storeId = req.user.storeId;

    if (!storeId) {
      return res.status(404).json({ message: 'No store associated with this account' });
    }

    // Get average rating
    const [avgRating] = await db.query(
      'SELECT COALESCE(AVG(rating), 0) as averageRating, COUNT(*) as totalRatings FROM ratings WHERE store_id = ?',
      [storeId]
    );

    // Get users who rated
    const [raters] = await db.query(
      `SELECT u.id, u.name, u.email, u.address, r.rating, r.created_at
       FROM ratings r
       JOIN users u ON r.user_id = u.id
       WHERE r.store_id = ?
       ORDER BY r.created_at DESC`,
      [storeId]
    );

    res.json({
      averageRating: avgRating[0].averageRating,
      totalRatings: avgRating[0].totalRatings,
      raters: raters
    });
  } catch (error) {
    console.error('Store owner dashboard error:', error);
    res.status(500).json({ message: 'Server error fetching dashboard data' });
  }
});

module.exports = router;