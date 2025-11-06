const router = require('express').Router();
const Property = require('../models/Property');

// Create
router.post('/', async (req, res) => {
  try {
    const property = await Property.create(req.body);
    res.status(201).json(property);
  } catch (e) {
    res.status(400).json({ error: String(e) });
  }
});

// Read all
router.get('/', async (_req, res) => {
  const list = await Property.find().sort({ createdAt: -1 });
  res.json(list);
});

// Read one
router.get('/:id', async (req, res) => {
  const item = await Property.findById(req.params.id);
  if (!item) return res.status(404).json({ error: 'Not found' });
  res.json(item);
});

// Update
router.put('/:id', async (req, res) => {
  try {
    const item = await Property.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!item) return res.status(404).json({ error: 'Not found' });
    res.json(item);
  } catch (e) {
    res.status(400).json({ error: String(e) });
  }
});

// Delete
router.delete('/:id', async (req, res) => {
  await Property.findByIdAndDelete(req.params.id);
  res.json({ success: true });
});

module.exports = router;


