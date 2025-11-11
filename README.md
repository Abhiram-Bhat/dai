# 🚀 Dumroo AI Natural Query System

An intelligent system that understands natural English queries and fetches filtered data from student records while enforcing role-based access control - completely offline with no external API dependencies.

## 📋 Project Overview

This system allows administrators to ask questions about student data in plain English and receive instant, filtered results based on their access permissions. The system uses advanced local natural language processing to parse queries and converts them into database queries, ensuring that admins can only view data within their assigned scope.

## ✨ Key Features

- 🧠 **Local Natural Language Processing**: Advanced pattern matching without external APIs
- 🔐 **Role-Based Access Control**: Admins can only view assigned grades/regions
- 📊 **Real-time Data Filtering**: Instant results with visual indicators
- 🎨 **Modern UI**: Clean, responsive interface built with shadcn/ui
- 🚀 **100% Offline**: No external API keys or dependencies required

## 🛠️ Technology Stack

- **Frontend**: Next.js 15 with TypeScript
- **UI Components**: shadcn/ui with Tailwind CSS
- **Database**: SQLite with Prisma ORM
- **Natural Language Processing**: Custom pattern matching engine
- **Icons**: Lucide React

## 📊 Database Schema

### Admin Model
- `name`: Administrator name
- `email`: Unique email identifier
- `gradeScope`: Accessible grades (e.g., "8", "7-9", "6-10")
- `regionScope`: Accessible regions (e.g., "East", "West")
- `role`: admin or super_admin

### Student Model
- `studentName`: Full student name
- `grade`: Grade level (6-10)
- `class`: Class section (A, B, C)
- `homeworkStatus`: "submitted" or "pending"
- `quizScore`: Quiz score (0-100)
- `quizDate`: Date of quiz
- `region`: Geographic region ("East", "West", "North", "South")

## 🚀 Installation & Setup

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Set up the database**:
   ```bash
   npm run db:push
   npx tsx prisma/seed.ts
   ```

3. **Start the development server**:
   ```bash
   npm run dev
   ```

