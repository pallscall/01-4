import type { Metadata } from 'next';
import { Inter } from 'next/font/google';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: '团队读书会',
  description: '一个轻量级的团队读书会管理应用',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN">
      <body className={inter.className}>
        <div style={{ maxWidth: '800px', margin: '0 auto', padding: '20px' }}>
          <header style={{ marginBottom: '30px' }}>
            <h1 style={{ color: '#333', marginBottom: '10px' }}>📚 团队读书会</h1>
            <p style={{ color: '#666', margin: 0 }}>一起读书，一起成长</p>
          </header>
          {children}
        </div>
      </body>
    </html>
  );
}
