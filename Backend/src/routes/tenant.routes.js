const router = require('express').Router();
const Tenant = require('../models/Tenant');

router.post('/', async (req, res) => {
  try {
    const tenant = await Tenant.create(req.body);
    res.status(201).json(tenant);
  } catch (e) {
    res.status(400).json({ error: String(e) });
  }
});

router.get('/', async (_req, res) => {
  const list = await Tenant.find().sort({ createdAt: -1 });
  res.json(list);
});

router.get('/:id', async (req, res) => {
  const item = await Tenant.findById(req.params.id);
  if (!item) return res.status(404).json({ error: 'Not found' });
  res.json(item);
});

router.put('/:id', async (req, res) => {
  try {
    const item = await Tenant.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!item) return res.status(404).json({ error: 'Not found' });
    res.json(item);
  } catch (e) {
    res.status(400).json({ error: String(e) });
  }
});

router.delete('/:id', async (req, res) => {
  await Tenant.findByIdAndDelete(req.params.id);
  res.json({ success: true });
});

module.exports = router;


