// CENTRAL STATE MANAGEMENT & STORE WITH LOCALSTORAGE PERSISTENCE

const DEFAULT_STUDENTS = [
  { id: 'GLA/001', f: 'Amaka', l: 'Okafor', cls: 'JSS 2A', par: 'Mr. Felix Okafor', ph: '+234 802 111 2233', gender: 'Female', dob: '2012-05-14', due: 68000, paid: 68000, active: true },
  { id: 'GLA/002', f: 'Tunde', l: 'Adeyemi', cls: 'Primary 5', par: 'Mrs. Bola Adeyemi', ph: '+234 803 222 3344', gender: 'Male', dob: '2014-09-22', due: 52000, paid: 26000, active: true },
  { id: 'GLA/003', f: 'Ngozi', l: 'Eze', cls: 'SSS 1B', par: 'Dr. Emeka Eze', ph: '+234 805 333 4455', gender: 'Female', dob: '2010-02-18', due: 85000, paid: 85000, active: true },
  { id: 'GLA/004', f: 'Biodun', l: 'Olatunji', cls: 'JSS 3A', par: 'Pastor Olatunji', ph: '+234 806 444 5566', gender: 'Male', dob: '2011-11-05', due: 68000, paid: 0, active: true },
  { id: 'GLA/005', f: 'Chioma', l: 'Nwosu', cls: 'Primary 3', par: 'Mrs. Ada Nwosu', ph: '+234 807 555 6677', gender: 'Female', dob: '2016-04-12', due: 45000, paid: 45000, active: true },
  { id: 'GLA/006', f: 'Emeka', l: 'Obi', cls: 'SSS 2A', par: 'Chief Obi', ph: '+234 809 666 7788', gender: 'Male', dob: '2009-08-30', due: 85000, paid: 60000, active: true },
  { id: 'GLA/007', f: 'Fatima', l: 'Musa', cls: 'JSS 1A', par: 'Alhaji Musa', ph: '+234 811 777 8899', gender: 'Female', dob: '2013-01-25', due: 68000, paid: 68000, active: true },
  { id: 'GLA/008', f: 'Seun', l: 'Balogun', cls: 'Primary 6', par: 'Mr. Kunle Balogun', ph: '+234 812 888 9900', gender: 'Male', dob: '2013-10-08', due: 52000, paid: 30000, active: true },
];

const DEFAULT_SCHEDULE = [
  // Monday
  { id: 'sc-1', d: 'Mon', t: '08:00 AM', s: 'English Language', te: 'Mrs. Abiodun', r: 'Room 1A', c: '#1D9E75' },
  { id: 'sc-2', d: 'Mon', t: '09:00 AM', s: 'Mathematics', te: 'Mr. Chidi Obi', r: 'Room 1A', c: '#378ADD' },
  { id: 'sc-3', d: 'Mon', t: '10:00 AM', s: 'Break', te: '—', r: '—', c: '#888780' },
  { id: 'sc-4', d: 'Mon', t: '10:30 AM', s: 'Basic Science', te: 'Mrs. Funke', r: 'Lab 1', c: '#7F77DD' },
  { id: 'sc-5', d: 'Mon', t: '11:30 AM', s: 'Social Studies', te: 'Mr. Lawal', r: 'Room 1A', c: '#D85A30' },
  { id: 'sc-6', d: 'Mon', t: '01:00 PM', s: 'Yoruba Language', te: 'Mrs. Ojo', r: 'Room 1A', c: '#BA7517' },
  { id: 'sc-7', d: 'Mon', t: '02:00 PM', s: 'Agric Science', te: 'Mr. Emeka', r: 'Room 1A', c: '#D4537E' },
  // Tuesday
  { id: 'sc-8', d: 'Tue', t: '08:00 AM', s: 'Mathematics', te: 'Mr. Chidi Obi', r: 'Room 1A', c: '#378ADD' },
  { id: 'sc-9', d: 'Tue', t: '09:00 AM', s: 'English Language', te: 'Mrs. Abiodun', r: 'Room 1A', c: '#1D9E75' },
  { id: 'sc-10', d: 'Tue', t: '10:00 AM', s: 'Break', te: '—', r: '—', c: '#888780' },
  { id: 'sc-11', d: 'Tue', t: '10:30 AM', s: 'Computer Studies', te: 'Mr. Bello', r: 'ICT Lab', c: '#7F77DD' },
  { id: 'sc-12', d: 'Tue', t: '11:30 AM', s: 'Physical Education', te: 'Coach Sani', r: 'Field', c: '#D85A30' },
  // Wednesday
  { id: 'sc-13', d: 'Wed', t: '08:00 AM', s: 'Basic Science', te: 'Mrs. Funke', r: 'Lab 1', c: '#7F77DD' },
  { id: 'sc-14', d: 'Wed', t: '09:00 AM', s: 'Mathematics', te: 'Mr. Chidi Obi', r: 'Room 1A', c: '#378ADD' },
  { id: 'sc-15', d: 'Wed', t: '10:00 AM', s: 'Break', te: '—', r: '—', c: '#888780' },
  { id: 'sc-16', d: 'Wed', t: '10:30 AM', s: 'Social Studies', te: 'Mr. Lawal', r: 'Room 1A', c: '#D85A30' },
  // Thursday
  { id: 'sc-17', d: 'Thu', t: '08:00 AM', s: 'English Language', te: 'Mrs. Abiodun', r: 'Room 1A', c: '#1D9E75' },
  { id: 'sc-18', d: 'Thu', t: '09:00 AM', s: 'Agric Science', te: 'Mr. Emeka', r: 'Room 1A', c: '#D4537E' },
  // Friday
  { id: 'sc-19', d: 'Fri', t: '08:00 AM', s: 'Yoruba Language', te: 'Mrs. Ojo', r: 'Room 1A', c: '#BA7517' },
  { id: 'sc-20', d: 'Fri', t: '09:00 AM', s: 'Mathematics', te: 'Mr. Chidi Obi', r: 'Room 1A', c: '#378ADD' },
];

