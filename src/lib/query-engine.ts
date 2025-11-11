import { db } from '@/lib/db';
import { Student } from '@prisma/client';
import { AdminWithPermissions, RoleManager } from '@/lib/role-manager';

export interface QueryResult {
  success: boolean;
  data?: Student[];
  message?: string;
  filteredCount?: number;
  totalCount?: number;
}

export interface QueryFilter {
  grades?: number[];
  regions?: string[];
  homeworkStatus?: string[];
  classes?: string[];
  minScore?: number;
  maxScore?: number;
  dateFrom?: Date;
  dateTo?: Date;
  textSearch?: string;
}

export class QueryEngine {
  /**
   * Parse natural language query into structured filters using local keyword matching
   */
  async parseNaturalLanguageQuery(query: string): Promise<QueryFilter> {
    const filters: QueryFilter = {};
    const lowerQuery = query.toLowerCase();

    // Grade detection - improved patterns
    const gradePatterns = [
      /grade\s*(\d+)/gi,
      /(\d+)(?:st|nd|rd|th)?\s*grade/gi,
      /class\s*(\d+)/gi,
      /students?\s+in\s+grade\s*(\d+)/gi,
      /grade\s*(\d+)\s+students?/gi
    ];

    for (const pattern of gradePatterns) {
      const matches = [...query.matchAll(pattern)];
      if (matches.length > 0) {
        const grades = matches.map(match => parseInt(match[1])).filter(g => g >= 6 && g <= 10);
        if (grades.length > 0) {
          filters.grades = [...new Set(grades)]; // Remove duplicates
          break;
        }
      }
    }

    // Homework status detection - comprehensive patterns
    if (lowerQuery.includes('not submitted') || 
        lowerQuery.includes('pending') || 
        lowerQuery.includes('haven\'t submitted') ||
        lowerQuery.includes('hasn\'t submitted') ||
        lowerQuery.includes('did not submit') ||
        lowerQuery.includes('didn\'t submit') ||
        lowerQuery.includes('haven\'t turned in') ||
        lowerQuery.includes('missing') ||
        lowerQuery.includes('incomplete')) {
      filters.homeworkStatus = ['pending'];
    } else if (lowerQuery.includes('submitted') || 
               lowerQuery.includes('complete') ||
               lowerQuery.includes('turned in') ||
               lowerQuery.includes('done')) {
      filters.homeworkStatus = ['submitted'];
    }

    // Region detection
    const regions = ['east', 'west', 'north', 'south'];
    const foundRegions = regions.filter(region => 
      lowerQuery.includes(region) || 
      lowerQuery.includes(region + ' region') ||
      lowerQuery.includes(region + ' area')
    );
    if (foundRegions.length > 0) {
      filters.regions = foundRegions.map(r => r.charAt(0).toUpperCase() + r.slice(1));
    }

    // Class detection
    const classMatch = query.match(/class\s+([a-c])/i) || 
                      query.match(/section\s+([a-c])/i) ||
                      query.match(/([a-c])\s*class/i);
    if (classMatch) {
      filters.classes = [classMatch[1].toUpperCase()];
    }

    // Score detection - enhanced patterns
    const scorePatterns = [
      { pattern: /(?:above|over|more than|greater than)\s*(\d+)/gi, type: 'min' },
      { pattern: /(\d+)\s*(?:or above|\+)/gi, type: 'min' },
      { pattern: /(?:below|under|less than)\s*(\d+)/gi, type: 'max' },
      { pattern: /(\d+)\s*(?:or below|-)/gi, type: 'max' },
      { pattern: /between\s*(\d+)\s*and\s*(\d+)/gi, type: 'range' },
      { pattern: /(\d+)\s*to\s*(\d+)/gi, type: 'range' }
    ];

    for (const { pattern, type } of scorePatterns) {
      const match = query.match(pattern);
      if (match) {
        if (type === 'min') {
          const score = parseInt(match[1]);
          if (score >= 0 && score <= 100) {
            filters.minScore = Math.min(score + 1, 100);
          }
        } else if (type === 'max') {
          const score = parseInt(match[1]);
          if (score >= 0 && score <= 100) {
            filters.maxScore = Math.max(score - 1, 0);
          }
        } else if (type === 'range' && match[2]) {
          const minScore = parseInt(match[1]);
          const maxScore = parseInt(match[2]);
          if (minScore >= 0 && maxScore <= 100 && minScore <= maxScore) {
            filters.minScore = minScore;
            filters.maxScore = maxScore;
          }
        }
        break;
      }
    }

    // Date detection - enhanced temporal patterns
    const now = new Date();
    const currentYear = now.getFullYear();
    
    // Relative date patterns
    if (lowerQuery.includes('today')) {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);
      filters.dateFrom = today;
      filters.dateTo = tomorrow;
    } else if (lowerQuery.includes('yesterday')) {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      yesterday.setHours(0, 0, 0, 0);
      const today = new Date(yesterday);
      today.setDate(today.getDate() + 1);
      filters.dateFrom = yesterday;
      filters.dateTo = today;
    } else if (lowerQuery.includes('this week')) {
      const startOfWeek = new Date(now);
      startOfWeek.setDate(now.getDate() - now.getDay());
      startOfWeek.setHours(0, 0, 0, 0);
      filters.dateFrom = startOfWeek;
    } else if (lowerQuery.includes('last week')) {
      const startOfLastWeek = new Date(now);
      startOfLastWeek.setDate(now.getDate() - now.getDay() - 7);
      startOfLastWeek.setHours(0, 0, 0, 0);
      const endOfLastWeek = new Date(startOfLastWeek);
      endOfLastWeek.setDate(endOfLastWeek.getDate() + 7);
      filters.dateFrom = startOfLastWeek;
      filters.dateTo = endOfLastWeek;
    } else if (lowerQuery.includes('next week')) {
      const startOfNextWeek = new Date(now);
      startOfNextWeek.setDate(now.getDate() - now.getDay() + 7);
      startOfNextWeek.setHours(0, 0, 0, 0);
      const endOfNextWeek = new Date(startOfNextWeek);
      endOfNextWeek.setDate(endOfNextWeek.getDate() + 7);
      filters.dateFrom = startOfNextWeek;
      filters.dateTo = endOfNextWeek;
    } else if (lowerQuery.includes('this month')) {
      const startOfMonth = new Date(currentYear, now.getMonth(), 1);
      filters.dateFrom = startOfMonth;
    } else if (lowerQuery.includes('last month')) {
      const startOfLastMonth = new Date(currentYear, now.getMonth() - 1, 1);
      const endOfLastMonth = new Date(currentYear, now.getMonth(), 0);
      filters.dateFrom = startOfLastMonth;
      filters.dateTo = endOfLastMonth;
    }

