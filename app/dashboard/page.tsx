import { getServerSession } from 'next-auth/next';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import prisma from '@/lib/prisma';
import { authOptions } from '@/lib/auth';

function progressPercent(xp: number) {
  return Math.min(100, Math.round((xp % 200) / 2));
}

export default async function StudentDashboardPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    redirect('/login');
  }
  if (session.user.role !== 'STUDENT') {
    redirect('/teacher');
  }

  const user = await prisma.user.findUnique({ where: { id: session.user.id } });
  const recentSubmissions = await prisma.submission.findMany({
    where: { userId: session.user.id },
    take: 6,
    orderBy: { createdAt: 'desc' },
    include: { exercise: true },
  });
  const modules = await prisma.contentModule.findMany({ include: { exercises: true } });
  const totalCompleted = recentSubmissions.length;

  if (!user) {
    redirect('/login');
  }

  return (
    <main className="mx-auto w-full max-w-6xl space-y-8 pb-12">
      <div className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <section className="rounded-3xl border border-slate-800 bg-slate-900/90 p-8 shadow-xl shadow-slate-950/20">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm uppercase tracking-[0.24em] text-brand-300">Student dashboard</p>
              <h1 className="mt-3 text-4xl font-semibold text-white">Welcome back, {user.name || 'Learner'}.</h1>
            </div>
            <span className="rounded-full bg-slate-800 px-4 py-2 text-sm text-slate-200">Level {user.level}</span>
          </div>
          <p className="mt-6 text-slate-300">Your current progress, completed challenges, and XP are collected here so every learning session feels meaningful.</p>
          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            <div className="rounded-3xl border border-slate-800 bg-slate-950/90 p-5">
              <p className="text-sm text-slate-400">XP earned</p>
              <p className="mt-3 text-3xl font-semibold text-white">{user.xp}</p>
            </div>
            <div className="rounded-3xl border border-slate-800 bg-slate-950/90 p-5">
              <p className="text-sm text-slate-400">Streak</p>
              <p className="mt-3 text-3xl font-semibold text-white">{user.streak} days</p>
            </div>
            <div className="rounded-3xl border border-slate-800 bg-slate-950/90 p-5">
              <p className="text-sm text-slate-400">Exercises played</p>
              <p className="mt-3 text-3xl font-semibold text-white">{totalCompleted}</p>
            </div>
          </div>
          <div className="mt-8 rounded-3xl border border-slate-800 bg-slate-950/90 p-5">
            <p className="text-sm text-slate-400">Progress to next level</p>
            <div className="mt-4 h-3 overflow-hidden rounded-full bg-slate-800">
              <div className="h-full rounded-full bg-brand-500" style={{ width: `${progressPercent(user.xp)}%` }} />
            </div>
            <p className="mt-3 text-sm text-slate-300">{user.xp % 200} / 200 XP</p>
          </div>
        </section>

        <section className="rounded-3xl border border-slate-800 bg-slate-900/90 p-8 shadow-xl shadow-slate-950/20">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm uppercase tracking-[0.24em] text-brand-300">Learning path</p>
              <h2 className="mt-2 text-2xl font-semibold text-white">Continue your next challenge</h2>
            </div>
            <Link href="/exercises" className="rounded-full bg-brand-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-brand-400">
              Explore exercises
            </Link>
          </div>
          <div className="mt-8 space-y-4">
            {modules.slice(0, 3).map((module) => (
              <div key={module.id} className="rounded-3xl border border-slate-800 bg-slate-950/90 p-4">
                <p className="text-sm uppercase tracking-[0.22em] text-brand-300">{module.category}</p>
                <h3 className="mt-2 text-lg font-semibold text-white">{module.title}</h3>
                <p className="mt-2 text-slate-400">{module.description}</p>
                <p className="mt-3 text-sm text-slate-500">{module.exercises.length} exercises · Level {module.level}</p>
              </div>
            ))}
          </div>
        </section>
      </div>

      <section className="rounded-3xl border border-slate-800 bg-slate-900/90 p-8 shadow-xl shadow-slate-950/20">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-2xl font-semibold text-white">Recent activity</h2>
          <Link href="/exercises" className="text-brand-300 hover:text-brand-200">
            See all exercises
          </Link>
        </div>
        <div className="mt-6 space-y-4">
          {recentSubmissions.length ? (
            recentSubmissions.map((submission) => (
              <div key={submission.id} className="rounded-3xl border border-slate-800 bg-slate-950/90 p-4 sm:flex sm:items-center sm:justify-between">
                <div>
                  <p className="font-semibold text-white">{submission.exercise.prompt}</p>
                  <p className="mt-1 text-sm text-slate-400">Scored {submission.score} / 100</p>
                </div>
                <p className="mt-4 text-sm font-semibold text-brand-300 sm:mt-0">{new Date(submission.createdAt).toLocaleDateString()}</p>
              </div>
            ))
          ) : (
            <p className="text-slate-400">Complete your first challenge to see progress here.</p>
          )}
        </div>
      </section>
    </main>
  );
}
