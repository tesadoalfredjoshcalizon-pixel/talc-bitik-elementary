export interface Student {
  id: string;
  firstName: string;
  middleName?: string;
  lastName: string;
  studentId: string;
  password?: string;
  currentLevel: number;
  totalPoints: number;
  role: 'student';
}

export interface Teacher {
  id: string;
  firstName: string;
  middleName?: string;
  lastName: string;
  teacherId: string;
  password?: string;
  role: 'teacher';
}

export interface Passage {
  id: string;
  title: string;
  content: string;
  difficultyLevel: number;
  questions: Question[];
}

export interface Question {
  q: string;
  a: string[];
  correct: number;
}

export interface ReadingSession {
  id: string;
  studentId: string;
  passageId: string;
  comprehensionScore: number;
  fluencyScore: number;
  accuracyScore: number;
  difficultyLevel: number;
  timestamp: any; // Firestore Timestamp
}

export interface PasswordRequest {
  id: string;
  userId: string;
  userRole: 'student' | 'teacher';
  newPassword: string;
  status: 'pending' | 'approved' | 'rejected';
  timestamp: any;
  userName: string;
}
