import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';

function normalize(value: string) {
  return value.trim().toLowerCase();
}

function evaluateExercise(exercise: any, answer: any) {
  const data = JSON.parse(exercise.data || '{}');
  const type = exercise.type;
  let correct = 0;
  let total = 1;
  let feedback = 'Nice effort!';

  if (type === 'MULTIPLE_CHOICE') {
    total = 1;
    correct = answer.choice === data.correct ? 1 : 0;
    feedback = correct ? 'Correct answer!' : 'Try again next time.';
  }

  if (type === 'FREE_TEXT') {
    const text = normalize(answer.text || '');
    const keywords = Array.isArray(data.keywords) ? data.keywords : [];
    total = keywords.length || 1;
    correct = keywords.filter((keyword: string) => text.includes(normalize(keyword))).length;
    feedback = correct === total ? 'Great answer!' : 'Good try — keep practicing.';
  }

  if (type === 'MATCHING') {
    const pairs = Array.isArray(data.pairs) ? data.pairs : [];
    total = pairs.length;
    correct = pairs.filter((pair: any) => answer.matches?.[pair.left] === pair.right).length;
    feedback = correct === total ? 'All matches are right!' : 'Some matches need a review.';
  }

  if (type === 'CONJUGATION') {
    const answers = Array.isArray(data.answers) ? data.answers : [];
    total = answers.length;
    correct = answers.filter((expected: string, index: number) => normalize(answer.values?.[index] || '') === normalize(expected)).length;
    feedback = correct === total ? 'Perfect conjugation!' : 'A few blanks were close.';
  }

  if (type === 'READING') {
    const questions = Array.isArray(data.questions) ? data.questions : [];
    total = questions.length;
    correct = questions.filter((question: any, index: number) => normalize(answer.responses?.[index] || '') === normalize(question.answer)).length;
    feedback = correct === total ? 'Excellent reading comprehension!' : 'Review the passage and try again.';
  }

  const score = Math.round((correct / Math.max(total, 1)) * 100);
  const earned = Math.round((score / 100) * exercise.points);

  return { score, earned, feedback };
}

function isSameDay(a: Date, b: Date) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

function isYesterday(date: Date) {
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  return isSameDay(date, yesterday);
}

export async function POST(request: Request, { params }: { params: { exerciseId: string } }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
    }

    const body = await request.json();
    const exercise = await prisma.exercise.findUnique({ where: { id: params.exerciseId } });
    if (!exercise) {
      return NextResponse.json({ error: 'Exercise not found.' }, { status: 404 });
    }

    const evaluation = evaluateExercise(exercise, body.answer || {});
    const user = await prisma.user.findUnique({ where: { id: session.user.id } });
    if (!user) {
      return NextResponse.json({ error: 'User not found.' }, { status: 404 });
    }

    const lastSubmission = await prisma.submission.findFirst({
      where: { userId: user.id },
      orderBy: { createdAt: 'desc' },
    });

    let streak = user.streak;
    if (!lastSubmission || !isSameDay(lastSubmission.createdAt, new Date())) {
      streak = isYesterday(lastSubmission?.createdAt ?? new Date(0)) ? user.streak + 1 : 1;
    }

    const newXp = user.xp + evaluation.earned;
    const level = Math.max(1, Math.floor(newXp / 200) + 1);

    await prisma.submission.create({
      data: {
        userId: user.id,
        exerciseId: exercise.id,
        answer: JSON.stringify(body.answer || {}),
        score: evaluation.score,
      },
    });

    await prisma.user.update({
      where: { id: user.id },
      data: {
        xp: newXp,
        streak,
        level,
      },
    });

    return NextResponse.json({
      score: evaluation.score,
      xp: newXp,
      earned: evaluation.earned,
      streak,
      level,
      feedback: evaluation.feedback,
    });
  } catch (error) {
    console.error('Submission error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
