const express = require('express');
const { PrismaClient } = require('@prisma/client');
const router = express.Router();
const prisma = new PrismaClient();

router.get('/', async (req, res) => {
  const tools = await prisma.registryTool.findMany();
  res.json(tools);
});

router.post('/', async (req, res) => {
  const { name, command, type, sourceUrl } = req.body;
  const tool = await prisma.registryTool.upsert({
    where: { name },
    update: { command, type, sourceUrl },
    create: { name, command, type, sourceUrl }
  });
  res.json(tool);
});

router.delete('/:id', async (req, res) => {
  try {
    await prisma.registryTool.delete({
      where: { id: parseInt(req.params.id) }
    });
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;
