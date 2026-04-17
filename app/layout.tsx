import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'English Quest',
  description: 'Gamified English learning for teenagers.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-950 text-slate-100">
        <div className="mx-auto flex min-h-screen max-w-7xl flex-col px-6 py-6">
          <header className="mb-8 flex flex-wrap items-center justify-between gap-4 text-sm text-slate-300">
            <a href="/" className="text-xl font-semibold text-white">
              English Quest
            </a>
            <nav className="flex flex-wrap gap-3">
              <a className="rounded-full border border-slate-700 px-4 py-2 transition hover:border-brand-500 hover:text-brand-300" href="/login">
                Log in
              </a>
              <a className="rounded-full bg-brand-500 px-4 py-2 text-slate-950 transition hover:bg-brand-400" href="/register">
                Student sign up
              </a>
            </nav>
          </header>

          {children}
        </div>
      </body>
    </html>
  );
}
