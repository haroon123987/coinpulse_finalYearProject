const express = require('express');
const router = express.Router();
const Comment = require('../models/Comment');
const { authMiddleware } = require('../middleware/authMiddleware');

// GET ALL COMMENTS FOR A NEWS ARTICLE
router.get('/:newsId', async (req, res) => {
  try {
    const comments = await Comment.find({ newsId: req.params.newsId })
      .populate('author', 'username')
      .sort({ createdAt: -1 });
    res.json(comments);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error });
  }
});

// ADD COMMENT (logged in users only)
router.post('/:newsId', authMiddleware, async (req, res) => {
  try {
    const comment = new Comment({
      content: req.body.content,
      author: req.user.id,
      newsId: req.params.newsId
    });
    await comment.save();
    const populated = await comment.populate('author', 'username');
    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error });
  }
});

// DELETE COMMENT (only author can delete)
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id);
    if (!comment) {
      return res.status(404).json({ message: 'Comment not found' });
    }
    if (comment.author.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }
    await comment.deleteOne();
    res.json({ message: 'Comment deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error });
  }
});

module.exports = router;