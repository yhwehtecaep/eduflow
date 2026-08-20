// EXAMS & GRADEBOOK VIEW MODULE

import { state, saveGrades } from '../store.js';
import { openModal, closeModal, showToast } from '../app.js';

export function renderExams() {
  const container = document.getElementById('page-exams');
  if (!container) return;

  container.innerHTML = `
    <!-- TOPBAR HELPER BANNER -->
    <div style="display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 18px; align-items: center;">
      <span style="font-size: 13.5px; color: var(--text-secondary); font-weight:600;">Class:</span>
      <button class="btn sm primary">JSS 1A</button>
      <span style="font-size: 12.5px; color: var(--text-muted);">&middot;</span>
      <span style="font-size: 12.5px; color: var(--text-secondary); font-weight:500;">
        Term 2, 2025/2026 &mdash; Subject Total Scores (out of 100)
      </span>
    </div>

    <!-- GRADEBOOK CARD -->
    <div class="card">
      <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 12px; margin-bottom: 20px;">
        <h3 class="stitle" style="font-family:'Syne',sans-serif; font-size: 15px; font-weight: 700;">Gradebook Directory</h3>
        <div style="display: flex; gap: 8px;">
          <button class="btn sm" id="save-all-grades-btn">Save Scores</button>
          <button class="btn sm primary" id="bulk-generate-reportcards-btn">Print Roster Report</button>
        </div>
      </div>
      
      <div class="tw">
        <table>
          <thead>
            <tr>
              <th>Student</th>
              <th>Mathematics</th>
              <th>English Lang.</th>
              <th>Basic Science</th>
              <th>Average</th>
              <th>Grade</th>
              <th style="width: 130px;">Report Card</th>
            </tr>
          </thead>
          <tbody id="exam-tbl-body"></tbody>
        </table>
      </div>
    </div>
  `;

  renderGradebookRows();

  // Bind actions
  document.getElementById('save-all-grades-btn').addEventListener('click', saveAllGradebookScores);
  document.getElementById('bulk-generate-reportcards-btn').addEventListener('click', () => {
    showToast('Roster reports compiled! Click "Print" next to any student to view their official report card.');
  });
}

function renderGradebookRows() {
  const tbody = document.getElementById('exam-tbl-body');
  if (!tbody) return;

  tbody.innerHTML = state.students.map((s, index) => {
    const grades = state.grades[s.id] || {
      'Mathematics': { ca: 20, exam: 50 },
      'English Language': { ca: 20, exam: 50 },
      'Basic Science': { ca: 20, exam: 50 }
    };

    const mathScore = (grades['Mathematics']?.ca || 0) + (grades['Mathematics']?.exam || 0);
    const englishScore = (grades['English Language']?.ca || 0) + (grades['English Language']?.exam || 0);
    const scienceScore = (grades['Basic Science']?.ca || 0) + (grades['Basic Science']?.exam || 0);

    const average = Math.round((mathScore + englishScore + scienceScore) / 3);
    
    // Grade letter calculation
    let gradeLetter = 'F';
    let pillClass = 'pc';
    if (average >= 70) { gradeLetter = 'A'; pillClass = 'pg'; }
    else if (average >= 60) { gradeLetter = 'B'; pillClass = 'pg'; }
    else if (average >= 50) { gradeLetter = 'C'; pillClass = 'pa'; }
    else if (average >= 45) { gradeLetter = 'D'; pillClass = 'pa'; }

    const colors = ['#2ec479', '#3498db', '#f5b041', '#e74c3c', '#9b59b6'];
    const avColor = colors[index % colors.length];

    return `
      <tr data-student-id="${s.id}">
        <td>
          <div class="tdn">
            <div class="avxs" style="background: ${avColor}">${s.f[0]}${s.l[0]}</div>
            ${s.f} ${s.l}
          </div>
        </td>
        <td>
          <input type="number" min="0" max="100" class="grade-input-field" data-subject="Mathematics" value="${mathScore}" style="width: 70px; border: 1px solid var(--border); border-radius: 6px; padding: 6px 10px; text-align: center;" />
        </td>
        <td>
          <input type="number" min="0" max="100" class="grade-input-field" data-subject="English Language" value="${englishScore}" style="width: 70px; border: 1px solid var(--border); border-radius: 6px; padding: 6px 10px; text-align: center;" />
        </td>
        <td>
          <input type="number" min="0" max="100" class="grade-input-field" data-subject="Basic Science" value="${scienceScore}" style="width: 70px; border: 1px solid var(--border); border-radius: 6px; padding: 6px 10px; text-align: center;" />
        </td>
        <td style="font-weight: 700;">${average}%</td>
        <td><span class="pill ${pillClass}">${gradeLetter}</span></td>
        <td>
          <button class="btn sm print-reportcard-btn" data-id="${s.id}">
            <i data-lucide="printer" style="width:12px; height:12px; vertical-align:middle;"></i> Print
          </button>
        </td>
      </tr>
    `;
  }).join('');

  // Bind individual print actions
  tbody.querySelectorAll('.print-reportcard-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const studentId = btn.getAttribute('data-id');
      openReportCardPrintModal(studentId);
    });
  });

  lucide.createIcons();
}

