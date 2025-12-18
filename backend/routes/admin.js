const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const db = require('../config/db');
const { auth, isAdmin } = require('../middleware/auth');
const { validateSignup, validateStore } = require('../middleware/validators');

// Apply auth and isAdmin to all routes
router.use(auth, isAdmin);

// Dashboard Statistics
router.get('/dashboard', async (req, res) => {
  try {
    const [userCount] = await db.query('SELECT COUNT(*) as count FROM users');
    const [storeCount] = await db.query('SELECT COUNT(*) as count FROM stores');
    const [ratingCount] = await db.query('SELECT COUNT(*) as count FROM ratings');

    res.json({
      totalUsers: userCount[0].count,
      totalStores: storeCount[0].count,
      totalRatings: ratingCount[0].count
    });
  } catch (error) {
    console.error('Dashboard error:', error);
    res.status(500).json({ message: 'Server error fetching dashboard data' });
  }
});

// Add User
router.post('/users', validateSignup, async (req, res) => {
  try {
    const { name, email, password, address, role } = req.body;

    // Check if user exists
    const [existingUser] = await db.query('SELECT id FROM users WHERE email = ?', [email]);
    
    if (existingUser.length > 0) {
      return res.status(400).json({ message: 'Email already registered' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Insert user
    const [result] = await db.query(
      'INSERT INTO users (name, email, password, address, role) VALUES (?, ?, ?, ?, ?)',
      [name, email, hashedPassword, address, role || 'user']
    );

    res.status(201).json({ 
      message: 'User added successfully',
      userId: result.insertId 
    });
  } catch (error) {
    console.error('Add user error:', error);
    res.status(500).json({ message: 'Server error adding user' });
  }
});

// Get All Users
router.get('/users', async (req, res) => {
  try {
    const { search, role, sortBy = 'name', sortOrder = 'ASC' } = req.query;
    
    let query = `
      SELECT u.id, u.name, u.email, u.address, u.role, u.store_id,
             COALESCE(AVG(r.rating), 0) as rating
      FROM users u
      LEFT JOIN stores s ON u.store_id = s.id
      LEFT JOIN ratings r ON s.id = r.store_id
      WHERE 1=1
    `;
    const params = [];

    if (search) {
      query += ' AND (u.name LIKE ? OR u.email LIKE ? OR u.address LIKE ?)';
      const searchParam = `%${search}%`;
      params.push(searchParam, searchParam, searchParam);
    }

    if (role) {
      query += ' AND u.role = ?';
      params.push(role);
    }

    query += ' GROUP BY u.id';

    const validSortColumns = ['name', 'email', 'address', 'role'];
    const validSortOrders = ['ASC', 'DESC'];
    
    if (validSortColumns.includes(sortBy) && validSortOrders.includes(sortOrder.toUpperCase())) {
      query += ` ORDER BY u.${sortBy} ${sortOrder.toUpperCase()}`;
    }

    const [users] = await db.query(query, params);

    res.json(users);
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ message: 'Server error fetching users' });
  }
});

// Get User Details
router.get('/users/:id', async (req, res) => {
  try {
    const [users] = await db.query(
      `SELECT u.id, u.name, u.email, u.address, u.role, u.store_id,
              COALESCE(AVG(r.rating), 0) as rating
       FROM users u
       LEFT JOIN stores s ON u.store_id = s.id
       LEFT JOIN ratings r ON s.id = r.store_id
       WHERE u.id = ?
       GROUP BY u.id`,
      [req.params.id]
    );

    if (users.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json(users[0]);
  } catch (error) {
    console.error('Get user details error:', error);
    res.status(500).json({ message: 'Server error fetching user details' });
  }
});

// Add Store
router.post('/stores', validateStore, async (req, res) => {
  try {
    const { name, email, address, ownerName, ownerEmail, ownerPassword } = req.body;

    // Check if store email exists
    const [existingStore] = await db.query('SELECT id FROM stores WHERE email = ?', [email]);
    
    if (existingStore.length > 0) {
      return res.status(400).json({ message: 'Store email already registered' });
    }

    // Check if owner email exists
    const [existingOwner] = await db.query('SELECT id FROM users WHERE email = ?', [ownerEmail]);
    
    if (existingOwner.length > 0) {
      return res.status(400).json({ message: 'Owner email already registered' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(ownerPassword, 10);

    // Insert owner
    const [ownerResult] = await db.query(
      'INSERT INTO users (name, email, password, address, role) VALUES (?, ?, ?, ?, ?)',
      [ownerName, ownerEmail, hashedPassword, address, 'store_owner']
    );

    const ownerId = ownerResult.insertId;

    // Insert store
    const [storeResult] = await db.query(
      'INSERT INTO stores (name, email, address, owner_id) VALUES (?, ?, ?, ?)',
      [name, email, address, ownerId]
    );

    const storeId = storeResult.insertId;

    // Update user with store_id
    await db.query('UPDATE users SET store_id = ? WHERE id = ?', [storeId, ownerId]);

    res.status(201).json({ 
      message: 'Store added successfully',
      storeId: storeId,
      ownerId: ownerId
    });
  } catch (error) {
    console.error('Add store error:', error);
    res.status(500).json({ message: 'Server error adding store' });
  }
});

// Get All Stores
router.get('/stores', async (req, res) => {
  try {
    const { search, sortBy = 'name', sortOrder = 'ASC' } = req.query;
    
    let query = `
      SELECT s.id, s.name, s.email, s.address,
             COALESCE(AVG(r.rating), 0) as rating,
             COUNT(r.id) as ratingCount
      FROM stores s
      LEFT JOIN ratings r ON s.id = r.store_id
      WHERE 1=1
    `;
    const params = [];

    if (search) {
      query += ' AND (s.name LIKE ? OR s.email LIKE ? OR s.address LIKE ?)';
      const searchParam = `%${search}%`;
      params.push(searchParam, searchParam, searchParam);
    }

    query += ' GROUP BY s.id';

    const validSortColumns = ['name', 'email', 'address'];
    const validSortOrders = ['ASC', 'DESC'];
    
    if (validSortColumns.includes(sortBy) && validSortOrders.includes(sortOrder.toUpperCase())) {
      query += ` ORDER BY s.${sortBy} ${sortOrder.toUpperCase()}`;
    }

    const [stores] = await db.query(query, params);

    res.json(stores);
  } catch (error) {
    console.error('Get stores error:', error);
    res.status(500).json({ message: 'Server error fetching stores' });
  }
});

module.exports = router;