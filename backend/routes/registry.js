const express = require('express');
const { PrismaClient } = require('@prisma/client');
const router = express.Router();
const prisma = new PrismaClient();

router.get('/', async (req, res) => {
  const tools = await prisma.registryTool.findMany();
  res.json(tools);
});

router.post('/', async (req, res) => {
  const { name, command, type } = req.body;
  const tool = await prisma.registryTool.upsert({
    where: { name },
    update: { command, type },
    create: { name, command, type }
  });
  res.json(tool);
});

module.exports = router;
