const Url = require('../models/Url_Click');
const { v4: uuidv4 } = require('uuid');

exports.createShortUrl = async (req, res) => {
  try {
    const { url, validity = 30, shortcode } = req.body;
    const code = shortcode || uuidv4().slice(0, 6);
    const expiry = new Date(Date.now() + validity * 60000);

    const exists = await Url.findOne({ shortcode: code });
    if (exists) return res.status(400).json({ error: 'Shortcode already in use' });

    const newUrl = await Url.create({
      url,
      shortcode: code,
      expiry,
      userId: req.user.userId,
    });

    res.status(201).json({
      shortLink: `http://localhost:8080/${code}`,
      expiry: newUrl.expiry.toISOString()
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.redirectUrl = async (req, res) => {
  const short = await Url.findOne({ shortcode: req.params.shortcode });
  if (!short) return res.status(404).json({ error: 'Shortcode not found' });

  if (new Date() > short.expiry)
    return res.status(410).json({ error: 'Link expired' });

  short.clicks.push({
    timestamp: new Date(),
    referrer: req.get('Referrer') || 'direct',
    location: 'Unknown'
  });

  await short.save();
  res.redirect(short.url);
};

exports.getStats = async (req, res) => {
  const url = await Url.findOne({ shortcode: req.params.shortcode });
  if (!url) return res.status(404).json({ error: 'Shortcode not found' });

  res.json({
    originalUrl: url.url,
    createdAt: url.createdAt,
    expiry: url.expiry,
    totalClicks: url.clicks.length,
    clicks: url.clicks
  });
};