const DEFAULT_GRADES = {
  'GLA/001': { 'Mathematics': { ca: 24, exam: 62 }, 'English Language': { ca: 21, exam: 58 }, 'Basic Science': { ca: 27, exam: 66 } },
  'GLA/002': { 'Mathematics': { ca: 18, exam: 45 }, 'English Language': { ca: 22, exam: 51 }, 'Basic Science': { ca: 20, exam: 48 } },
  'GLA/003': { 'Mathematics': { ca: 28, exam: 69 }, 'English Language': { ca: 26, exam: 65 }, 'Basic Science': { ca: 29, exam: 68 } },
  'GLA/004': { 'Mathematics': { ca: 15, exam: 35 }, 'English Language': { ca: 18, exam: 40 }, 'Basic Science': { ca: 16, exam: 42 } },
  'GLA/005': { 'Mathematics': { ca: 25, exam: 55 }, 'English Language': { ca: 23, exam: 59 }, 'Basic Science': { ca: 24, exam: 58 } },
  'GLA/006': { 'Mathematics': { ca: 22, exam: 61 }, 'English Language': { ca: 20, exam: 58 }, 'Basic Science': { ca: 21, exam: 56 } },
  'GLA/007': { 'Mathematics': { ca: 27, exam: 63 }, 'English Language': { ca: 25, exam: 60 }, 'Basic Science': { ca: 26, exam: 64 } },
  'GLA/008': { 'Mathematics': { ca: 19, exam: 47 }, 'English Language': { ca: 21, exam: 52 }, 'Basic Science': { ca: 20, exam: 50 } },
};

const DEFAULT_NOTICES = [
  { id: 'not-1', title: 'Second Term Exams — June 2–13', body: 'Timetable now available. Fees must be cleared before exams.', type: 'urgent', date: '2026-05-10' },
  { id: 'not-2', title: 'PTA Meeting — May 18, 10am', body: 'All parents invited to Parent-Teacher meeting at school hall.', type: '', date: '2026-05-08' },
  { id: 'not-3', title: 'School Closed — Workers Day May 1', body: 'School resumes May 2nd.', type: 'info', date: '2026-04-28' },
  { id: 'not-4', title: 'Sports Day — May 25', body: 'Inter-house sports. Students come in house colours.', type: '', date: '2026-05-01' },
];

const DEFAULT_EVENTS = [
  { id: 'ev-1', d: 'Apr 18', n: 'JSS Mock Exams', type: 'academic' },
  { id: 'ev-2', d: 'Apr 25', n: 'Easter Holiday Ends', type: 'holiday' },
  { id: 'ev-3', d: 'May 1', n: 'Workers Day (No School)', type: 'holiday' },
  { id: 'ev-4', d: 'May 18', n: 'PTA Meeting', type: 'admin' },
  { id: 'ev-5', d: 'May 25', n: 'Sports Day', type: 'sport' },
  { id: 'ev-6', d: 'Jun 2', n: 'Term Exams Begin', type: 'academic' },
];

