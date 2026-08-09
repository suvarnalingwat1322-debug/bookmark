const supabase = require('../config/supabase');
const createOrder = async (req, res) => {
  const { bookId, shippingAddressId } = req.body;
  const { data: book, error: bookError } = await supabase.from('books').select('*').eq('id', bookId).single();
  if (bookError || book.status !== 'active') return res.status(400).json({ message: 'Book is unavailable' });
  const deliveryFee = 50;
  const { data: order, error } = await supabase.from('orders').insert({ user_id: req.user.id, shipping_address_id: shippingAddressId || null, delivery_fee: deliveryFee, total_amount: Number(book.price) + deliveryFee }).select().single();
  if (error) return res.status(400).json({ message: error.message });
  const { error: itemError } = await supabase.from('order_items').insert({ order_id: order.id, book_id: book.id, seller_id: book.seller_id, price: book.price });
  if (itemError) return res.status(400).json({ message: itemError.message });
  await supabase.from('books').update({ status: 'pending' }).eq('id', book.id);
  res.status(201).json({ order });
};
const getOrders = async (req, res) => {
  const { data, error } = await supabase.from('orders').select('*, order_items(*, books(*), profiles!order_items_seller_id_fkey(full_name))').eq('user_id', req.user.id).order('created_at', { ascending: false });
  if (error) return res.status(400).json({ message: error.message }); res.json({ orders: data });
};
const getOrderById = async (req, res) => { const { data, error } = await supabase.from('orders').select('*, order_items(*, books(*))').eq('id', req.params.id).single(); if (error) return res.status(404).json({ message: 'Order not found' }); res.json({ order: data }); };
const updateOrderStatus = async (req, res) => { const { data, error } = await supabase.from('orders').update({ order_status: req.body.status }).eq('id', req.params.id).select().single(); if (error) return res.status(400).json({ message: error.message }); res.json({ order: data }); };
module.exports = { createOrder, getOrders, getOrderById, updateOrderStatus };
