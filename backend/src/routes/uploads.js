const express = require('express');
const multer = require('multer');
const supabase = require('../config/supabase');
const { authMiddleware } = require('../middleware/auth');
const router = express.Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });

router.post('/', authMiddleware, upload.array('images', 5), async (req, res) => {
  if (!req.files?.length) return res.status(400).json({ message: 'No images uploaded' });
  const images = [];
  for (const file of req.files) {
    const path = `${req.user.id}/${Date.now()}-${file.originalname.replace(/[^a-zA-Z0-9._-]/g, '-')}`;
    const { error } = await supabase.storage.from('book-images').upload(path, file.buffer, { contentType: file.mimetype, upsert: false });
    if (error) return res.status(400).json({ message: error.message });
    const { data } = supabase.storage.from('book-images').getPublicUrl(path);
    images.push(data.publicUrl);
  }
  res.json({ images });
});
module.exports = router;