const DEFAULT_MESSAGES = {
  'GLA/001': [
    { sender: 'parent', text: 'Good morning, please can Amaka be excused from PE today? She has a mild fever.', time: 'Today 8:12 AM' },
    { sender: 'school', text: 'Good morning, Mr. Okafor. Yes, she will be excused. We wish her a quick recovery.', time: 'Today 8:30 AM' }
  ],
  'GLA/002': [
    { sender: 'parent', text: 'I will make the balance payment by Friday. Please bear with me.', time: 'Today 7:50 AM' }
  ],
  'GLA/003': [
    { sender: 'school', text: 'Hello Dr. Eze, Ngozi has been doing exceptionally well in Basic Science lab work.', time: 'Yesterday 3:15 PM' },
    { sender: 'parent', text: 'Thank you for Fatima\'s progress report. Very encouraging!', time: 'Yesterday 5:40 PM' }
  ],
  'GLA/006': [
    { sender: 'parent', text: 'When is the next parent-teacher meeting?', time: 'Yesterday 2:10 PM' },
    { sender: 'school', text: 'Hello Chief Obi, the PTA meeting is scheduled for May 18th at 10:00 AM.', time: 'Yesterday 4:00 PM' }
  ],
};

const DEFAULT_ACTIVITIES = [
  { id: 'act-1', t: 'Amaka Okafor fee payment ₦68,000 recorded', time: '2 min ago', c: '#1D9E75' },
  { id: 'act-2', t: 'New student Emeka Nwosu enrolled in JSS 1A', time: '18 min ago', c: '#639922' },
  { id: 'act-3', t: 'Attendance marked for Primary 5 — 28/30 present', time: '1 hr ago', c: '#378ADD' },
  { id: 'act-4', t: 'Fee reminder sent to 15 parents', time: '2 hrs ago', c: '#BA7517' },
  { id: 'act-5', t: 'Report cards generated for JSS 3A', time: 'Yesterday', c: '#7F77DD' },
  { id: 'act-6', t: 'Tunde Adeyemi partial payment ₦26,000 recorded', time: 'Yesterday', c: '#D85A30' },
];

const DEFAULT_NOTIFICATIONS = [
  { id: 'notif-1', t: '5 fee payments overdue for more than 30 days', type: 'urgent', read: false },
  { id: 'notif-2', t: 'Attendance not marked for SSS 2B today', type: 'warn', read: false },
  { id: 'notif-3', t: 'PTA Meeting in 3 days — reminder sent to all parents', type: 'info', read: false },
  { id: 'notif-4', t: 'Amaka Okafor — parent sent a message', type: 'msg', read: false },
  { id: 'notif-5', t: 'Term exam schedule uploaded successfully', type: 'success', read: true },
];

const DEFAULT_SETTINGS = {
  schoolName: 'Greenleaf Academy',
  schoolCode: 'GLA/LOS/001',
  address: '14 Admiralty Way, Lekki Phase 1',
  city: 'Lagos',
  phone: '+234 803 456 7890',
  email: 'admin@greenleaf.edu.ng',
  feeStructure: {
    'Primary': 45000,
    'JSS': 68000,
    'SSS': 85000
  }
};

const DEFAULT_ATTENDANCE = {};

// Load helper
function load(key, defaultData) {
  const data = localStorage.getItem('eduflow_' + key);
  if (!data) {
    localStorage.setItem('eduflow_' + key, JSON.stringify(defaultData));
    return defaultData;
  }
  return JSON.parse(data);
}

// Save helper
function save(key, data) {
  localStorage.setItem('eduflow_' + key, JSON.stringify(data));
}

// In-Memory state loaded from LocalStorage
export const state = {
  students: load('students', DEFAULT_STUDENTS),
  schedule: load('schedule', DEFAULT_SCHEDULE),
  grades: load('grades', DEFAULT_GRADES),
  notices: load('notices', DEFAULT_NOTICES),
  events: load('events', DEFAULT_EVENTS),
  messages: load('messages', DEFAULT_MESSAGES),
  activities: load('activities', DEFAULT_ACTIVITIES),
  notifications: load('notifications', DEFAULT_NOTIFICATIONS),
  settings: load('settings', DEFAULT_SETTINGS),
  attendance: load('attendance', DEFAULT_ATTENDANCE),
};

// ==========================================
// MUTATORS (Sync with LocalStorage)
// ==========================================

export function addStudent(student) {
  state.students.push(student);
  save('students', state.students);
  
  // Add base grade rows
  state.grades[student.id] = {
    'Mathematics': { ca: 0, exam: 0 },
    'English Language': { ca: 0, exam: 0 },
    'Basic Science': { ca: 0, exam: 0 }
  };
  save('grades', state.grades);

  // Add activity log
  logActivity(`New student ${student.f} ${student.l} enrolled in ${student.cls}`, '#639922');
}

