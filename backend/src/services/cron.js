const cron = require('node-cron')
const { PrismaClient } = require('@prisma/client')
const { sendDailyDigest } = require('../services/email')

const prisma = new PrismaClient()

function getYesterdayDate() {
  const d = new Date()
  d.setDate(d.getDate() - 1)
  return d.toISOString().slice(0, 10)
}

function getTodayDate() {
  return new Date().toISOString().slice(0, 10)
}

async function runDailyDigest() {
  console.log('[cron] Mengirim daily digest...')
  const users = await prisma.user.findMany()
  const yesterday = getYesterdayDate()
  const today = getTodayDate()

  for (const user of users) {
    try {
      const [templates, custom, yesterdayChecks] = await Promise.all([
        prisma.taskTemplate.findMany({ where: { userId: user.id } }),
        prisma.customTask.findMany({ where: { userId: user.id } }),
        prisma.dailyCheck.findMany({ where: { userId: user.id, date: yesterday } }),
      ])

      const allTasks = [...templates, ...custom]
      const doneIds = new Set(yesterdayChecks.filter(c => c.done).map(c => c.taskId))

      const stats = {
        total: allTasks.length,
        done: allTasks.filter(t => doneIds.has(t.id)).length,
      }

      const pendingTasks = allTasks
        .sort((a, b) => a.time.localeCompare(b.time))

      await sendDailyDigest(user.email, user.name, stats, pendingTasks)
      console.log(`[cron] Digest terkirim ke ${user.email}`)
    } catch (err) {
      console.error(`[cron] Gagal kirim ke ${user.email}:`, err.message)
    }
  }
}

function startCron() {
  // Jam 08:00 WIB = 01:00 UTC
  cron.schedule('0 1 * * *', runDailyDigest, {
    timezone: 'Asia/Jakarta'
  })
  console.log('[cron] Daily digest dijadwalkan jam 08:00 WIB')
}

module.exports = { startCron, runDailyDigest }
