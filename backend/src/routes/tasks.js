const express = require('express')
const { PrismaClient } = require('@prisma/client')
const auth = require('../middleware/auth')
const { DEFAULT_TASKS } = require('../lib/defaultTasks')

const router = express.Router()
const prisma = new PrismaClient()

router.use(auth)

router.get('/', async (req, res) => {
  const [templates, custom] = await Promise.all([
    prisma.taskTemplate.findMany({ where: { userId: req.userId }, orderBy: { time: 'asc' } }),
    prisma.customTask.findMany({ where: { userId: req.userId }, orderBy: { time: 'asc' } }),
  ])
  res.json({ templates, custom })
})

router.post('/template', async (req, res) => {
  const { role, time, name, desc } = req.body
  if (!role || !time || !name) return res.status(400).json({ error: 'role, time, name wajib diisi' })
  const task = await prisma.taskTemplate.create({
    data: { userId: req.userId, role, time, name, desc, isDefault: false }
  })
  res.json(task)
})

router.delete('/template/:id', async (req, res) => {
  await prisma.taskTemplate.deleteMany({
    where: { id: req.params.id, userId: req.userId }
  })
  res.json({ ok: true })
})

router.post('/custom', async (req, res) => {
  const { role, time, name, desc } = req.body
  if (!role || !time || !name) return res.status(400).json({ error: 'role, time, name wajib diisi' })
  const task = await prisma.customTask.create({
    data: { userId: req.userId, role, time, name, desc }
  })
  res.json(task)
})

router.delete('/custom/:id', async (req, res) => {
  await prisma.customTask.deleteMany({
    where: { id: req.params.id, userId: req.userId }
  })
  res.json({ ok: true })
})

router.post('/reset', async (req, res) => {
  await prisma.taskTemplate.deleteMany({ where: { userId: req.userId } })
  await prisma.taskTemplate.createMany({
    data: DEFAULT_TASKS.map(t => ({ ...t, userId: req.userId }))
  })
  const templates = await prisma.taskTemplate.findMany({ where: { userId: req.userId }, orderBy: { time: 'asc' } })
  res.json({ templates })
})

module.exports = router
