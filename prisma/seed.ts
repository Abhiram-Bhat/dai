import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  // Create sample admins
  const admins = [
    {
      name: 'Sarah Johnson',
      email: 'sarah.j@school.edu',
      gradeScope: '8',
      regionScope: 'East',
      role: 'admin'
    },
    {
      name: 'Michael Chen',
      email: 'michael.c@school.edu',
      gradeScope: '7-9',
      regionScope: 'West',
      role: 'admin'
    },
    {
      name: 'Emily Rodriguez',
      email: 'emily.r@school.edu',
      gradeScope: '6-10',
      regionScope: null,
      role: 'super_admin'
    }
  ];

  for (const admin of admins) {
    await prisma.admin.upsert({
      where: { email: admin.email },
      update: admin,
      create: admin
    });
  }

  // Create sample students
  const students = [
    { studentName: 'Alice Smith', grade: 8, class: 'A', homeworkStatus: 'submitted', quizScore: 85, quizDate: new Date('2024-01-15'), region: 'East' },
    { studentName: 'Bob Johnson', grade: 8, class: 'B', homeworkStatus: 'pending', quizScore: null, quizDate: new Date('2024-01-16'), region: 'East' },
    { studentName: 'Charlie Brown', grade: 7, class: 'A', homeworkStatus: 'submitted', quizScore: 92, quizDate: new Date('2024-01-14'), region: 'West' },
    { studentName: 'Diana Prince', grade: 9, class: 'C', homeworkStatus: 'submitted', quizScore: 78, quizDate: new Date('2024-01-13'), region: 'North' },
    { studentName: 'Edward Norton', grade: 6, class: 'B', homeworkStatus: 'pending', quizScore: null, quizDate: new Date('2024-01-17'), region: 'South' },
    { studentName: 'Fiona Green', grade: 8, class: 'A', homeworkStatus: 'submitted', quizScore: 88, quizDate: new Date('2024-01-15'), region: 'East' },
    { studentName: 'George Wilson', grade: 7, class: 'C', homeworkStatus: 'submitted', quizScore: 76, quizDate: new Date('2024-01-14'), region: 'West' },
    { studentName: 'Hannah Lee', grade: 9, class: 'B', homeworkStatus: 'pending', quizScore: null, quizDate: new Date('2024-01-18'), region: 'North' },
    { studentName: 'Ian McKellen', grade: 10, class: 'A', homeworkStatus: 'submitted', quizScore: 95, quizDate: new Date('2024-01-12'), region: 'South' },
    { studentName: 'Julia Roberts', grade: 6, class: 'C', homeworkStatus: 'submitted', quizScore: 82, quizDate: new Date('2024-01-16'), region: 'East' },
    { studentName: 'Kevin Hart', grade: 8, class: 'B', homeworkStatus: 'pending', quizScore: null, quizDate: new Date('2024-01-19'), region: 'West' },
    { studentName: 'Laura Palmer', grade: 7, class: 'A', homeworkStatus: 'submitted', quizScore: 89, quizDate: new Date('2024-01-15'), region: 'North' },
    { studentName: 'Mark Zuckerberg', grade: 9, class: 'C', homeworkStatus: 'submitted', quizScore: 91, quizDate: new Date('2024-01-14'), region: 'South' },
    { studentName: 'Nancy Drew', grade: 6, class: 'B', homeworkStatus: 'pending', quizScore: null, quizDate: new Date('2024-01-20'), region: 'East' },
    { studentName: 'Oscar Wilde', grade: 10, class: 'A', homeworkStatus: 'submitted', quizScore: 87, quizDate: new Date('2024-01-13'), region: 'West' },
    { studentName: 'Penelope Cruz', grade: 8, class: 'C', homeworkStatus: 'submitted', quizScore: 84, quizDate: new Date('2024-01-16'), region: 'North' },
    { studentName: 'Quentin Tarantino', grade: 7, class: 'B', homeworkStatus: 'pending', quizScore: null, quizDate: new Date('2024-01-21'), region: 'South' },
    { studentName: 'Rachel Green', grade: 9, class: 'A', homeworkStatus: 'submitted', quizScore: 93, quizDate: new Date('2024-01-15'), region: 'East' },
    { studentName: 'Steve Jobs', grade: 6, class: 'C', homeworkStatus: 'submitted', quizScore: 79, quizDate: new Date('2024-01-14'), region: 'West' },
    { studentName: 'Tina Fey', grade: 10, class: 'B', homeworkStatus: 'pending', quizScore: null, quizDate: new Date('2024-01-22'), region: 'North' },
    { studentName: 'Uma Thurman', grade: 8, class: 'A', homeworkStatus: 'submitted', quizScore: 86, quizDate: new Date('2024-01-17'), region: 'South' },
    { studentName: 'Victor Hugo', grade: 7, class: 'C', homeworkStatus: 'submitted', quizScore: 90, quizDate: new Date('2024-01-16'), region: 'East' },
    { studentName: 'Wendy Williams', grade: 9, class: 'B', homeworkStatus: 'pending', quizScore: null, quizDate: new Date('2024-01-23'), region: 'West' },
    { studentName: 'Xavier Charles', grade: 6, class: 'A', homeworkStatus: 'submitted', quizScore: 83, quizDate: new Date('2024-01-15'), region: 'North' },
    { studentName: 'Yoko Ono', grade: 10, class: 'C', homeworkStatus: 'submitted', quizScore: 94, quizDate: new Date('2024-01-14'), region: 'South' },
    { studentName: 'Zack Snyder', grade: 8, class: 'B', homeworkStatus: 'pending', quizScore: null, quizDate: new Date('2024-01-24'), region: 'East' }
  ];

  for (const student of students) {
    await prisma.student.create({
      data: student
    });
  }

  console.log('Database seeded successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });