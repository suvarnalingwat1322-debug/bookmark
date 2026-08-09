const supabase = require('../config/supabase');
const addReview = async (req, res) => {
  const { data: book, error: bookError } = await supabase.from('books').select('seller_id').eq('id', req.body.bookId).single();
  if (bookError) return res.status(404).json({ message: 'Book not found' });
  const { data, error } = await supabase.from('reviews').insert({ buyer_id: req.user.id, seller_id: book.seller_id, book_id: req.body.bookId, rating: req.body.rating, comment: req.body.comment }).select().single();
  if (error) return res.status(400).json({ message: error.message });
  res.status(201).json({ review: data });
};
const getReviews = async (req, res) => {
  const { data, error } = await supabase.from('reviews').select('*, profiles!reviews_buyer_id_fkey(full_name,profile_image)').eq('book_id', req.params.bookId);
  if (error) return res.status(400).json({ message: error.message });
  res.json({ reviews: data });
};
module.exports = { addReview, getReviews };
