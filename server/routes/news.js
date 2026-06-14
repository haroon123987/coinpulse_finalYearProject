const express = require('express');
const router = express.Router();
const News = require('../models/News');
const { authMiddleware, adminMiddleware } = require('../middleware/authMiddleware');

// GET ALL NEWS (public)
router.get('/', async (req, res) => {
  try {
    const news = await News.find()
      .populate('author', 'username')
      .sort({ createdAt: -1 });
    res.json(news);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error });
  }
});

// GET NEWS BY CATEGORY (public)
router.get('/category/:category', async (req, res) => {
  try {
    const news = await News.find({ category: req.params.category })
      .populate('author', 'username')
      .sort({ createdAt: -1 });
    res.json(news);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error });
  }
});

// GET SINGLE NEWS (public)
router.get('/:id', async (req, res) => {
  try {
    const news = await News.findById(req.params.id)
      .populate('author', 'username');
    if (!news) {
      return res.status(404).json({ message: 'News not found' });
    }
    news.views += 1;
    await news.save();
    res.json(news);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error });
  }
});

// CREATE NEWS (admin only)
router.post('/', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { title, content, category, image, isFeatured } = req.body;
    const news = new News({
      title,
      content,
      category,
      image,
      isFeatured,
      author: req.user.id
    });
    await news.save();
    res.status(201).json({ message: 'News created successfully', news });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error });
  }
});

// UPDATE NEWS (admin only)
router.put('/:id', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const news = await News.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    if (!news) {
      return res.status(404).json({ message: 'News not found' });
    }
    res.json({ message: 'News updated successfully', news });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error });
  }
});

// DELETE NEWS (admin only)
router.delete('/:id', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const news = await News.findByIdAndDelete(req.params.id);
    if (!news) {
      return res.status(404).json({ message: 'News not found' });
    }
    res.json({ message: 'News deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error });
  }
});

module.exports = router;