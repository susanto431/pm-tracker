const express = require('express')
const crypto = require('crypto')
const jwt = require('jsonwebtoken')
const { PrismaClient } = require('@prisma/client')
const { sendMagicLink } = require('../services/email')
const { DEFAULT_TASKS } = require('../lib/defaultTasks')

const router = express.Router()
const prisma = new PrismaClient()

router.post('/request', async (req, res) => {
  try {
    const { email } = req.body
    if (!email || !email.includes('@')) {
      return res.status(400).json({ error: 'Email tidak valid' })
    }

    let user = await prisma.user.findUnique({ where: { email } })
    if (!user) {
      user = await prisma.user.create({ data: { email } })
      await prisma.taskTemplate.createMany({
        data: DEFAULT_TASKS.map(t => ({ ...t, userId: user.id }))
      })
    }

    await prisma.magicToken.deleteMany({
      where: { userId: user.id, used: false }
    })

    const token = crypto.randomBytes(32).toString('hex')
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000)

    await prisma.magicToken.create({
      data: { token, userId: user.id, expiresAt }
    })

    const result = await sendMagicLink(email, token)

    res.json({
      message: result.delivery === 'console'
        ? 'Magic link siap dipakai di mode lokal'
        : 'Magic link terkirim ke email kamu',
      ...(process.env.NODE_ENV !== 'production' && result.magicLink
        ? { debugMagicLink: result.magicLink }
        : {}),
    })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Gagal mengirim email' })
  }
})

router.post('/verify', async (req, res) => {
  try {
    const { token } = req.body
    if (!token) return res.status(400).json({ error: 'Token diperlukan' })

    const magic = await prisma.magicToken.findUnique({
      where: { token },
      include: { user: true }
    })

    if (!magic || magic.used || magic.expiresAt < new Date()) {
      return res.status(400).json({ error: 'Link tidak valid atau sudah kadaluarsa' })
    }

    await prisma.magicToken.update({ where: { id: magic.id }, data: { used: true } })

    const jwtToken = jwt.sign(
      { userId: magic.user.id, email: magic.user.email },
      process.env.JWT_SECRET,
      { expiresIn: '30d' }
    )

    res.json({
      token: jwtToken,
      user: { id: magic.user.id, email: magic.user.email, name: magic.user.name }
    })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Verifikasi gagal' })
  }
})

router.get('/me', require('../middleware/auth'), async (req, res) => {
  const user = await prisma.user.findUnique({ where: { id: req.userId } })
  if (!user) return res.status(404).json({ error: 'User tidak ditemukan' })
  res.json({ id: user.id, email: user.email, name: user.name })
})

module.exports = router
