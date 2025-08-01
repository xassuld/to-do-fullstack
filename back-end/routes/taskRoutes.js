const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const JWT_SECRET = process.env.JWT_SECRET || 'supersecret';

// Auth middleware
function auth(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ error: 'No token' });
  const token = authHeader.split(' ')[1];
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.user = payload;
    next();
  } catch {
    res.status(401).json({ error: 'Invalid token' });
  }
}

// Helper: get or create default project for user
async function getDefaultProject(userId) {
  let project = await prisma.project.findFirst({ where: { userId } });
  if (!project) {
    project = await prisma.project.create({ data: { name: 'Default', userId } });
  }
  return project;
}

// Get all tasks for user
router.get('/todos', auth, async (req, res) => {
  const userId = req.user.userId;
  const project = await getDefaultProject(userId);
  const tasks = await prisma.task.findMany({ where: { projectId: project.id }, orderBy: { createdAt: 'desc' } });
  res.json(tasks);
});

// Add a new task
router.post('/todos', auth, async (req, res) => {
  const userId = req.user.userId;
  const { title } = req.body;
  if (!title) return res.status(400).json({ error: 'Title required' });
  const project = await getDefaultProject(userId);
  const task = await prisma.task.create({ data: { title, projectId: project.id } });
  res.json(task);
});

// Update a task (edit title, mark done)
router.put('/todos/:id', auth, async (req, res) => {
  const userId = req.user.userId;
  const { id } = req.params;
  const { title, completed } = req.body;
  const project = await getDefaultProject(userId);
  const task = await prisma.task.findUnique({ where: { id: Number(id) } });
  if (!task || task.projectId !== project.id) return res.status(404).json({ error: 'Task not found' });
  const updated = await prisma.task.update({ where: { id: Number(id) }, data: { title, completed } });
  res.json(updated);
});

// Delete a task
router.delete('/todos/:id', auth, async (req, res) => {
  const userId = req.user.userId;
  const { id } = req.params;
  const project = await getDefaultProject(userId);
  const task = await prisma.task.findUnique({ where: { id: Number(id) } });
  if (!task || task.projectId !== project.id) return res.status(404).json({ error: 'Task not found' });
  await prisma.task.delete({ where: { id: Number(id) } });
  res.json({ success: true });
});

module.exports = router;