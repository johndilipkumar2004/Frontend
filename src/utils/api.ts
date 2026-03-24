// ─────────────────────────────────────────────────────────────────────────────
// Smart Attendance AI — FastAPI Service
// ─────────────────────────────────────────────────────────────────────────────

const BASE_URL = 'http://10.69.34.85:8000';
// Global token store — persists across component re-renders
const TokenStore = {
  token: null as string | null,
  set(t: string) { this.token = t; },
  clear() { this.token = null; },
  get() { return this.token; },
};

export function setAuthToken(token: string) {
  TokenStore.set(token);
}

export function clearAuthToken() {
  TokenStore.clear();
}

export function getAuthToken() {
  return TokenStore.get();
}

async function apiCall(endpoint: string, method = 'GET', body?: any) {
  try {
    const token = TokenStore.get();
    const headers: any = {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const res = await fetch(`${BASE_URL}${endpoint}`, {
      method,
      headers,
      ...(body ? { body: JSON.stringify(body) } : {}),
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      return { data: null, error: err.detail ?? `HTTP ${res.status}` };
    }

    const data = await res.json();
    return { data, error: null };
  } catch (err: any) {
    return { data: null, error: err.message };
  }
}

// ─── AUTH ─────────────────────────────────────────────────────────────────────

export async function apiLogin(identifier: string, password: string, role: string) {
  const result = await apiCall('/auth/login', 'POST', { identifier, password, role });
  if (result.data?.access_token) {
    setAuthToken(result.data.access_token);
  }
  return result;
}

export async function apiGetProfile() {
  return await apiCall('/auth/profile');
}

export async function apiChangePassword(current_password: string, new_password: string) {
  return await apiCall('/auth/change-password', 'POST', { current_password, new_password });
}

// ─── ADMIN ────────────────────────────────────────────────────────────────────

export async function apiGetAdminStats() {
  return await apiCall('/admin/stats');
}

export async function apiGetAdminFaculty() {
  return await apiCall('/admin/faculty');
}

export async function apiAddFaculty(data: any) {
  return await apiCall('/admin/faculty', 'POST', data);
}

export async function apiUpdateFaculty(id: string, data: any) {
  return await apiCall(`/admin/faculty/${id}`, 'PUT', data);
}

export async function apiDeleteFaculty(id: string) {
  return await apiCall(`/admin/faculty/${id}`, 'DELETE');
}

export async function apiGetAdminStudents() {
  return await apiCall('/admin/students');
}

export async function apiAddStudent(data: any) {
  return await apiCall('/admin/students', 'POST', data);
}

export async function apiUpdateStudent(studentId: string, data: any) {
  return await apiCall(`/admin/students/${studentId}`, 'PUT', data);
}

export async function apiDeleteStudent(studentId: string) {
  return await apiCall(`/admin/students/${studentId}`, 'DELETE');
}

export async function apiGetAdminClasses() {
  return await apiCall('/admin/classes');
}

export async function apiCreateClass(data: any) {
  return await apiCall('/admin/classes', 'POST', data);
}

export async function apiDeleteClass(classId: string) {
  return await apiCall(`/admin/classes/${classId}`, 'DELETE');
}

export async function apiAssignFaculty(classId: string, facultyId: string) {
  return await apiCall(`/admin/classes/${classId}/assign-faculty?faculty_id=${facultyId}`, 'PUT');
}

export async function apiGetRecentActivity() {
  return await apiCall('/admin/activity');
}

export async function apiSendAnnouncement(subject: string, message: string, target = 'all') {
  return await apiCall('/admin/announcement', 'POST', { subject, message, target });
}

export async function apiGetLowAttendanceReport() {
  return await apiCall('/admin/reports/low-attendance');
}

// ─── STUDENTS ─────────────────────────────────────────────────────────────────

export async function apiGetAllStudents(department?: string, search?: string) {
  let url = '/students';
  const params = new URLSearchParams();
  if (department) params.append('department', department);
  if (search) params.append('search', search);
  if (params.toString()) url += `?${params.toString()}`;
  return await apiCall(url);
}

export async function apiGetStudent(studentId: string) {
  return await apiCall(`/students/${studentId}`);
}

export async function apiGetStudentAttendance(studentId: string) {
  return await apiCall(`/students/${studentId}/attendance`);
}

export async function apiGetStudentSubjectAttendance(studentId: string) {
  return await apiCall(`/students/${studentId}/attendance/subjects`);
}

// ─── FACULTY ──────────────────────────────────────────────────────────────────

export async function apiGetAllFaculty() {
  return await apiCall('/faculty');
}

export async function apiGetFaculty(facultyId: string) {
  return await apiCall(`/faculty/${facultyId}`);
}

export async function apiGetFacultyClasses(facultyId: string) {
  return await apiCall(`/faculty/${facultyId}/classes`);
}

export async function apiGetFacultyStudents(facultyId: string) {
  return await apiCall(`/faculty/${facultyId}/students`);
}

export async function apiGetFacultyAttendanceStats(facultyId: string) {
  return await apiCall(`/faculty/${facultyId}/attendance/stats`);
}

// ─── ATTENDANCE ───────────────────────────────────────────────────────────────

export async function apiMarkAttendance(payload: {
  student_id: string;
  student_name: string;
  class_id: string;
  subject_id: string;
  faculty_id: string;
  status: 'present' | 'absent';
  period?: number;
}) {
  return await apiCall('/attendance/mark', 'POST', payload);
}

export async function apiMarkBulkAttendance(payload: any) {
  return await apiCall('/attendance/mark/bulk', 'POST', payload);
}

export async function apiGetClassAttendance(classId: string, date?: string) {
  let url = `/attendance/class/${classId}`;
  if (date) url += `?date=${date}`;
  return await apiCall(url);
}

export async function apiGetAttendanceStats() {
  return await apiCall('/attendance/stats');
}

export async function apiGetTodayAttendance(classId?: string) {
  let url = '/attendance/today';
  if (classId) url += `?class_id=${classId}`;
  return await apiCall(url);
}

// ─── FACE RECOGNITION ─────────────────────────────────────────────────────────

export async function apiRecognizeFace(image: string, class_id: string) {
  return await apiCall('/face/recognize', 'POST', { image, class_id });
}

export async function apiProcessCameraFrame(image: string, class_id: string, faculty_id: string) {
  return await apiCall('/face/camera/process', 'POST', { image, class_id, faculty_id });
}

export async function apiRegisterFace(student_id: string, name: string, roll_number: string, image: string) {
  return await apiCall('/face/register', 'POST', { student_id, name, roll_number, image });
}

export async function apiTrainModel() {
  return await apiCall('/face/train', 'POST');
}

export async function apiFaceStats() {
  return await apiCall('/face/stats');
}

export async function apiGetCameraSummary(classId: string) {
  return await apiCall(`/face/camera/summary/${classId}`);
}

// ─── CAMERA SESSION ───────────────────────────────────────────────────────────

export async function apiStartCameraSession(class_id: string, faculty_id: string) {
  return await apiCall('/camera/start', 'POST', { class_id, faculty_id });
}

export async function apiProcessFrame(image: string, class_id: string, faculty_id: string) {
  return await apiCall('/camera/frame', 'POST', { image, class_id, faculty_id });
}

export async function apiStopCameraSession(classId: string) {
  return await apiCall(`/camera/stop/${classId}`, 'POST');
}

// ─── ANALYTICS ────────────────────────────────────────────────────────────────

export async function apiWeeklyTrend(facultyId?: string) {
  let url = '/analytics/weekly';
  if (facultyId) url += `?faculty_id=${facultyId}`;
  return await apiCall(url);
}

export async function apiMonthlyTrend() {
  return await apiCall('/analytics/monthly');
}

export async function apiDepartmentStats() {
  return await apiCall('/analytics/departments');
}

export async function apiPerformanceSummary() {
  return await apiCall('/analytics/performance');
}

// ─── DASHBOARD ────────────────────────────────────────────────────────────────

export async function apiAdminDashboard() {
  return await apiCall('/dashboard/admin');
}

export async function apiFacultyDashboard(facultyId: string) {
  return await apiCall(`/dashboard/faculty/${facultyId}`);
}

export async function apiStudentDashboard(studentId: string) {
  return await apiCall(`/dashboard/student/${studentId}`);
}

// ─── DEPARTMENTS ──────────────────────────────────────────────────────────────

export async function apiGetDepartments() {
  return await apiCall('/departments');
}

export async function apiGetSubjects() {
  return await apiCall('/departments/subjects');
}

export async function apiGetYears() {
  return await apiCall('/departments/years');
}

export async function apiGetSections() {
  return await apiCall('/departments/sections');
}

// ─── PARENT MESSAGES ──────────────────────────────────────────────────────────

export async function apiSendParentMessage(payload: {
  student_id: string;
  parent_email: string;
  subject: string;
  body: string;
  send_email?: boolean;
}) {
  return await apiCall('/messages/parent', 'POST', payload);
}

export async function apiSendAbsenceAlert(studentId: string, className: string) {
  return await apiCall(`/messages/parent/alert?student_id=${studentId}&class_name=${className}`, 'POST');
}

// ─── HEALTH ───────────────────────────────────────────────────────────────────

export async function apiHealthCheck() {
  return await apiCall('/health');
}