export function deleteStudent(studentId) {
  state.students = state.students.filter(s => s.id !== studentId);
  save('students', state.students);
  delete state.grades[studentId];
  save('grades', state.grades);
}

export function updateStudent(updatedStudent) {
  const index = state.students.findIndex(s => s.id === updatedStudent.id);
  if (index !== -1) {
    state.students[index] = { ...state.students[index], ...updatedStudent };
    save('students', state.students);
  }
}

export function recordPayment(studentId, amount, method, reference) {
  const student = state.students.find(s => s.id === studentId);
  if (student) {
    student.paid = Math.min(student.due, student.paid + amount);
    save('students', state.students);
    logActivity(`${student.f} ${student.l} fee payment ₦${amount.toLocaleString()} recorded via ${method}`, '#1D9E75');
    
    // Return receipt object
    return {
      receiptNo: 'REC-' + Math.floor(100000 + Math.random() * 900000),
      date: new Date().toLocaleDateString('en-NG'),
      studentName: `${student.f} ${student.l}`,
      class: student.cls,
      amount: amount,
      method: method,
      ref: reference || 'N/A',
      balance: student.due - student.paid
    };
  }
  return null;
}

export function saveAttendance(dateStr, classId, attendanceList) {
  if (!state.attendance[dateStr]) {
    state.attendance[dateStr] = {};
  }
  state.attendance[dateStr][classId] = attendanceList;
  save('attendance', state.attendance);
  logActivity(`Attendance marked for ${classId} — ${attendanceList.filter(a=>a.present).length}/${attendanceList.length} present`, '#378ADD');
}

export function saveGrades(studentId, subject, ca, exam) {
  if (!state.grades[studentId]) {
    state.grades[studentId] = {};
  }
  state.grades[studentId][subject] = { ca: parseInt(ca) || 0, exam: parseInt(exam) || 0 };
  save('grades', state.grades);
}

export function addSchedulePeriod(period) {
  state.schedule.push(period);
  save('schedule', state.schedule);
  logActivity(`Subject ${period.s} added to timetable`, '#BA7517');
}

export function deleteSchedulePeriod(periodId) {
  state.schedule = state.schedule.filter(p => p.id !== periodId);
  save('schedule', state.schedule);
}

export function addNotice(notice) {
  state.notices.unshift(notice);
  save('notices', state.notices);
  logActivity(`New notice board announcement published: ${notice.title}`, '#7F77DD');
}

export function deleteNotice(noticeId) {
  state.notices = state.notices.filter(n => n.id !== noticeId);
  save('notices', state.notices);
  logActivity('Notice board announcement deleted', '#e74c3c');
}

export function addEvent(event) {
  state.events.push(event);
  save('events', state.events);
  logActivity(`New event scheduled: ${event.n}`, '#3498db');
}

export function deleteEvent(eventId) {
  state.events = state.events.filter(e => e.id !== eventId);
  save('events', state.events);
  logActivity('School calendar event deleted', '#e74c3c');
}


export function sendParentMessage(studentId, text, sender = 'school') {
  if (!state.messages[studentId]) {
    state.messages[studentId] = [];
  }
  const timeStr = 'Today ' + new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  state.messages[studentId].push({ sender, text, time: timeStr });
  save('messages', state.messages);
}

export function updateSettings(updatedSettings) {
  state.settings = { ...state.settings, ...updatedSettings };
  save('settings', state.settings);
  logActivity('School configuration and profile settings updated', '#888780');
}

export function logActivity(text, color = '#639922') {
  state.activities.unshift({
    id: 'act-' + Date.now(),
    t: text,
    time: 'Just now',
    c: color
  });
  // Cap at 20 activities
  if (state.activities.length > 20) {
    state.activities = state.activities.slice(0, 20);
  }
  save('activities', state.activities);
}

export function readAllNotifications() {
  state.notifications.forEach(n => n.read = true);
  save('notifications', state.notifications);
}

export function getAttendanceStats(dateStr = new Date().toISOString().split('T')[0], classId = 'JSS 1A') {
  const todayRecords = state.attendance[dateStr] && state.attendance[dateStr][classId];
  if (todayRecords) {
    const present = todayRecords.filter(r => r.present).length;
    const total = todayRecords.length;
    return { present, absent: total - present, rate: Math.round((present / total) * 100) };
  }
  
  // Default fallback mock calculations
  const classStudents = state.students.filter(s => s.cls === classId || (classId === 'JSS 1A' && s.cls.startsWith('JSS')));
  const presentCount = Math.floor(classStudents.length * 0.91);
  return {
    present: presentCount,
    absent: classStudents.length - presentCount,
    rate: 91
  };
}
