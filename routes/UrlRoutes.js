const express = require('express');
const router = express.Router();
const { createShortUrl, redirectUrl, getStats } = require('../controllers/urlController');
const auth = require('../middleware/auth');

// Redirect (public)
router.get('/:shortcode', redirectUrl);

// Stats (protected)
router.get('/shorturls/:shortcode', auth, getStats);

// Create (protected)
router.post('/shorturls', auth, createShortUrl);

module.exports = router;
