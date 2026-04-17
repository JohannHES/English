import { getServerSession } from 'next-auth/next';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import prisma from '@/lib/prisma';
import { authOptions } from '@/lib/auth';

export default async function TeacherDashboardPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    redirect('/login');
  }
  if (session.user.role !== 'TEACHER') {
    redirect('/dashboard');
  }

  const students = await prisma.user.findMany({
    where: { role: 'STUDENT' },
    orderBy: { xp: 'desc' },
    take: 12,
  });

  const submissions = await prisma.submission.findMany({
    take: 8,
    orderBy: { createdAt: 'desc' },
    include: { user: true, exercise: true },
  });

  const modules = await prisma.contentModule.findMany({ include: { exercises: true } });

  return (
    <main className="mx-auto w-full max-w-7xl space-y-8 pb-12">
      <section className="rounded-3xl border border-slate-800 bg-slate-900/90 p-8 shadow-xl shadow-slate-950/20">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.24em] text-brand-300">Teacher dashboard</p>
            <h1 className="mt-3 text-4xl font-semibold text-white">Manage student progress and course content.</h1>
          </div>
          <Link href="/exercises" className="rounded-full bg-brand-500 px-5 py-3 text-sm font-semibold text-slate-950 hover:bg-brand-400">
            Review exercises
          </Link>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          <div className="rounded-3xl border border-slate-800 bg-slate-950/90 p-5">
            <p className="text-sm text-slate-400">Active students</p>
            <p className="mt-3 text-3xl font-semibold text-white">{students.length}</p>
          </div>
          <div className="rounded-3xl border border-slate-800 bg-slate-950/90 p-5">
            <p className="text-sm text-slate-400">Learning modules</p>
            <p className="mt-3 text-3xl font-semibold text-white">{modules.length}</p>
          </div>
          <div className="rounded-3xl border border-slate-800 bg-slate-950/90 p-5">
            <p className="text-sm text-slate-400">Recent submissions</p>
            <p className="mt-3 text-3xl font-semibold text-white">{submissions.length}</p>
          </div>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-[2fr_1fr]">
        <div className="space-y-6 rounded-3xl border border-slate-800 bg-slate-900/90 p-8 shadow-xl shadow-slate-950/20">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-semibold text-white">Latest student activity</h2>
              <p className="text-sm text-slate-400">Watch recent submissions at a glance.</p>
            </div>
            <Link href="/teacher" className="text-brand-300 hover:text-brand-200">
              Refresh
            </Link>
          </div>
          <div className="space-y-3">
            {submissions.map((submission) => (
              <div key={submission.id} className="rounded-3xl border border-slate-800 bg-slate-950/90 p-4">
                <p className="text-sm text-slate-400">{submission.user.name || submission.user.email}</p>
                <p className="mt-1 font-semibold text-white">{submission.exercise.prompt}</p>
                <div className="mt-3 flex flex-wrap items-center gap-3 text-sm text-slate-400">
                  <span>Score {submission.score}</span>
                  <span>•</span>
                  <span>{new Date(submission.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-3xl border border-slate-800 bg-slate-900/90 p-8 shadow-xl shadow-slate-950/20">
          <h2 className="text-2xl font-semibold text-white">Student leaderboard</h2>
          <p className="mt-2 text-sm text-slate-400">Top learners by XP.</p>
          <div className="mt-6 space-y-3">
            {students.map((student, index) => (
              <div key={student.id} className="flex items-center justify-between rounded-3xl border border-slate-800 bg-slate-950/90 px-4 py-4">
                <div>
                  <p className="font-semibold text-white">{index + 1}. {student.name}</p>
                  <p className="text-sm text-slate-400">Streak {student.streak} days</p>
                </div>
                <span className="rounded-full bg-slate-800 px-3 py-1 text-sm text-slate-300">{student.xp} XP</span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
