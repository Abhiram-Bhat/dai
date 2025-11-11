import { NextRequest, NextResponse } from 'next/server';
import { QueryEngine } from '@/lib/query-engine';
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
    const { query, adminId } = await request.json();

    if (!query || !adminId) {
      return NextResponse.json(
        { error: 'Query and adminId are required' },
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
    const queryEngine = new QueryEngine();
    
    const result = await queryEngine.executeQuery(query, adminWithPermissions);

    return NextResponse.json(result);
  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}