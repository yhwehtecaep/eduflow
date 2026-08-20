// STUDENTS VIEW MODULE

import { state, addStudent, deleteStudent } from '../store.js';
import { openModal, closeModal, openSlideOver, closeSlideOver, showToast } from '../app.js';

export function renderStudents() {
  const container = document.getElementById('page-students');
  if (!container) return;

  container.innerHTML = `
    <!-- SEARCH AND FILTER BAR -->
    <div class="sbar">
      <span style="color: var(--text-muted); display: inline-flex; align-items: center; justify-content: center;">
        <i data-lucide="search" style="width: 18px; height: 18px;"></i>
      </span>
      <input type="text" placeholder="Search name, class or ID…" id="stu-search" />
      <select id="cls-filter">
        <option value="">All Classes</option>
        <option>Primary 1</option><option>Primary 2</option><option>Primary 3</option>
        <option>Primary 4</option><option>Primary 5</option><option>Primary 6</option>
        <option>JSS 1</option><option>JSS 2</option><option>JSS 3</option>
        <option>SSS 1</option><option>SSS 2</option><option>SSS 3</option>
      </select>
    </div>

    <!-- STUDENT LIST CARD -->
    <div class="card">
      <div class="tw">
        <table>
          <thead>
            <tr>
              <th>Student</th>
              <th>ID</th>
              <th>Class</th>
              <th>Parent</th>
              <th>Fees</th>
              <th>Status</th>
              <th style="width: 100px;"></th>
            </tr>
          </thead>
          <tbody id="stu-tbl"></tbody>
        </table>
      </div>
    </div>
  `;

  // Attach search and filter events
  const searchInput = document.getElementById('stu-search');
  const classFilter = document.getElementById('cls-filter');
  
  if (searchInput) searchInput.addEventListener('input', filterStudents);
  if (classFilter) classFilter.addEventListener('change', filterStudents);

  // Initial table render
  renderStudentsTable(state.students);
}

