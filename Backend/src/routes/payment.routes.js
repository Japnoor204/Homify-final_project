const router = require('express').Router();
const Payment = require('../models/Payment');

router.post('/', async (req, res) => {
  try {
    const payment = await Payment.create(req.body);
    res.status(201).json(payment);
  } catch (e) {
    res.status(400).json({ error: String(e) });
  }
});

router.get('/', async (_req, res) => {
  const list = await Payment.find().sort({ date: -1 });
  res.json(list);
});

router.get('/tenant/:tenantId', async (req, res) => {
  const list = await Payment.find({ tenantId: req.params.tenantId }).sort({ date: -1 });
  res.json(list);
});

router.delete('/:id', async (req, res) => {
  await Payment.findByIdAndDelete(req.params.id);
  res.json({ success: true });
});

module.exports = router;


