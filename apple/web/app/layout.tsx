import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: '团队读书会',
  description: '轻量级团队读书会管理应用',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="zh-CN">
      <body style={{ margin: 0, fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif', backgroundColor: '#f5f5f7' }}>
        {children}
      </body>
    </html>
  )
}
