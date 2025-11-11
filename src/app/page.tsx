'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Loader2, Search, Users, BookOpen, TrendingUp, AlertCircle } from 'lucide-react';
import { Admin, Student } from '@prisma/client';
import { AdminWithPermissions, RoleManager } from '@/lib/role-manager';
import { QueryResult } from '@/lib/query-engine';

// Sample admin data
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

export default function Home() {
  const [selectedAdmin, setSelectedAdmin] = useState<AdminWithPermissions | null>(null);
  const [query, setQuery] = useState('');
  const [isQuerying, setIsQuerying] = useState(false);
  const [queryResult, setQueryResult] = useState<QueryResult | null>(null);
  const [allStudents, setAllStudents] = useState<Student[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Initialize with first admin
  useEffect(() => {
    if (sampleAdmins.length > 0 && !selectedAdmin) {
      const adminWithPermissions = RoleManager.getAdminPermissions(sampleAdmins[0]);
      setSelectedAdmin(adminWithPermissions);
    }
  }, []);

  // Load all students for the selected admin
  useEffect(() => {
    if (selectedAdmin) {
      loadStudents();
    }
  }, [selectedAdmin]);

  const loadStudents = async () => {
    if (!selectedAdmin) return;
    
    setIsLoading(true);
    try {
      const response = await fetch('/api/students', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ adminId: selectedAdmin.id }),
      });

      if (response.ok) {
        const students = await response.json();
        setAllStudents(students);
      }
    } catch (error) {
      console.error('Error loading students:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuery = async () => {
    if (!query.trim() || !selectedAdmin) return;

    setIsQuerying(true);
    try {
      const response = await fetch('/api/query', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          query: query,
          adminId: selectedAdmin.id 
        }),
      });

      if (response.ok) {
        const result = await response.json();
        setQueryResult(result);
      } else {
        const error = await response.json();
        setQueryResult({
          success: false,
          message: error.error || 'An error occurred while processing your query.'
        });
      }
    } catch (error) {
      console.error('Error executing query:', error);
      setQueryResult({
        success: false,
        message: 'An error occurred while processing your query.'
      });
    } finally {
      setIsQuerying(false);
    }
  };

  const handleAdminChange = (adminId: string) => {
    const admin = sampleAdmins.find(a => a.id === adminId);
    if (admin) {
      setSelectedAdmin(RoleManager.getAdminPermissions(admin));
      setQueryResult(null);
      setQuery('');
    }
  };

  const getStatusBadge = (status: string) => {
    return (
      <Badge variant={status === 'submitted' ? 'default' : 'secondary'}>
        {status}
      </Badge>
    );
  };

  const getScoreBadge = (score: number | null) => {
    if (score === null) {
      return <Badge variant="outline">No Score</Badge>;
    }
    let variant = 'default';
    if (score < 60) variant = 'destructive';
    else if (score < 80) variant = 'secondary';
    
    return <Badge variant={variant}>{score}%</Badge>;
  };

  const exampleQueries = [
    "Which students in Grade 8 have not submitted their homework?",
    "Show me students with quiz scores above 80",
    "Find all students from East region",
    "List students with pending homework",
    "Show me Grade 7 students from West region"
  ];

  return (
    <div className="min-h-screen bg-background p-4">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-bold">Dumroo AI Query System</h1>
          <p className="text-muted-foreground">
            Natural Language Queries for Student Data Management
          </p>
        </div>

        {/* Admin Selector */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Admin Role Selection
            </CardTitle>
            <CardDescription>
              Select an admin role to simulate different access permissions
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Select onValueChange={handleAdminChange} defaultValue={sampleAdmins[0]?.id}>
              <SelectTrigger>
                <SelectValue placeholder="Select admin" />
              </SelectTrigger>
              <SelectContent>
                {sampleAdmins.map((admin) => (
                  <SelectItem key={admin.id} value={admin.id}>
                    <div className="flex flex-col">
                      <span className="font-medium">{admin.name}</span>
                      <span className="text-sm text-muted-foreground">
                        {admin.role === 'super_admin' ? 'Super Admin' : `Grade ${admin.gradeScope} | ${admin.regionScope || 'All Regions'}`}
                      </span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            
            {selectedAdmin && (
              <div className="mt-4 p-3 bg-muted rounded-lg">
                <div className="text-sm space-y-1">
                  <div><strong>Role:</strong> {selectedAdmin.role === 'super_admin' ? 'Super Administrator' : 'Administrator'}</div>
                  <div><strong>Grade Access:</strong> {selectedAdmin.canAccessAllGrades ? 'All Grades (6-10)' : `Grades ${selectedAdmin.accessibleGrades.join(', ')}`}</div>
                  <div><strong>Region Access:</strong> {selectedAdmin.canAccessAllRegions ? 'All Regions' : selectedAdmin.accessibleRegions.join(', ')}</div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Query Interface */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Search className="h-5 w-5" />
              Natural Language Query
            </CardTitle>
            <CardDescription>
              Ask questions about student data in plain English
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-2">
              <Input
                placeholder="e.g., Which students in Grade 8 have not submitted their homework?"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleQuery()}
                className="flex-1"
              />
              <Button 
                onClick={handleQuery} 
                disabled={!query.trim() || isQuerying || !selectedAdmin}
              >
                {isQuerying ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Search className="h-4 w-4" />
                )}
                {isQuerying ? 'Processing...' : 'Query'}
              </Button>
            </div>

            {/* Example Queries */}
            <div className="space-y-2">
              <p className="text-sm font-medium">Example queries:</p>
              <div className="flex flex-wrap gap-2">
                {exampleQueries.map((exampleQuery, index) => (
                  <Button
                    key={index}
                    variant="outline"
                    size="sm"
                    onClick={() => setQuery(exampleQuery)}
                    className="text-xs h-auto py-2 px-3 whitespace-normal text-left"
                  >
                    {exampleQuery}
                  </Button>
                ))}
              </div>
            </div>

            {/* Query Results */}
            {queryResult && (
              <div className="space-y-3">
                {queryResult.success ? (
                  <Alert>
                    <TrendingUp className="h-4 w-4" />
                    <AlertDescription>
                      Found {queryResult.filteredCount} matching student{queryResult.filteredCount !== 1 ? 's' : ''}
                      {queryResult.totalCount !== undefined && queryResult.filteredCount !== queryResult.totalCount && 
                        ` (${queryResult.totalCount} total, some filtered due to access restrictions)`
                      }
                    </AlertDescription>
                  </Alert>
                ) : (
                  <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>{queryResult.message}</AlertDescription>
                  </Alert>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Data Display */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BookOpen className="h-5 w-5" />
              Student Data
            </CardTitle>
            <CardDescription>
              {queryResult?.success ? 'Query Results' : 'All Accessible Students'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex justify-center py-8">
                <Loader2 className="h-8 w-8 animate-spin" />
              </div>
            ) : (
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Student Name</TableHead>
                      <TableHead>Grade</TableHead>
                      <TableHead>Class</TableHead>
                      <TableHead>Homework</TableHead>
                      <TableHead>Quiz Score</TableHead>
                      <TableHead>Quiz Date</TableHead>
                      <TableHead>Region</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {(queryResult?.success ? queryResult.data : allStudents)?.map((student) => (
                      <TableRow key={student.id}>
                        <TableCell className="font-medium">{student.studentName}</TableCell>
                        <TableCell>{student.grade}</TableCell>
                        <TableCell>{student.class}</TableCell>
                        <TableCell>{getStatusBadge(student.homeworkStatus)}</TableCell>
                        <TableCell>{getScoreBadge(student.quizScore)}</TableCell>
                        <TableCell>{student.quizDate ? new Date(student.quizDate).toLocaleDateString() : 'N/A'}</TableCell>
                        <TableCell>{student.region}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                {(!queryResult?.success && allStudents.length === 0) && (
                  <div className="text-center py-8 text-muted-foreground">
                    No students found for the selected admin permissions.
                  </div>
                )}
                {queryResult?.success && (!queryResult.data || queryResult.data.length === 0) && (
                  <div className="text-center py-8 text-muted-foreground">
                    No students match your query criteria.
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Footer */}
        <div className="text-center text-sm text-muted-foreground py-4">
          Developed by Abhiram Bhat for the Dumroo.ai AI Developer Assignment
        </div>
      </div>
    </div>
  );
}