const express = require('express');
const router = express.Router();

// GET EXTERNAL CRYPTO NEWS
router.get('/', async (req, res) => {
  try {
    const apiKey = process.env.NEWSDATA_API_KEY;
    const response = await fetch(
      `https://newsdata.io/api/1/news?apikey=${apiKey}&q=crypto&language=en&category=business,technology`
    );
    const data = await response.json();

    if (data.status !== 'success') {
      return res.status(400).json({ message: 'Failed to fetch news' });
    }

    // Format the news
    const news = data.results.map(article => ({
      title: article.title,
      content: article.description || article.title,
      image: article.image_url || '',
      source: article.source_id,
      url: article.link,
      category: 'Bitcoin',
      publishedAt: article.pubDate
    }));

    res.json(news);

  } catch (error) {
    res.status(500).json({ message: 'Server error', error });
  }
});

module.exports = router;