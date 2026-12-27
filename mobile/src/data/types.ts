// These mirror the tables in the system design, so Supabase can replace the sample data without changing screens.
export type Track = 'indian' | 'western' | 'guitar' | 'keys';
export type Level = 'beginner' | 'intermediate';
export type Mode = 'group' | 'solo';
export type Role = 'parent' | 'teacher' | 'admin';
export type Method = 'online' | 'cash' | 'transfer';

export type Guardian = { id: string; name: string; phone: string; email: string };
export type Student = { id: string; guardianId: string; name: string; dob: string };
export type Teacher = { id: string; name: string; phone: string; tracks: Track[]; soloRate: number; /** Address of a picture. Shown in the teacher's own colour. */ photo?: string };
export type Center = { id: string; name: string };
export type Batch = { id: string; track: Track; level: Level; mode: Mode; teacherId: string; centerId?: string; weekday: number; time: string; minutes: number; capacity: number; /** What to have with you, in the school's words */ bring?: string };
export type Enrolment = { id: string; studentId: string; batchId: string; fee: number };
export type Session = { id: string; batchId: string; teacherId: string; start: number; minutes: number; flow?: string; homework?: string; logged: boolean; confirmed?: 'taken' | 'not'; reason?: string };
export type Mark = 'present' | 'absent' | 'requested' | 'moved' | 'expected';
export type Attendance = { sessionId: string; enrolmentId: string; mark: Mark; makeup?: boolean };
export type Remark = { sessionId: string; enrolmentId: string; text: string };
export type Slot = { id: string; teacherId: string; start: number; minutes: number };
export type Request = { id: string; kind: 'makeup' | 'reschedule'; enrolmentId: string; fromId: string; toSessionId?: string; toSlotId?: string; at: number; status: 'pending' | 'confirmed' | 'declined'; reason?: string };
export type Material = { id: string; track: Track; title: string; kind: 'song' | 'exercise'; /** A sample's name or a file's address. Not every song has one. */ recording?: string; teacherId: string };
export type Assignment = { id: string; materialId: string; enrolmentId: string; note: string; due: number; practised: boolean };
export type Lesson = { id: string; title: string; kind: 'Watch' | 'Read' | 'Practise' };
export type Course = { track: Track; body: string; level: string; modules: { title: string; lessons: Lesson[] }[] };
export type Invoice = { id: string; enrolmentId: string; month: string; amount: number; fine: number; due: number; paid?: { method: Method; on: number; by?: string } };
export type Report = { id: string; enrolmentId: string; month: string; body: string; approved: boolean };
export type Registration = { id: string; name: string; dob: string; guardian: string; phone: string; email: string; reference: string; track: Track; mode: Mode; batchId?: string; address?: string; preferred?: string; status: 'waiting' | 'approved' | 'declined' };
