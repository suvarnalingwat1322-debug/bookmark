const express = require('express');
const { addWishlist, getWishlist, removeWishlist } = require('../controllers/wishlistController');
const { authMiddleware } = require('../middleware/auth');
const router = express.Router();

router.use(authMiddleware);
router.post('/', addWishlist);
router.get('/', getWishlist);
router.delete('/:bookId', removeWishlist);

module.exports = router;
