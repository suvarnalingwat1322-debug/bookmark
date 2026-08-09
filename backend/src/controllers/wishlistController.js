const supabase = require('../config/supabase');

const addWishlist = async (req, res) => {
  const { data, error } = await supabase.from('wishlist').insert({ user_id: req.user.id, book_id: req.body.bookId }).select().single();
  if (error) return res.status(400).json({ message: error.message });
  res.status(201).json({ wishlist: data });
};
const getWishlist = async (req, res) => {
  const { data, error } = await supabase.from('wishlist').select('*, books(*)').eq('user_id', req.user.id).order('created_at', { ascending: false });
  if (error) return res.status(400).json({ message: error.message });
  res.json({ items: data });
};
const removeWishlist = async (req, res) => {
  const { error } = await supabase.from('wishlist').delete().eq('user_id', req.user.id).eq('book_id', req.params.bookId);
  if (error) return res.status(400).json({ message: error.message });
  res.json({ message: 'Removed from wishlist' });
};
module.exports = { addWishlist, getWishlist, removeWishlist };