// Render student table rows
function renderStudentsTable(list) {
  const tbody = document.getElementById('stu-tbl');
  if (!tbody) return;

  if (list.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="7" style="text-align: center; padding: 30px; color: var(--text-muted);">
          No students found matching filters.
        </td>
      </tr>
    `;
    return;
  }

  tbody.innerHTML = list.map((s, index) => {
    const p = Math.round((s.paid / s.due) * 100);
    let feePillClass = 'pc';
    let feeText = 'Unpaid';
    if (p === 100) { feePillClass = 'pg'; feeText = 'Paid'; }
    else if (p > 0) { feePillClass = 'pa'; feeText = 'Partial'; }

    const colors = ['#2ec479', '#3498db', '#f5b041', '#e74c3c', '#9b59b6'];
    const avColor = colors[index % colors.length];

    return `
      <tr>
        <td>
          <div class="tdn">
            <div class="avxs" style="background: ${avColor}">${s.f[0]}${s.l[0]}</div>
            ${s.f} ${s.l}
          </div>
        </td>
        <td style="color: var(--text-muted); font-family: monospace;">${s.id}</td>
        <td>${s.cls}</td>
        <td style="font-size: 12.5px;">${s.par}</td>
        <td><span class="pill ${feePillClass}">${feeText}</span></td>
        <td><span class="pill pg">Active</span></td>
        <td>
          <button class="btn sm view-profile-btn" data-id="${s.id}">
            View
          </button>
        </td>
      </tr>
    `;
  }).join('');

  // Bind individual view clicks
  tbody.querySelectorAll('.view-profile-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const studentId = btn.getAttribute('data-id');
      openStudentProfile(studentId);
    });
  });
}

// Filtering Handler
function filterStudents() {
  const q = document.getElementById('stu-search').value.toLowerCase();
  const cls = document.getElementById('cls-filter').value;
  
  const filtered = state.students.filter(s => {
    const fullName = `${s.f} ${s.l}`.toLowerCase();
    const matchesQuery = fullName.includes(q) || s.id.toLowerCase().includes(q) || s.cls.toLowerCase().includes(q);
    const matchesClass = cls === '' || s.cls.startsWith(cls);
    return matchesQuery && matchesClass;
  });

  renderStudentsTable(filtered);
}

// Slide-Over Profile Details Drawer
function openStudentProfile(studentId) {
  const student = state.students.find(s => s.id === studentId);
  if (!student) return;

  // Compute grades average
  const grades = state.grades[studentId] || {};
  const subjects = Object.keys(grades);
  let average = 0;
  let gradeLetter = 'N/A';
  if (subjects.length > 0) {
    const sum = subjects.reduce((sSum, sub) => sSum + (grades[sub].ca + grades[sub].exam), 0);
    average = Math.round(sum / subjects.length);
    
    // Grade letter calculation
    if (average >= 70) gradeLetter = 'A';
    else if (average >= 60) gradeLetter = 'B';
    else if (average >= 50) gradeLetter = 'C';
    else if (average >= 45) gradeLetter = 'D';
    else gradeLetter = 'F';
  }

  // Academic breakdown
  const gradesListHtml = subjects.map(sub => `
    <div style="display:flex; justify-content:space-between; font-size:13px; padding: 6px 0; border-bottom:1px dashed var(--border);">
      <span style="font-weight:500;">${sub}</span>
      <span style="color:var(--text-secondary);">${grades[sub].ca} (CA) + ${grades[sub].exam} (Exam) = <strong>${grades[sub].ca + grades[sub].exam}%</strong></span>
    </div>
  `).join('');

  // Computations for attendance
  const presentCount = Math.floor(25 * (student.id === 'GLA/004' ? 0.76 : 0.92));
  const attendanceRate = student.id === 'GLA/004' ? 76 : 92;

  // Profile Drawer Layout
  const drawerHtml = `
    <div class="so-header">
      <h3 style="font-family: 'Syne', sans-serif; font-size: 16px; font-weight:700;">Student Details</h3>
      <button class="mclose" onclick="closeSlideOver()">&times;</button>
    </div>
    <div class="so-body">
      <div class="profile-av" style="background: linear-gradient(135deg, var(--accent), #2ec479)">${student.f[0]}${student.l[0]}</div>
      <div class="profile-name">${student.f} ${student.l}</div>
      <div class="profile-meta">Student ID: ${student.id}</div>

      <!-- PERSONAL INFORMATION -->
      <div class="info-group">
        <div class="info-label">General Details</div>
        <div class="frow" style="margin-bottom:0;">
          <div class="fg" style="margin-bottom:8px;"><label>Class</label><div class="info-value">${student.cls}</div></div>
          <div class="fg" style="margin-bottom:8px;"><label>Gender</label><div class="info-value">${student.gender || 'N/A'}</div></div>
        </div>
        <div class="fg" style="margin-bottom:0;"><label>Date of Birth</label><div class="info-value">${student.dob ? new Date(student.dob).toLocaleDateString('en-NG', {day:'numeric', month:'long', year:'numeric'}) : 'N/A'}</div></div>
      </div>

      <!-- PARENT / GUARDIAN CONTACT -->
      <div class="info-group">
        <div class="info-label">Parent / Guardian</div>
        <div class="fg" style="margin-bottom:8px;"><label>Name</label><div class="info-value">${student.par}</div></div>
        <div class="fg" style="margin-bottom:0;"><label>Phone Number</label><div class="info-value">${student.ph}</div></div>
      </div>

      <!-- ACADEMICS OVERVIEW -->
      <div class="info-group">
        <div class="info-label">Academics (Term 2)</div>
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
          <div><label style="font-size:11px; color:var(--text-muted); font-weight:600;">TERM AVERAGE</label><div class="info-value" style="font-size:18px; color:var(--accent); font-weight:700;">${average}%</div></div>
          <div><label style="font-size:11px; color:var(--text-muted); font-weight:600;">GRADE</label><div class="info-value" style="font-size:18px; color:var(--accent); font-weight:700; text-align:right;">${gradeLetter}</div></div>
        </div>
        <div style="margin-bottom: 8px;">
          ${gradesListHtml || '<div style="font-size:12.5px; color:var(--text-muted); text-align:center;">No academic entries recorded.</div>'}
        </div>
      </div>

      <!-- ATTENDANCE & FEES BILLING -->
      <div class="info-group">
        <div class="info-label">Attendance & Fees</div>
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px; margin-bottom:14px;">
          <div>
            <label style="font-size:11px; color:var(--text-muted); font-weight:600;">ATTENDANCE RATE</label>
            <div class="info-value">${attendanceRate}% (${presentCount}/25 present)</div>
          </div>
          <div>
            <label style="font-size:11px; color:var(--text-muted); font-weight:600;">FEE BALANCE</label>
            <div class="info-value" style="color: ${student.due - student.paid > 0 ? 'var(--danger)' : 'var(--success)'}; font-weight:700;">
              ₦${(student.due - student.paid).toLocaleString()}
            </div>
          </div>
        </div>
      </div>

      <!-- ACTION BUTTONS -->
      <div style="display:flex; gap:10px; margin-top:20px; justify-content: space-between;">
        <button class="btn danger" id="delete-student-btn" data-id="${student.id}" style="flex:1;">
          <i data-lucide="trash-2" style="width:14px; height:14px;"></i> Remove
        </button>
        <button class="btn primary" id="record-pay-drawer-btn" data-id="${student.id}" style="flex:2.2; display: ${student.due > student.paid ? 'inline-flex' : 'none'};">
          <i data-lucide="credit-card" style="width:14px; height:14px;"></i> Pay Tuition
        </button>
      </div>
    </div>
  `;

  openSlideOver(drawerHtml);

  // Bind actions inside Drawer
  const deleteBtn = document.getElementById('delete-student-btn');
  const payBtn = document.getElementById('record-pay-drawer-btn');

  if (deleteBtn) {
    deleteBtn.addEventListener('click', () => {
      const id = deleteBtn.getAttribute('data-id');
      if (confirm(`Are you absolutely sure you want to withdraw student ${student.f} ${student.l} (${id})?`)) {
        deleteStudent(id);
        closeSlideOver();
        showToast(`Student ${student.f} ${student.l} removed successfully.`);
        // Reload students table
        filterStudents();
      }
    });
  }

  if (payBtn) {
    payBtn.addEventListener('click', () => {
      closeSlideOver();
      navigateTo('fees');
      // Triggers custom payment open on fee page
      setTimeout(() => {
        window.dispatchEvent(new CustomEvent('action:openRecordPayment', { detail: studentId }));
      }, 100);
    });
  }
}

// Enroll Student Modal Handler
window.addEventListener('action:openAddStudent', () => {
  openModal(`
    <div class="modal">
      <div class="mhd">
        <h3>Enroll New Student</h3>
        <button class="mclose" onclick="closeModal()">&times;</button>
      </div>
      <form id="enroll-student-form">
        <div class="frow">
          <div class="fg">
            <label>First Name</label>
            <input type="text" id="m-sf" placeholder="e.g. Emeka" required />
          </div>
          <div class="fg">
            <label>Last Name</label>
            <input type="text" id="m-sl" placeholder="e.g. Nwosu" required />
          </div>
        </div>

        <div class="frow">
          <div class="fg">
            <label>Grade Class</label>
            <select id="m-sc">
              <option>Primary 1</option><option>Primary 2</option><option>Primary 3</option>
              <option>Primary 4</option><option>Primary 5</option><option>Primary 6</option>
              <option selected>JSS 1</option><option>JSS 2</option><option>JSS 3</option>
              <option>SSS 1</option><option>SSS 2</option><option>SSS 3</option>
            </select>
          </div>
          <div class="fg">
            <label>Gender</label>
            <select id="m-sg">
              <option>Male</option>
              <option>Female</option>
            </select>
          </div>
        </div>

        <div class="frow">
          <div class="fg">
            <label>Parent / Guardian Name</label>
            <input type="text" id="m-sp" placeholder="e.g. Mr. Paul Nwosu" required />
          </div>
          <div class="fg">
            <label>Parent Phone Number</label>
            <input type="text" id="m-sph" placeholder="+234 803 000 0000" required />
          </div>
        </div>

        <div class="fg" style="margin-bottom: 24px;">
          <label>Date of Birth</label>
          <input type="date" id="m-sdob" required />
        </div>

        <div style="display:flex; gap:10px; justify-content: flex-end;">
          <button type="button" class="btn" onclick="closeModal()">Cancel</button>
          <button type="submit" class="btn primary">Enroll Student</button>
        </div>
      </form>
    </div>
  `);

  // Handle Form Submission
  const form = document.getElementById('enroll-student-form');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      
      const f = document.getElementById('m-sf').value;
      const l = document.getElementById('m-sl').value;
      const cls = document.getElementById('m-sc').value;
      const gender = document.getElementById('m-sg').value;
      const par = document.getElementById('m-sp').value;
      const ph = document.getElementById('m-sph').value;
      const dob = document.getElementById('m-sdob').value;

      // Determine term tuition based on settings structures
      const section = cls.split(' ')[0];
      const due = state.settings.feeStructure[section] || 45000;

      const newStudentId = `GLA/0${state.students.length + 1}`;
      
      addStudent({
        id: newStudentId,
        f, l, cls, gender, par, ph, dob,
        due: due,
        paid: 0,
        active: true
      });

      closeModal();
      showToast(`✓ ${f} ${l} enrolled successfully in ${cls}!`);
      
      // Re-render students list if currently active
      if (document.getElementById('page-students').classList.contains('active')) {
        renderStudents();
      }
    });
  }
});
