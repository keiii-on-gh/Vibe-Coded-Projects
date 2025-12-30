export enum Course {
  BSIT = 'BSIT',
  BSIS = 'BSIS',
  BSCS = 'BSCS',
}

export enum YearLevel {
  THIRD = '3rd Year',
  FOURTH = '4th Year',
}

export enum SkillCategory {
  COMMUNICATION = 'Communication',
  PRINTING = 'Photocopying/Printing',
  OFFICE = 'Microsoft Office',
  NETWORKING = 'Networking',
}

export interface Student {
  id: string; // Internal ID
  name: string;
  email: string;
  course: Course;
  yearLevel: YearLevel;
  studentId: string; // School ID
}

export interface Question {
  id: string;
  category: SkillCategory;
  text: string;
  options?: string[]; // For MCQ
  correctAnswer?: string; // For MCQ
  type: 'MCQ' | 'OPEN_ENDED';
}

export interface AssessmentResult {
  id: string; // Unique Result ID (UUID)
  student: Student;
  scores: Record<SkillCategory, number>; // 0 to 100
  totalScore: number;
  deploymentRole: string;
  description: string;
  timestamp: number;
  status: 'Pending' | 'Approved' | 'Retake';
}

export interface DeploymentRule {
  role: string;
  description: string;
  weights: Record<SkillCategory, number>;
  minThreshold: number; // Minimum average score required
}