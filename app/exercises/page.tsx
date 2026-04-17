import { getServerSession } from 'next-auth/next';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import prisma from '@/lib/prisma';
import { authOptions } from '@/lib/auth';

export default async function ExercisesPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    redirect('/login');
  }
  if (session.user.role !== 'STUDENT') {
    redirect('/teacher');
  }

  const modules = await prisma.contentModule.findMany({ include: { exercises: true } });

  return (
    <main className="mx-auto w-full max-w-6xl space-y-8 pb-12">
      <section className="rounded-3xl border border-slate-800 bg-slate-900/90 p-8 shadow-xl shadow-slate-950/20">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.24em] text-brand-300">Exercises</p>
            <h1 className="mt-2 text-4xl font-semibold text-white">Choose your next learning mission.</h1>
          </div>
          <p className="max-w-xl text-sm text-slate-400">Each module has mixed exercise types to build vocabulary, grammar, and comprehension skills.</p>
        </div>
      </section>

      <div className="grid gap-6 md:grid-cols-2">
        {modules.map((module) => (
          <div key={module.id} className="rounded-3xl border border-slate-800 bg-slate-900/90 p-6 shadow-xl shadow-slate-950/20">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm uppercase tracking-[0.24em] text-brand-300">{module.category}</p>
                <h2 className="mt-3 text-2xl font-semibold text-white">{module.title}</h2>
              </div>
              <div className="rounded-full bg-slate-800 px-4 py-2 text-sm text-slate-300">Level {module.level}</div>
            </div>
            <p className="mt-4 text-slate-400">{module.description}</p>
            <div className="mt-6 flex flex-wrap gap-3 text-sm text-slate-400">
              <span>{module.exercises.length} exercises</span>
              <span>•</span>
              <span>{module.isPublished ? 'Published' : 'Draft'}</span>
            </div>
            {module.exercises.length > 0 && (
              <Link
                href={`/exercises/${module.exercises[0].id}`}
                className="mt-6 inline-flex rounded-full bg-brand-500 px-5 py-3 text-sm font-semibold text-slate-950 hover:bg-brand-400"
              >
                Start first exercise
              </Link>
            )}
          </div>
        ))}
      </div>
    </main>
  );
}
