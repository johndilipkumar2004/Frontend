export const MOCK_USERS = {
  admin: {
    id: 'admin-001',
    role: 'admin',
    name: 'Dr. Rajesh Kumar',
    email: 'admin@university.edu',
    password: 'admin123',
    avatar: null,
  },
  faculty: [
    {
      id: 'fac-001',
      role: 'faculty',
      name: 'Prof. Anita Sharma',
      email: 'anita@university.edu',
      password: 'faculty123',
      department: 'Computer Science',
      avatar: null,
      classes: ['CS301', 'CS401'],
    },
    {
      id: 'fac-002',
      role: 'faculty',
      name: 'Prof. Suresh Rao',
      email: 'suresh@university.edu',
      password: 'faculty123',
      department: 'Electronics',
      avatar: null,
      classes: ['EC201', 'EC301'],
    },
    {
      id: 'fac-003',
      role: 'faculty',
      name: 'Dr. Priya Nair',
      email: 'priya@university.edu',
      password: 'faculty123',
      department: 'Mathematics',
      avatar: null,
      classes: ['MA101', 'MA201'],
    },
  ],
  students: [
    {
      id: 'stu-001',
      role: 'student',
      name: 'Arjun Reddy',
      rollNumber: '21CS045',
      password: 'student123',
      email: 'arjun@student.edu',
      parentEmail: 'arjunparent@gmail.com',
      department: 'Computer Science',
      year: '3rd Year',
      attendance: 87,
      avatar: null,
    },
    {
      id: 'stu-002',
      role: 'student',
      name: 'Sneha Patel',
      rollNumber: '21CS046',
      password: 'student123',
      email: 'sneha@student.edu',
      parentEmail: 'snehaparent@gmail.com',
      department: 'Computer Science',
      year: '3rd Year',
      attendance: 72,
      avatar: null,
    },
    {
      id: 'stu-003',
      role: 'student',
      name: 'Karan Singh',
      rollNumber: '21CS047',
      password: 'student123',
      email: 'karan@student.edu',
      parentEmail: 'karanparent@gmail.com',
      department: 'Computer Science',
      year: '3rd Year',
      attendance: 95,
      avatar: null,
    },
  ],
};

export const MOCK_CLASSES = [
  {
    id: 'CS301',
    name: 'Data Structures & Algorithms',
    code: 'CS301',
    faculty: 'fac-001',
    facultyName: 'Prof. Anita Sharma',
    department: 'Computer Science',
    time: '09:00 AM',
    day: 'Mon, Wed, Fri',
    students: ['stu-001', 'stu-002', 'stu-003'],
    studentCount: 42,
  },
  {
    id: 'CS401',
    name: 'Machine Learning',
    code: 'CS401',
    faculty: 'fac-001',
    facultyName: 'Prof. Anita Sharma',
    department: 'Computer Science',
    time: '11:00 AM',
    day: 'Tue, Thu',
    students: ['stu-001', 'stu-003'],
    studentCount: 38,
  },
  {
    id: 'EC201',
    name: 'Digital Electronics',
    code: 'EC201',
    faculty: 'fac-002',
    facultyName: 'Prof. Suresh Rao',
    department: 'Electronics',
    time: '02:00 PM',
    day: 'Mon, Wed',
    students: ['stu-002'],
    studentCount: 35,
  },
  {
    id: 'MA101',
    name: 'Engineering Mathematics',
    code: 'MA101',
    faculty: 'fac-003',
    facultyName: 'Dr. Priya Nair',
    department: 'Mathematics',
    time: '10:00 AM',
    day: 'Daily',
    students: ['stu-001', 'stu-002', 'stu-003'],
    studentCount: 60,
  },
];

export const MOCK_ATTENDANCE = [
  { date: '2024-01-15', subject: 'Data Structures', faculty: 'Prof. Anita', status: 'present' },
  { date: '2024-01-16', subject: 'Machine Learning', faculty: 'Prof. Anita', status: 'present' },
  { date: '2024-01-17', subject: 'Eng. Mathematics', faculty: 'Dr. Priya', status: 'absent' },
  { date: '2024-01-18', subject: 'Data Structures', faculty: 'Prof. Anita', status: 'present' },
  { date: '2024-01-19', subject: 'Machine Learning', faculty: 'Prof. Anita', status: 'present' },
  { date: '2024-01-22', subject: 'Eng. Mathematics', faculty: 'Dr. Priya', status: 'present' },
  { date: '2024-01-23', subject: 'Data Structures', faculty: 'Prof. Anita', status: 'absent' },
  { date: '2024-01-24', subject: 'Machine Learning', faculty: 'Prof. Anita', status: 'present' },
  { date: '2024-01-25', subject: 'Digital Electronics', faculty: 'Prof. Suresh', status: 'present' },
  { date: '2024-01-26', subject: 'Data Structures', faculty: 'Prof. Anita', status: 'present' },
];

export const MOCK_SUBJECT_ATTENDANCE = [
  { subject: 'Data Structures & Algorithms', total: 24, present: 22, percentage: 92 },
  { subject: 'Machine Learning', total: 18, present: 15, percentage: 83 },
  { subject: 'Engineering Mathematics', total: 30, present: 21, percentage: 70 },
  { subject: 'Digital Electronics', total: 20, present: 18, percentage: 90 },
];

export const MOCK_WEEKLY_TREND = [
  { day: 'Mon', percentage: 82 },
  { day: 'Tue', percentage: 78 },
  { day: 'Wed', percentage: 91 },
  { day: 'Thu', percentage: 85 },
  { day: 'Fri', percentage: 74 },
  { day: 'Sat', percentage: 68 },
];

export const MOCK_MONTHLY_TREND = [
  { month: 'Aug', percentage: 88 },
  { month: 'Sep', percentage: 84 },
  { month: 'Oct', percentage: 91 },
  { month: 'Nov', percentage: 79 },
  { month: 'Dec', percentage: 76 },
  { month: 'Jan', percentage: 87 },
];

export const MOCK_DEPT_ATTENDANCE = [
  { dept: 'CS', percentage: 88 },
  { dept: 'EC', percentage: 82 },
  { dept: 'ME', percentage: 79 },
  { dept: 'CE', percentage: 85 },
  { dept: 'MA', percentage: 91 },
];

export const MOCK_ACTIVITY = [
  { student: 'Arjun Reddy', class: 'CS301', status: 'present', time: '09:03 AM' },
  { student: 'Sneha Patel', class: 'CS301', status: 'absent', time: '09:05 AM' },
  { student: 'Karan Singh', class: 'CS301', status: 'present', time: '09:01 AM' },
  { student: 'Meera Iyer', class: 'MA101', status: 'present', time: '10:02 AM' },
  { student: 'Rahul Das', class: 'MA101', status: 'absent', time: '10:07 AM' },
];

export const FACE_DETECTION_STUDENTS = [
  { name: 'Arjun Reddy', rollNumber: '21CS045', confidence: 97 },
  { name: 'Karan Singh', rollNumber: '21CS047', confidence: 94 },
  { name: 'Sneha Patel', rollNumber: '21CS046', confidence: 91 },
];
