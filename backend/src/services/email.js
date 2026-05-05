const { Resend } = require('resend')

const FROM = process.env.FROM_EMAIL || 'onboarding@resend.dev'
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:3000'
const MAIL_MODE = process.env.MAIL_MODE || (process.env.RESEND_API_KEY ? 'resend' : 'console')

function useConsoleMail() {
  return MAIL_MODE === 'console' || !process.env.RESEND_API_KEY
}

async function sendEmail(payload) {
  if (useConsoleMail()) {
    return { delivery: 'console' }
  }

  const resend = new Resend(process.env.RESEND_API_KEY)
  await resend.emails.send(payload)

  return { delivery: 'resend' }
}

async function sendMagicLink(email, token) {
  const link = `${FRONTEND_URL}/auth/verify?token=${token}`
  if (useConsoleMail()) {
    console.log(`[dev-email] Magic link untuk ${email}: ${link}`)

    return {
      delivery: 'console',
      magicLink: link,
    }
  }

  await sendEmail({
    from: FROM,
    to: email,
    subject: 'Login ke PM & BA Tracker',
    html: `
      <!DOCTYPE html>
      <html>
      <head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
      <body style="margin:0;padding:0;background:#f5f5f0;font-family:sans-serif">
        <div style="max-width:520px;margin:40px auto;background:#fff;border-radius:12px;border:1px solid #e5e5e0;overflow:hidden">
          <div style="background:#534AB7;padding:28px 32px">
            <div style="font-size:18px;font-weight:500;color:#fff">PM & BA Tracker</div>
            <div style="font-size:13px;color:#CECBF6;margin-top:4px">Daily task management</div>
          </div>
          <div style="padding:32px">
            <p style="font-size:15px;color:#2c2c2a;margin:0 0 16px">Halo! Klik tombol di bawah untuk masuk ke dashboard kamu.</p>
            <a href="${link}" style="display:inline-block;background:#534AB7;color:#fff;text-decoration:none;padding:12px 28px;border-radius:8px;font-size:14px;font-weight:500">Masuk ke Dashboard</a>
            <p style="font-size:12px;color:#888;margin:24px 0 0">Link ini berlaku selama <strong>15 menit</strong> dan hanya bisa dipakai sekali.<br>Jika kamu tidak meminta ini, abaikan email ini.</p>
            <p style="font-size:11px;color:#aaa;margin:16px 0 0;word-break:break-all">Atau copy link ini: ${link}</p>
          </div>
        </div>
      </body>
      </html>
    `,
  })

  return { delivery: 'resend' }
}

async function sendDailyDigest(email, name, stats, pendingTasks) {
  const today = new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
  const pct = stats.total > 0 ? Math.round(stats.done / stats.total * 100) : 0

  const taskRows = pendingTasks.slice(0, 8).map(t => {
    const color = t.role === 'pm' ? '#534AB7' : t.role === 'ba' ? '#0F6E56' : '#993C1D'
    const label = t.role === 'pm' ? 'PM' : t.role === 'ba' ? 'BA' : 'PM+BA'
    return `
      <tr>
        <td style="padding:8px 12px;font-size:13px;color:#2c2c2a;border-bottom:1px solid #f0f0eb">${t.time}</td>
        <td style="padding:8px 12px;font-size:13px;color:#2c2c2a;border-bottom:1px solid #f0f0eb">${t.name}</td>
        <td style="padding:8px 12px;border-bottom:1px solid #f0f0eb">
          <span style="background:${color}20;color:${color};font-size:10px;padding:2px 8px;border-radius:99px;font-weight:500">${label}</span>
        </td>
      </tr>`
  }).join('')

  if (useConsoleMail()) {
    console.log(`[dev-email] Daily digest untuk ${email} dilewati karena MAIL_MODE=${MAIL_MODE}`)
    return { delivery: 'console' }
  }

  await sendEmail({
    from: FROM,
    to: email,
    subject: `Selamat pagi! Agenda PM & BA hari ini — ${pct}% selesai kemarin`,
    html: `
      <!DOCTYPE html>
      <html>
      <head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
      <body style="margin:0;padding:0;background:#f5f5f0;font-family:sans-serif">
        <div style="max-width:600px;margin:40px auto;background:#fff;border-radius:12px;border:1px solid #e5e5e0;overflow:hidden">
          <div style="background:#534AB7;padding:28px 32px">
            <div style="font-size:18px;font-weight:500;color:#fff">Selamat pagi, ${name || email.split('@')[0]}!</div>
            <div style="font-size:13px;color:#CECBF6;margin-top:4px">${today}</div>
          </div>
          <div style="padding:28px 32px">
            <div style="display:flex;gap:16px;margin-bottom:24px">
              <div style="flex:1;background:#f5f5f0;border-radius:8px;padding:16px;text-align:center">
                <div style="font-size:28px;font-weight:500;color:#534AB7">${pct}%</div>
                <div style="font-size:12px;color:#888;margin-top:2px">selesai kemarin</div>
              </div>
              <div style="flex:1;background:#f5f5f0;border-radius:8px;padding:16px;text-align:center">
                <div style="font-size:28px;font-weight:500;color:#2c2c2a">${stats.done}</div>
                <div style="font-size:12px;color:#888;margin-top:2px">dari ${stats.total} task</div>
              </div>
              <div style="flex:1;background:#f5f5f0;border-radius:8px;padding:16px;text-align:center">
                <div style="font-size:28px;font-weight:500;color:#0F6E56">${pendingTasks.length}</div>
                <div style="font-size:12px;color:#888;margin-top:2px">task hari ini</div>
              </div>
            </div>
            <div style="font-size:14px;font-weight:500;color:#2c2c2a;margin-bottom:12px">Task hari ini</div>
            <table style="width:100%;border-collapse:collapse;border:1px solid #e5e5e0;border-radius:8px;overflow:hidden">
              <thead>
                <tr style="background:#f5f5f0">
                  <th style="padding:8px 12px;text-align:left;font-size:11px;color:#888;font-weight:500">JAM</th>
                  <th style="padding:8px 12px;text-align:left;font-size:11px;color:#888;font-weight:500">TASK</th>
                  <th style="padding:8px 12px;text-align:left;font-size:11px;color:#888;font-weight:500">PERAN</th>
                </tr>
              </thead>
              <tbody>${taskRows}</tbody>
            </table>
            <div style="margin-top:24px;text-align:center">
              <a href="${FRONTEND_URL}/dashboard" style="display:inline-block;background:#534AB7;color:#fff;text-decoration:none;padding:11px 28px;border-radius:8px;font-size:14px;font-weight:500">Buka Dashboard</a>
            </div>
          </div>
          <div style="padding:16px 32px;border-top:1px solid #f0f0eb;font-size:11px;color:#aaa;text-align:center">
            Email ini dikirim otomatis setiap pagi jam 08:00 WIB · PM & BA Tracker
          </div>
        </div>
      </body>
      </html>
    `,
  })

  return { delivery: 'resend' }
}

module.exports = { sendMagicLink, sendDailyDigest }