    // Specific date patterns
    const datePatterns = [
      /(\d{1,2})\/(\d{1,2})\/(\d{4})/, // MM/DD/YYYY
      /(\d{4})-(\d{1,2})-(\d{1,2})/, // YYYY-MM-DD
      /(\d{1,2})-(\d{1,2})-(\d{4})/  // MM-DD-YYYY
    ];

    for (const pattern of datePatterns) {
      const match = query.match(pattern);
      if (match) {
        let year, month, day;
        if (pattern.source.includes('YYYY')) {
          [, year, month, day] = match.map(Number);
        } else {
          [, month, day, year] = match.map(Number);
        }
        
        const date = new Date(year, month - 1, day);
        if (!isNaN(date.getTime())) {
          filters.dateFrom = new Date(date);
          filters.dateTo = new Date(date);
          filters.dateTo.setDate(filters.dateTo.getDate() + 1);
          break;
        }
      }
    }

    // Name search - enhanced patterns
    const namePatterns = [
      /(?:students?\s+named?|students?\s+called?|students?\s+with\s+name)\s+([a-zA-Z\s]+)/i,
      /(?:find|show|list|get)\s+([a-zA-Z\s]+?)(?:\s+students?|\s+from|\s+in|\s+with|$)/i,
      /([a-zA-Z\s]+?)(?:\s+is\s+a|\s+is\s+an|\s+has|\s+did|\s+was)/i
    ];

    for (const pattern of namePatterns) {
      const match = query.match(pattern);
      if (match && match[1]) {
        const name = match[1].trim();
        if (name.length > 2 && !name.toLowerCase().includes('student')) {
          filters.textSearch = name;
          break;
        }
      }
    }

    // Special queries
    if (lowerQuery.includes('all') || lowerQuery.includes('everyone')) {
      // Return all accessible data - no additional filters needed
    }

    if (lowerQuery.includes('failing') || lowerQuery.includes('failed')) {
      filters.maxScore = 59; // Below 60 is failing
    }

    if (lowerQuery.includes('excellent') || lowerQuery.includes('outstanding')) {
      filters.minScore = 90;
    }

    if (lowerQuery.includes('good') || lowerQuery.includes('well')) {
      filters.minScore = 80;
    }

