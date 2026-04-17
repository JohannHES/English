import Link from 'next/link';

export default function HomePage() {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-10 pb-12">
      <section className="grid gap-10 rounded-3xl border border-slate-800 bg-slate-900/80 p-10 shadow-xl shadow-slate-950/20">
        <div className="max-w-2xl space-y-6">
          <span className="inline-flex rounded-full bg-brand-500/10 px-3 py-1 text-sm font-semibold text-brand-200">
            Teen-friendly English learning
          </span>
          <h1 className="text-5xl font-semibold tracking-tight text-white sm:text-6xl">
            Learn English with quests, streaks, and real progress.
          </h1>
          <p className="text-lg leading-8 text-slate-300">
            English Quest is built for teenagers who want an engaging learning experience. Start with interactive challenges, track your XP, and explore the teacher dashboard for a scalable learning system.
          </p>
          <div className="flex flex-wrap gap-4">
            <Link href="/login" className="rounded-full bg-brand-500 px-6 py-3 font-semibold text-slate-950 transition hover:bg-brand-400">
              Get started
            </Link>
            <Link href="/register" className="rounded-full border border-slate-700 px-6 py-3 text-slate-200 transition hover:border-brand-500">
              Sign up as student
            </Link>
          </div>
        </div>

        <div className="grid gap-4 rounded-3xl border border-slate-800 bg-slate-950/80 p-8 shadow-lg shadow-slate-950/10">
          <div className="space-y-3">
            <h2 className="text-2xl font-semibold text-white">What you can do today</h2>
            <p className="text-slate-400">
              Try an initial learning path with mixed exercises, monitor student engagement, and manage future content in a structure designed for growth.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-3xl border border-slate-800 bg-slate-900/90 p-5">
              <p className="text-sm uppercase tracking-[0.2em] text-brand-300">Student</p>
              <p className="mt-3 text-base text-slate-300">Complete exercises, track XP, see streaks, and watch your progress grow.</p>
            </div>
            <div className="rounded-3xl border border-slate-800 bg-slate-900/90 p-5">
              <p className="text-sm uppercase tracking-[0.2em] text-brand-300">Teacher</p>
              <p className="mt-3 text-base text-slate-300">View student submissions, check activity, and prepare content for future lessons.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-6 sm:grid-cols-2">
        <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-8 shadow-xl shadow-slate-950/20">
          <h2 className="text-2xl font-semibold text-white">Built for real learning systems</h2>
          <p className="mt-4 text-slate-300">
            The architecture is ready for teacher-managed modules, student history, and a scalable content structure. This is more than a demo — it's a strong foundation for a SaaS-like platform.
          </p>
        </div>
        <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-8 shadow-xl shadow-slate-950/20">
          <h2 className="text-2xl font-semibold text-white">Designed for teenagers</h2>
          <p className="mt-4 text-slate-300">
            Modern progress bars, level tracking, and points make learning feel motivating, not childish. The interface is clean, polished, and easy to use.
          </p>
        </div>
      </section>
    </main>
  );
}
