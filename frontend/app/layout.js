import './globals.css'

export const metadata = {
  title: 'PM & BA Tracker',
  description: 'Daily task tracker untuk Product Manager dan Business Analyst',
}

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  )
}