    return filters;
  }

  /**
   * Normalize and validate filters
   */
  private normalizeFilters(filters: QueryFilter): QueryFilter {
    const normalized: QueryFilter = {};

    if (filters.grades && Array.isArray(filters.grades)) {
      normalized.grades = filters.grades.filter(g => g >= 6 && g <= 10);
    }

    if (filters.regions && Array.isArray(filters.regions)) {
      const validRegions = ['East', 'West', 'North', 'South'];
      normalized.regions = filters.regions.filter(r => validRegions.includes(r));
    }

    if (filters.homeworkStatus && Array.isArray(filters.homeworkStatus)) {
      const validStatuses = ['submitted', 'pending'];
      normalized.homeworkStatus = filters.homeworkStatus.filter(s => validStatuses.includes(s));
    }

    if (filters.classes && Array.isArray(filters.classes)) {
      const validClasses = ['A', 'B', 'C'];
      normalized.classes = filters.classes.filter(c => validClasses.includes(c));
    }

    if (filters.minScore !== undefined) {
      normalized.minScore = Math.max(0, Math.min(100, filters.minScore));
    }

    if (filters.maxScore !== undefined) {
      normalized.maxScore = Math.max(0, Math.min(100, filters.maxScore));
    }

    if (filters.dateFrom) {
      normalized.dateFrom = new Date(filters.dateFrom);
    }

    if (filters.dateTo) {
      normalized.dateTo = new Date(filters.dateTo);
    }

    if (filters.textSearch) {
      normalized.textSearch = filters.textSearch.trim();
    }

    return normalized;
  }

  /**
   * Apply filters to database query
   */
  private async applyFilters(filters: QueryFilter) {
    let whereClause: any = {};

    if (filters.grades && filters.grades.length > 0) {
      whereClause.grade = { in: filters.grades };
    }

    if (filters.regions && filters.regions.length > 0) {
      whereClause.region = { in: filters.regions };
    }

    if (filters.homeworkStatus && filters.homeworkStatus.length > 0) {
      whereClause.homeworkStatus = { in: filters.homeworkStatus };
    }

    if (filters.classes && filters.classes.length > 0) {
      whereClause.class = { in: filters.classes };
    }

    if (filters.minScore !== undefined || filters.maxScore !== undefined) {
      whereClause.quizScore = {};
      if (filters.minScore !== undefined) {
        whereClause.quizScore.gte = filters.minScore;
      }
      if (filters.maxScore !== undefined) {
        whereClause.quizScore.lte = filters.maxScore;
      }
    }

    if (filters.dateFrom || filters.dateTo) {
      whereClause.quizDate = {};
      if (filters.dateFrom) {
        whereClause.quizDate.gte = filters.dateFrom;
      }
      if (filters.dateTo) {
        whereClause.quizDate.lte = filters.dateTo;
      }
    }

    if (filters.textSearch) {
      whereClause.studentName = {
        contains: filters.textSearch,
        mode: 'insensitive'
      };
    }

    return whereClause;
  }

  /**
   * Execute query with role-based access control
   */
  async executeQuery(
    query: string, 
    admin: AdminWithPermissions
  ): Promise<QueryResult> {
    try {
      // Parse natural language query using local processing
      const filters = await this.parseNaturalLanguageQuery(query);

      // Check if admin has permission for the requested grades/regions
      if (filters.grades) {
        const hasGradeAccess = filters.grades.every(grade => 
          RoleManager.canAccessGrade(admin, grade)
        );
        if (!hasGradeAccess) {
          return {
            success: false,
            message: RoleManager.getAccessDeniedMessage()
          };
        }
      }

      if (filters.regions) {
        const hasRegionAccess = filters.regions.every(region => 
          RoleManager.canAccessRegion(admin, region)
        );
        if (!hasRegionAccess) {
          return {
            success: false,
            message: RoleManager.getAccessDeniedMessage()
          };
        }
      }

      // Apply filters and get all matching students
      const whereClause = await this.applyFilters(filters);
      const allMatchingStudents = await db.student.findMany({
        where: whereClause,
        orderBy: [
          { grade: 'asc' },
          { class: 'asc' },
          { studentName: 'asc' }
        ]
      });

      // Filter results based on admin permissions
      const filteredStudents = RoleManager.filterStudentsForAdmin(
        admin, 
        allMatchingStudents
      );

      return {
        success: true,
        data: filteredStudents,
        filteredCount: filteredStudents.length,
        totalCount: allMatchingStudents.length
      };

    } catch (error) {
      console.error('Error executing query:', error);
      return {
        success: false,
        message: 'An error occurred while processing your query. Please try again.'
      };
    }
  }

  /**
   * Get all students accessible to admin
   */
  async getAllStudentsForAdmin(admin: AdminWithPermissions): Promise<Student[]> {
    const allStudents = await db.student.findMany({
      orderBy: [
        { grade: 'asc' },
        { class: 'asc' },
        { studentName: 'asc' }
      ]
    });

    return RoleManager.filterStudentsForAdmin(admin, allStudents);
  }
}