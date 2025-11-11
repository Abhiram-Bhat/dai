import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { RoleManager } from '@/lib/role-manager';
import { Admin } from '@prisma/client';

// Sample admin data - in a real app, this would come from authentication
const sampleAdmins: Admin[] = [
  {
    id: '1',
    name: 'Sarah Johnson',
    email: 'sarah.j@school.edu',
    gradeScope: '8',
    regionScope: 'East',
    role: 'admin',
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    id: '2',
    name: 'Michael Chen',
    email: 'michael.c@school.edu',
    gradeScope: '7-9',
    regionScope: 'West',
    role: 'admin',
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    id: '3',
    name: 'Emily Rodriguez',
    email: 'emily.r@school.edu',
    gradeScope: '6-10',
    regionScope: null,
    role: 'super_admin',
    createdAt: new Date(),
    updatedAt: new Date()
  }
];

export async function POST(request: NextRequest) {
  try {
    const { adminId } = await request.json();

    if (!adminId) {
      return NextResponse.json(
        { error: 'adminId is required' },
        { status: 400 }
      );
    }

    // Get admin from sample data (in real app, this would be from auth/session)
    const admin = sampleAdmins.find(a => a.id === adminId);
    if (!admin) {
      return NextResponse.json(
        { error: 'Admin not found' },
        { status: 404 }
      );
    }

    const adminWithPermissions = RoleManager.getAdminPermissions(admin);
    
    // Get all students
    const allStudents = await db.student.findMany({
      orderBy: [
        { grade: 'asc' },
        { class: 'asc' },
        { studentName: 'asc' }
      ]
    });

    // Filter based on admin permissions
    const filteredStudents = RoleManager.filterStudentsForAdmin(
      adminWithPermissions,
      allStudents
    );

    return NextResponse.json(filteredStudents);
  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}