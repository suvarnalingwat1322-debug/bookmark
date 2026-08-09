const express = require('express');
const { addReview, getReviews } = require('../controllers/reviewController');
const { authMiddleware } = require('../middleware/auth');
const router = express.Router();

router.post('/', authMiddleware, addReview);
router.get('/:bookId', getReviews);

module.exports = router;