function saveAllGradebookScores() {
  const rows = document.querySelectorAll('#exam-tbl-body tr');
  rows.forEach(row => {
    const studentId = row.getAttribute('data-student-id');
    const inputs = row.querySelectorAll('.grade-input-field');
    
    inputs.forEach(input => {
      const subject = input.getAttribute('data-subject');
      const totalScore = Math.max(0, Math.min(100, parseInt(input.value) || 0));
      
      // Calculate realistic split: 30% CA, 70% Exam
      const ca = Math.round(totalScore * 0.3);
      const exam = totalScore - ca;

      saveGrades(studentId, subject, ca, exam);
    });
  });

  showToast('✓ Gradebook scores updated and saved successfully.');
  renderExams();
}

// Generate Printable Report Card Modal
function openReportCardPrintModal(studentId) {
  const student = state.students.find(s => s.id === studentId);
  if (!student) return;

  const grades = state.grades[studentId] || {};
  const subjects = ['Mathematics', 'English Language', 'Basic Science'];

  const rowsHtml = subjects.map(sub => {
    const scoreRow = grades[sub] || { ca: 0, exam: 0 };
    const total = scoreRow.ca + scoreRow.exam;

    let grade = 'F';
    let remark = 'Fail';
    if (total >= 70) { grade = 'A'; remark = 'Excellent'; }
    else if (total >= 60) { grade = 'B'; remark = 'Very Good'; }
    else if (total >= 50) { grade = 'C'; remark = 'Good (Credit)'; }
    else if (total >= 45) { grade = 'D'; remark = 'Satisfactory'; }

    return `
      <tr>
        <td><strong>${sub}</strong></td>
        <td style="text-align: center;">30</td>
        <td style="text-align: center;">${scoreRow.ca}</td>
        <td style="text-align: center;">70</td>
        <td style="text-align: center;">${scoreRow.exam}</td>
        <td style="text-align: center;">100</td>
        <td style="text-align: center; font-weight: 700;">${total}</td>
        <td style="text-align: center; font-weight: 700;">${grade}</td>
        <td>${remark}</td>
      </tr>
    `;
  }).join('');

  const totalsSum = subjects.reduce((sum, sub) => {
    const sc = grades[sub] || { ca: 0, exam: 0 };
    return sum + sc.ca + sc.exam;
  }, 0);
  const average = Math.round(totalsSum / subjects.length);
  
  let finalGrade = 'F';
  if (average >= 70) finalGrade = 'A';
  else if (average >= 60) finalGrade = 'B';
  else if (average >= 50) finalGrade = 'C';
  else if (average >= 45) finalGrade = 'D';

  openModal(`
    <div class="modal" style="width: 800px; max-width: 95vw;">
      <div class="mhd" style="border-bottom: 1px solid var(--border); padding-bottom: 12px; margin-bottom: 16px;">
        <h3>Print Preview &mdash; Report Card</h3>
        <button class="mclose" onclick="closeModal()">&times;</button>
      </div>

      <!-- Printable report card template -->
      <div id="printable-report-card-container" style="background:#ffffff; color:#000000; padding:24px; border:2px solid #000000;">
        <div style="text-align: center; margin-bottom: 24px;">
          <h2 style="font-family: 'Syne', sans-serif; font-size: 24px; font-weight: 800; color: #111;">${state.settings.schoolName.toUpperCase()}</h2>
          <p style="font-size: 11px; text-transform: uppercase; letter-spacing: 0.5px; color:#444;">${state.settings.address}, ${state.settings.city} &middot; ${state.settings.phone}</p>
          <h3 style="font-family: 'Syne', sans-serif; margin-top: 10px; font-size:15px; border-bottom: 2px solid #000; display: inline-block; padding-bottom: 2px;">OFFICIAL STUDENT REPORT CARD</h3>
        </div>

        <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin-bottom: 20px; background:#f4f6f4; padding:12px; font-size:12.5px;">
          <div><strong>Student Name:</strong> ${student.f} ${student.l}</div>
          <div><strong>Student ID:</strong> ${student.id}</div>
          <div><strong>Grade Class:</strong> ${student.cls}</div>
          <div><strong>Academic Term:</strong> Second Term</div>
          <div><strong>Academic Session:</strong> 2025/2026</div>
          <div><strong>Attendance Rate:</strong> ${student.id === 'GLA/004' ? 76 : 92}%</div>
        </div>

        <table style="width:100%; border-collapse:collapse; margin-bottom: 20px; font-size: 12px; border: 1px solid #000;">
          <thead>
            <tr style="background: #e2e8e2;">
              <th style="border: 1px solid #000; padding: 8px;">Subject</th>
              <th style="border: 1px solid #000; padding: 8px; text-align: center;">Max CA</th>
              <th style="border: 1px solid #000; padding: 8px; text-align: center;">Obtained CA</th>
              <th style="border: 1px solid #000; padding: 8px; text-align: center;">Max Exam</th>
              <th style="border: 1px solid #000; padding: 8px; text-align: center;">Obtained Exam</th>
              <th style="border: 1px solid #000; padding: 8px; text-align: center;">Max Total</th>
              <th style="border: 1px solid #000; padding: 8px; text-align: center;">Total Obtained</th>
              <th style="border: 1px solid #000; padding: 8px; text-align: center;">Grade</th>
              <th style="border: 1px solid #000; padding: 8px;">Remarks</th>
            </tr>
          </thead>
          <tbody>
            ${rowsHtml}
          </tbody>
        </table>

        <div style="display:flex; justify-content:space-between; background:#e2e8e2; padding:10px 14px; border: 1px solid #000; font-weight:700; font-size:13.5px; margin-bottom: 30px;">
          <span>CUMULATIVE AVERAGE: ${average}%</span>
          <span>OVERALL GRADE: ${finalGrade}</span>
          <span>RESULT STATUS: PASS</span>
        </div>

        <div style="display:grid; grid-template-columns: 1fr 1fr; gap: 60px; margin-top: 40px;">
          <div style="border-top:1px solid #333; text-align:center; padding-top: 6px; font-size:12px; font-weight:600;">Form Teacher Signature</div>
          <div style="border-top:1px solid #333; text-align:center; padding-top: 6px; font-size:12px; font-weight:600;">School Principal Signature</div>
        </div>
      </div>

      <div style="display:flex; gap:10px; justify-content: flex-end; margin-top:20px;">
        <button class="btn" onclick="closeModal()">Cancel</button>
        <button class="btn primary" id="confirm-print-reportcard-btn">
          <i data-lucide="printer" style="width:14px; height:14px;"></i> Send to Printer
        </button>
      </div>
    </div>
  `);

  // Bind printer command
  document.getElementById('confirm-print-reportcard-btn').addEventListener('click', () => {
    // Add printable class to report card container, invoke print dialog, then clear
    const reportCard = document.getElementById('printable-report-card-container');
    reportCard.classList.add('printable-area');
    window.print();
    reportCard.classList.remove('printable-area');
  });
}

// Action Trigger redirect from Header Button
window.addEventListener('action:generateReports', () => {
  showToast('Please print individual reports card using the "Print" buttons in the Gradebook rows.');
});
