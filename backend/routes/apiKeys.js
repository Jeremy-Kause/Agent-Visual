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

module.exports = router;
