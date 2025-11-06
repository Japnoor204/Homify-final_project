const router = require('express').Router();
const Maintenance = require('../models/Maintenance');

router.post('/', async (req, res) => {
  try {
    const item = await Maintenance.create(req.body);
    res.status(201).json(item);
  } catch (e) {
    res.status(400).json({ error: String(e) });
  }
});

router.get('/', async (_req, res) => {
  const list = await Maintenance.find().sort({ createdAt: -1 });
  res.json(list);
});

router.put('/:id', async (req, res) => {
  try {
    const item = await Maintenance.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!item) return res.status(404).json({ error: 'Not found' });
    res.json(item);
  } catch (e) {
    res.status(400).json({ error: String(e) });
  }
});

router.delete('/:id', async (req, res) => {
  await Maintenance.findByIdAndDelete(req.params.id);
  res.json({ success: true });
});

module.exports = router;


