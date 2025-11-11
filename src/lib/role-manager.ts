import { Admin, Student } from '@prisma/client';

export interface AdminWithPermissions extends Admin {
  canAccessAllGrades: boolean;
  canAccessAllRegions: boolean;
  accessibleGrades: number[];
  accessibleRegions: string[];
}

export class RoleManager {
  /**
   * Parse grade scope string into array of grades
   * Examples: "8" -> [8], "7-9" -> [7,8,9], "6-10" -> [6,7,8,9,10]
   */
  static parseGradeScope(gradeScope: string | null): number[] {
    if (!gradeScope) return [];
    
    if (gradeScope.includes('-')) {
      const [start, end] = gradeScope.split('-').map(g => parseInt(g.trim()));
      if (isNaN(start) || isNaN(end)) return [];
      
      const grades = [];
      for (let i = start; i <= end; i++) {
        grades.push(i);
      }
      return grades;
    }
    
    const grade = parseInt(gradeScope);
    return isNaN(grade) ? [] : [grade];
  }

  /**
   * Parse region scope string into array of regions
   */
  static parseRegionScope(regionScope: string | null): string[] {
    if (!regionScope) return [];
    return regionScope.split(',').map(r => r.trim()).filter(r => r.length > 0);
  }

  /**
   * Get admin permissions including parsed scopes
   */
  static getAdminPermissions(admin: Admin): AdminWithPermissions {
    const accessibleGrades = this.parseGradeScope(admin.gradeScope);
    const accessibleRegions = this.parseRegionScope(admin.regionScope);
    
    return {
      ...admin,
      canAccessAllGrades: admin.role === 'super_admin' || !admin.gradeScope,
      canAccessAllRegions: admin.role === 'super_admin' || !admin.regionScope,
      accessibleGrades,
      accessibleRegions
    };
  }

  /**
   * Check if admin can access a specific student's data
   */
  static canAccessStudent(admin: AdminWithPermissions, student: Student): boolean {
    // Super admins can access everything
    if (admin.role === 'super_admin') return true;
    
    // Check grade access
    if (!admin.canAccessAllGrades && !admin.accessibleGrades.includes(student.grade)) {
      return false;
    }
    
    // Check region access
    if (!admin.canAccessAllRegions && !admin.accessibleRegions.includes(student.region)) {
      return false;
    }
    
    return true;
  }

  /**
   * Filter students based on admin permissions
   */
  static filterStudentsForAdmin(admin: AdminWithPermissions, students: Student[]): Student[] {
    if (admin.role === 'super_admin') return students;
    
    return students.filter(student => this.canAccessStudent(admin, student));
  }

  /**
   * Check if admin can query a specific grade
   */
  static canAccessGrade(admin: AdminWithPermissions, grade: number): boolean {
    return admin.canAccessAllGrades || admin.accessibleGrades.includes(grade);
  }

  /**
   * Check if admin can query a specific region
   */
  static canAccessRegion(admin: AdminWithPermissions, region: string): boolean {
    return admin.canAccessAllRegions || admin.accessibleRegions.includes(region);
  }

  /**
   * Get access denied message
   */
  static getAccessDeniedMessage(): string {
    return "Access Denied: You don't have permission to view this data.";
  }
}