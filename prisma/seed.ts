import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const teacherPassword = await bcrypt.hash('Teacher123!', 10);
  const studentPassword = await bcrypt.hash('Student123!', 10);

  const teacher = await prisma.user.upsert({
    where: { email: 'teacher@example.com' },
    update: {},
    create: {
      email: 'teacher@example.com',
      name: 'Ms. Parker',
      password: teacherPassword,
      role: 'TEACHER',
      xp: 0,
      streak: 0,
      level: 1,
    },
  });

  const student1 = await prisma.user.upsert({
    where: { email: 'student1@example.com' },
    update: {},
    create: {
      email: 'student1@example.com',
      name: 'Avery',
      password: studentPassword,
      role: 'STUDENT',
      xp: 50,
      streak: 2,
      level: 1,
    },
  });

  const student2 = await prisma.user.upsert({
    where: { email: 'student2@example.com' },
    update: {},
    create: {
      email: 'student2@example.com',
      name: 'Jordan',
      password: studentPassword,
      role: 'STUDENT',
      xp: 120,
      streak: 4,
      level: 1,
    },
  });

  async function findOrCreateModule(title: string, description: string, category: string, level: number) {
    const existing = await prisma.contentModule.findFirst({ where: { title } });
    if (existing) return existing;
    return prisma.contentModule.create({ data: { title, description, category, level } });
  }

  async function findOrCreateExercise(prompt: string, data: any, type: any, moduleId: string, points = 10, order = 1) {
    const existing = await prisma.exercise.findFirst({ where: { prompt } });
    if (existing) return existing;
    return prisma.exercise.create({ data: { prompt, data: JSON.stringify(data), type, moduleId, points, order } });
  }

  const vocabModule = await findOrCreateModule(
    'Travel Vocabulary Sprint',
    'Learn useful travel words for airport, hotel, and directions.',
    'Vocabulary',
    1
  );

  const grammarModule = await findOrCreateModule(
    'Present Simple Practice',
    'Work on present simple verb forms with everyday examples.',
    'Grammar',
    1
  );

  const readingModule = await findOrCreateModule(
    'Weekend Adventure Reading',
    'Read a short story and answer comprehension questions.',
    'Reading',
    2
  );

  const vocabExercise = await findOrCreateExercise(
    'Choose the best word for this travel sentence.',
    {
      question: 'I need to buy a new _____ before my flight.',
      options: ['ticket', 'pillow', 'camera', 'map'],
      correct: 0,
    },
    'MULTIPLE_CHOICE',
    vocabModule.id,
    15,
    1
  );

  const freeTextExercise = await findOrCreateExercise(
    'Write a short answer to explain this schedule.',
    {
      prompt: 'Describe what Emily does every Monday using the present simple.',
      keywords: ['goes', 'school', 'studies', 'plays'],
    },
    'FREE_TEXT',
    grammarModule.id,
    20,
    1
  );

  const matchingExercise = await findOrCreateExercise(
    'Match daily routines to the correct verb form.',
    {
      pairs: [
        { left: 'She / play', right: 'plays' },
        { left: 'They / watch', right: 'watch' },
        { left: 'He / have', right: 'has' },
      ],
    },
    'MATCHING',
    grammarModule.id,
    15,
    2
  );

  const conjugationExercise = await findOrCreateExercise(
    'Fill the blanks with the correct verb forms.',
    {
      sentence: 'Each morning, she ____ coffee and ____ her bike to school.',
      answers: ['drinks', 'rides'],
    },
    'CONJUGATION',
    vocabModule.id,
    20,
    3
  );

  const readingExercise = await findOrCreateExercise(
    'Read the story and answer the questions.',
    {
      passage: 'Lina planned a weekend trip to the mountains. She packed her backpack, took a train, and hiked to a lake. At night, she wrote in her journal and watched the stars.',
      questions: [
        { question: 'Where did Lina go for the weekend?', answer: 'mountains' },
        { question: 'What did she do at night?', answer: 'wrote in her journal' },
      ],
    },
    'READING',
    readingModule.id,
    25,
    1
  );

  await prisma.submission.createMany({
    data: [
      {
        userId: student1.id,
        exerciseId: vocabExercise.id,
        answer: JSON.stringify({ choice: 0 }),
        score: 100,
      },
      {
        userId: student2.id,
        exerciseId: readingExercise.id,
        answer: JSON.stringify({ responses: { 0: 'mountains', 1: 'wrote in her journal' } }),
        score: 100,
      },
    ],
  });

  console.log('Seed completed. Teacher account: teacher@example.com / Teacher123!');
  console.log('Student account: student1@example.com / Student123!');
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
