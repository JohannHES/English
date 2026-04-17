import { getServerSession } from 'next-auth/next';
import { redirect } from 'next/navigation';
import prisma from '@/lib/prisma';
import { authOptions } from '@/lib/auth';
import ExerciseForm from '@/components/ExerciseForm';

export default async function ExercisePage({ params }: { params: { exerciseId: string } }) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    redirect('/login');
  }
  if (session.user.role !== 'STUDENT') {
    redirect('/teacher');
  }

  const rawExercise = await prisma.exercise.findUnique({ where: { id: params.exerciseId } });
  if (!rawExercise) {
    return (
      <main className="mx-auto flex min-h-[70vh] w-full max-w-5xl items-center justify-center text-center text-slate-300">
        <div>
          <h1 className="text-3xl font-semibold text-white">Exercise not found</h1>
          <p className="mt-4">Please return to the exercises page and choose a different mission.</p>
        </div>
      </main>
    );
  }

  const exercise = {
    ...rawExercise,
    data: JSON.parse(rawExercise.data || '{}'),
  };

  return (
    <main className="mx-auto w-full max-w-5xl pb-12">
      <ExerciseForm exercise={exercise} />
    </main>
  );
}