4. **Open your browser**:
   Navigate to [http://localhost:3000](http://localhost:3000)

## 👥 Admin Roles & Permissions

### Example Admins

1. **Sarah Johnson** (Grade 8, East Region)
   - Can only view Grade 8 students from East region
   - Limited to specific grade and regional data

2. **Michael Chen** (Grades 7-9, West Region)
   - Can view students in grades 7, 8, and 9
   - Limited to West region data only

3. **Emily Rodriguez** (Super Admin)
   - Can access all grades (6-10)
   - Can access all regions
   - Full system access

## 💬 Example Queries

The system supports sophisticated natural language understanding with these patterns:

### Basic Queries
- "Which students haven't submitted homework yet?"
- "Show me students with quiz scores above 80"
- "Find all students from East region"

### Advanced Queries
- "Which students in Grade 8 have not submitted their homework?"
- "Show me performance data for Grade 8 from last week"
- "List all students named Alice"
- "Find Grade 7 students from West region with pending homework"

### Temporal Queries
- "Show me students who took quizzes this week"
- "Find students from yesterday"
- "List all quiz scores from last month"

### Performance Queries
- "Show me failing students" (below 60)
- "Find excellent students" (90 and above)
- "List students with good scores" (80 and above)

### Access Control Examples
- If Sarah Johnson queries "Show me Grade 7 students", she'll get: 
  > "Access Denied: You don't have permission to view this data."

- If Michael Chen queries "Show me students from North region", he'll get:
  > "Access Denied: You don't have permission to view this data."

## 🧠 Natural Language Processing Engine

The system uses a sophisticated local NLP engine that supports:

### Grade Detection
- "Grade 8 students", "8th grade", "students in grade 8"
- Multiple grades: "Grade 7 and 8", "Grades 7-9"

### Status Recognition
- **Pending**: "not submitted", "pending", "haven't submitted", "missing", "incomplete"
- **Submitted**: "submitted", "complete", "turned in", "done"

### Score Analysis
- **Above**: "above 80", "over 85", "more than 90", "80+"
- **Below**: "below 60", "under 70", "less than 75"
- **Range**: "between 70 and 85", "70 to 85"
- **Qualitative**: "failing" (<60), "good" (80+), "excellent" (90+)

### Temporal Understanding
- **Relative**: "today", "yesterday", "this week", "last week", "next week"
- **Absolute**: "01/15/2024", "2024-01-15"

### Name Search
- "Find students named Alice", "Show me Alice", "Alice Smith"

## 🏗️ Project Structure

```
src/
├── app/
│   ├── api/
│   │   ├── query/          # Query processing API
│   │   └── students/       # Student data API
│   ├── page.tsx            # Main dashboard UI
│   └── layout.tsx          # App layout
├── components/ui/          # shadcn/ui components
├── lib/
│   ├── db.ts              # Database connection
│   ├── query-engine.ts    # Local NLP query processing
│   ├── role-manager.ts    # Access control logic
│   └── utils.ts           # Utility functions
└── prisma/
    ├── schema.prisma      # Database schema
    └── seed.ts           # Sample data generator
```

## 🔧 Core Components

### Query Engine (`src/lib/query-engine.ts`)
- **Local NLP Processing**: Advanced pattern matching without external APIs
- **Multi-pattern Recognition**: Supports dozens of query patterns
- **Temporal Intelligence**: Handles relative and absolute dates
- **Fallback Logic**: Robust parsing with multiple matching strategies
- **Role Integration**: Seamlessly integrates with access control

### Role Manager (`src/lib/role-manager.ts`)
- **Permission Management**: Comprehensive admin permission system
- **Scope Parsing**: Intelligent grade and region scope parsing
- **Access Enforcement**: Strict access control with clear messages
- **Data Filtering**: Automatic filtering based on permissions

### Main Dashboard (`src/app/page.tsx`)
- **Interactive Interface**: User-friendly query input
- **Role Visualization**: Clear permission display
- **Real-time Results**: Instant query processing
- **Responsive Design**: Works on all devices

## 📝 API Endpoints

### POST `/api/query`
Processes natural language queries with local NLP and role-based filtering.

**Request Body**:
```json
{
  "query": "Which students in Grade 8 have not submitted their homework?",
  "adminId": "1"
}
```

**Response**:
```json
{
  "success": true,
  "data": [...],
  "filteredCount": 5,
  "totalCount": 5
}
```

### POST `/api/students`
Retrieves all students accessible to the specified admin.

**Request Body**:
```json
{
  "adminId": "1"
}
```

## 🎯 Usage Guide

1. **Select an Admin Role**: Choose from the dropdown to simulate different access levels
2. **View Permissions**: Your current access scope is displayed below the selector
3. **Enter a Query**: Type your question in plain English or use an example query
4. **View Results**: Results are filtered based on your role permissions
5. **Analyze Data**: Use the table to review student information and performance

## 🔒 Security Features

- **Role-Based Access**: Each admin is restricted to their assigned scope
- **Query Validation**: All queries are validated before execution
- **Data Filtering**: Results are automatically filtered based on permissions
- **Access Denied Messages**: Clear feedback when access is restricted
- **No External Dependencies**: All processing happens locally

## 🎨 UI Features

- **Responsive Design**: Works on desktop and mobile devices
- **Status Badges**: Visual indicators for homework status and quiz scores
- **Loading States**: Smooth loading animations during data processing
- **Error Handling**: User-friendly error messages and feedback
- **Example Queries**: Quick-start buttons for common queries

## 🚀 Demo Script

For recording a 1-minute demo video:

1. **Introduction** (10s): Show the main dashboard and explain the project purpose
2. **Role Selection** (15s): Switch between different admin roles and show permission changes
3. **Query Examples** (20s): Demonstrate 2-3 different natural language queries
4. **Access Control** (10s): Show an access denied example when querying outside permissions
5. **Results Display** (5s): Highlight the filtered results and data visualization

## 🔍 Query Pattern Examples

The system recognizes hundreds of natural language patterns:

### Grade Patterns
- "Grade 8 students", "8th grade", "students in grade 8"
- "Grade 7 and 8", "Grades 7-9", "7th, 8th, and 9th grade"

### Status Patterns
- **Homework**: "not submitted", "pending", "missing", "incomplete", "submitted", "complete", "turned in"
- **Performance**: "failing", "excellent", "good", "outstanding"

### Score Patterns
- "above 80", "over 85", "more than 90", "80+"
- "below 60", "under 70", "less than 75"
- "between 70 and 85", "70 to 85"

### Time Patterns
- "today", "yesterday", "this week", "last week", "next week"
- "01/15/2024", "2024-01-15", "01-15-2024"

### Name Patterns
- "students named Alice", "find Alice", "Alice Smith"
- "show me [name]", "list [name]"
