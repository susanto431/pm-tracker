const express = require('express')
const { PrismaClient } = require('@prisma/client')
const auth = require('../middleware/auth')

const router = express.Router()
const prisma = new PrismaClient()

router.use(auth)

router.get('/:date', async (req, res) => {
  const { date } = req.params
  const checks = await prisma.dailyCheck.findMany({
    where: { userId: req.userId, date }
  })
  res.json(checks)
})

router.post('/toggle', async (req, res) => {
  const { date, taskId, done } = req.body
  if (!date || !taskId) return res.status(400).json({ error: 'date dan taskId wajib' })

  const check = await prisma.dailyCheck.upsert({
    where: { userId_date_taskId: { userId: req.userId, date, taskId } },
    update: { done },
    create: { userId: req.userId, date, taskId, done }
  })
  res.json(check)
})

router.get('/history/all', async (req, res) => {
  const checks = await prisma.dailyCheck.findMany({
    where: { userId: req.userId },
    orderBy: { date: 'desc' }
  })

  const byDate = {}
  checks.forEach(c => {
    if (!byDate[c.date]) byDate[c.date] = {}
    byDate[c.date][c.taskId] = c.done
  })

  res.json(byDate)
})

module.exports = router
