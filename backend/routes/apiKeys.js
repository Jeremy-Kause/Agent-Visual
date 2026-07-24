const express = require('express');
const { PrismaClient } = require('@prisma/client');
const router = express.Router();
const prisma = new PrismaClient();

router.get('/', async (req, res) => {
  const keys = await prisma.apiKey.findMany();
  res.json(keys);
});

router.post('/', async (req, res) => {
  const { provider, key_value } = req.body;
  const key = await prisma.apiKey.upsert({
    where: { provider },
    update: { key_value },
    create: { provider, key_value }
  });
  res.json(key);
});

router.delete('/:id', async (req, res) => {
  try {
    await prisma.apiKey.delete({
      where: { id: parseInt(req.params.id) }
    });
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;
