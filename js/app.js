// MAIN APPLICATION ROUTER & INTERACTIVE LOGIC

import { state, readAllNotifications } from './store.js';

// Static Imports of View modules
import { renderDashboard } from './views/dashboard.js';
import { renderStudents } from './views/students.js';
import { renderAttendance } from './views/attendance.js';
import { renderClasses } from './views/classes.js';
import { renderSchedule } from './views/schedule.js';
import { renderExams } from './views/exams.js';
import { renderFees } from './views/fees.js';
import { renderReports } from './views/reports.js';
import { renderMessages } from './views/messages.js';
import { renderNotices } from './views/notices.js';
import { renderSettings } from './views/settings.js';

// Page config metadata
const meta = {
  dashboard: { title: 'Dashboard', actionLabel: 'Add Student', actionFn: 'openAddStudent' },
  students: { title: 'Students list', actionLabel: 'Add Student', actionFn: 'openAddStudent' },
  attendance: { title: 'Mark Attendance', actionLabel: 'Save Attendance', actionFn: 'saveAttendance' },
  classes: { title: 'Class Directories', actionLabel: 'Add Class', actionFn: 'openAddClass' },
  schedule: { title: 'Timetable Maker', actionLabel: 'Add Period', actionFn: 'openAddPeriod' },
  exams: { title: 'Exams & Reports', actionLabel: 'Generate Cards', actionFn: 'generateReports' },
  fees: { title: 'Fee Collection', actionLabel: 'Record Payment', actionFn: 'openRecordPayment' },
  reports: { title: 'Analytics & Reports', actionLabel: 'Print Report', actionFn: 'printSummary' },
  messages: { title: 'Parent Messages', actionLabel: 'Announcement', actionFn: 'openNewAnnouncement' },
  notices: { title: 'Notice Board', actionLabel: 'Add Notice', actionFn: 'openAddNotice' },
  settings: { title: 'System Settings', actionLabel: 'Save Settings', actionFn: 'saveSettings' }
};

const renderers = {
  dashboard: renderDashboard,
  students: renderStudents,
  attendance: renderAttendance,
  classes: renderClasses,
  schedule: renderSchedule,
  exams: renderExams,
  fees: renderFees,
  reports: renderReports,
  messages: renderMessages,
  notices: renderNotices,
  settings: renderSettings
};

// Global Toast utility
export function showToast(message) {
  const toast = document.getElementById('toast');
  if (toast) {
    toast.textContent = message;
    toast.classList.add('show');
    // Clear existing timeouts
    if (window.toastTimeout) clearTimeout(window.toastTimeout);
    window.toastTimeout = setTimeout(() => {
      toast.classList.remove('show');
    }, 3000);
  }
}
window.showToast = showToast;

// Global Modals/Overlays Handler
export function openModal(modalHtml) {
  const overlay = document.getElementById('moverlay-container');
  if (overlay) {
    overlay.innerHTML = modalHtml;
    overlay.classList.add('open');
    lucide.createIcons();
    
    // Bind click away
    overlay.onclick = (e) => {
      if (e.target === overlay) {
        closeModal();
      }
    };
  }
}
window.openModal = openModal;

export function closeModal() {
  const overlay = document.getElementById('moverlay-container');
  if (overlay) {
    overlay.classList.remove('open');
    setTimeout(() => {
      overlay.innerHTML = '';
    }, 200);
  }
}
window.closeModal = closeModal;

// Global Slide-Over Sheet handler
export function openSlideOver(bodyHtml) {
  const slideover = document.getElementById('profile-slideover');
  if (slideover) {
    slideover.innerHTML = bodyHtml;
    slideover.classList.add('open');
    lucide.createIcons();
  }
}
window.openSlideOver = openSlideOver;

export function closeSlideOver() {
  const slideover = document.getElementById('profile-slideover');
  if (slideover) {
    slideover.classList.remove('open');
  }
}
window.closeSlideOver = closeSlideOver;

// Trigger Action helper using CustomEvents
function triggerAction(actionFn) {
  window.dispatchEvent(new CustomEvent(`action:${actionFn}`));
}

// Router Navigation function
export function navigateTo(pageId) {
  // Update browser state
  localStorage.setItem('eduflow_active_page', pageId);

  // Hide all pages, remove active classes
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('#sidebar .nav-item').forEach(item => item.classList.remove('active'));
  document.querySelectorAll('#bnav .bn').forEach(item => item.classList.remove('active'));

  // Show page
  const pageElement = document.getElementById(`page-${pageId}`);
  if (pageElement) {
    pageElement.classList.add('active');
  }

  // Update navbar/bnav UI state
  const sidebarBtn = document.querySelector(`#sidebar .nav-item[data-page="${pageId}"]`);
  if (sidebarBtn) sidebarBtn.classList.add('active');

  const bottomBtn = document.querySelector(`#bnav .bn[data-page="${pageId}"]`);
  if (bottomBtn) bottomBtn.classList.add('active');

  // Update title text
  const m = meta[pageId] || { title: pageId, actionLabel: 'Action', actionFn: 'stub' };
  document.getElementById('ptitle').textContent = m.title;

  // Render view
  const renderFn = renderers[pageId];
  if (renderFn) {
    renderFn();
  }

  // Render Action Button
  const actionBtn = document.getElementById('main-action-btn');
  if (actionBtn) {
    actionBtn.querySelector('.btn-lbl').textContent = m.actionLabel;
    
    // Clear existing event listeners by replacing button with a clone
    const newActionBtn = actionBtn.cloneNode(true);
    actionBtn.parentNode.replaceChild(newActionBtn, actionBtn);
    
    // Attach trigger event
    newActionBtn.addEventListener('click', () => {
      triggerAction(m.actionFn);
    });
  }

  // Close mobile sidebar drawer
  closeSidebar();
  
  // Re-initialize Lucide Icons
  lucide.createIcons();
}
window.navigateTo = navigateTo;

// ==========================================
// THEME SWITCHER
// ==========================================

const themeToggle = document.getElementById('theme-toggle');
const themeIconLight = document.getElementById('theme-icon-light');
const themeIconDark = document.getElementById('theme-icon-dark');

const savedTheme = localStorage.getItem('eduflow_theme') || 'light';
document.documentElement.setAttribute('data-theme', savedTheme);
updateThemeUI(savedTheme);

themeToggle.addEventListener('click', () => {
  const currentTheme = document.documentElement.getAttribute('data-theme');
  const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', newTheme);
  localStorage.setItem('eduflow_theme', newTheme);
  updateThemeUI(newTheme);
  showToast(`Switched to ${newTheme} mode`);
});

function updateThemeUI(theme) {
  if (theme === 'dark') {
    themeIconLight.style.display = 'none';
    themeIconDark.style.display = 'block';
  } else {
    themeIconLight.style.display = 'block';
    themeIconDark.style.display = 'none';
  }
}

// ==========================================
// OFF-CANVAS MOBILE DRAWER
// ==========================================

const menuBtn = document.getElementById('menu-btn');
const sidebar = document.getElementById('sidebar');
const sbOverlay = document.getElementById('sb-overlay');

function openSidebar() {
  sidebar.classList.add('open');
  sbOverlay.classList.add('open');
}

function closeSidebar() {
  sidebar.classList.remove('open');
  sbOverlay.classList.remove('open');
}

menuBtn.addEventListener('click', openSidebar);
sbOverlay.addEventListener('click', closeSidebar);

// ==========================================
// NOTIFICATIONS DIALOG
// ==========================================

const notifBtn = document.getElementById('notif-btn');
notifBtn.addEventListener('click', () => {
  openNotificationsModal();
});

function openNotificationsModal() {
  const unreadCount = state.notifications.filter(n => !n.read).length;
  readAllNotifications();
  // Clear notification indicator dot
  const dot = document.querySelector('.notif-dot');
  if (dot) dot.style.display = 'none';
  
  const notificationsHtml = state.notifications.map(n => {
    let typeClass = 'pb';
    if (n.type === 'urgent') typeClass = 'pc';
    if (n.type === 'warn') typeClass = 'pa';
    if (n.type === 'success') typeClass = 'pg';
    
    return `
      <div style="padding: 14px 0; border-bottom: 1px solid var(--border); display: flex; gap: 12px; align-items: flex-start;">
        <span class="pill ${typeClass}" style="flex-shrink:0; text-transform:uppercase; font-size:9.5px; padding:2px 6px;">${n.type}</span>
        <span style="font-size: 13px; color: var(--text-secondary); line-height: 1.4;">${n.t}</span>
      </div>
    `;
  }).join('');

  openModal(`
    <div class="modal" style="width: 420px;">
      <div class="mhd">
        <h3>Notifications</h3>
        <button class="mclose" onclick="closeModal()">&times;</button>
      </div>
      <div style="max-height: 350px; overflow-y: auto;">
        ${notificationsHtml || '<div style="padding:20px; text-align:center; color:var(--text-muted);">No new notifications</div>'}
      </div>
      <div style="margin-top: 20px; display: flex; justify-content: flex-end;">
        <button class="btn sm primary" onclick="closeModal()">Dismiss All</button>
      </div>
    </div>
  `);
}

// ==========================================
// APPLICATION INITIALIZATION
// ==========================================

function initApp() {
  // Sync Badge Counts
  const outstandingCount = state.students.filter(s => s.due > s.paid).length;
  document.getElementById('fee-badge').textContent = outstandingCount;
  
  const unreadMsgs = Object.values(state.messages).reduce((acc, mList) => {
    return acc + mList.filter(m => m.unread).length;
  }, 0);
  document.getElementById('msg-badge').textContent = unreadMsgs;

  // Bind navigation click handlers
  document.querySelectorAll('#sidebar .nav-item').forEach(btn => {
    btn.addEventListener('click', () => {
      const pageId = btn.getAttribute('data-page');
      navigateTo(pageId);
    });
  });

  document.querySelectorAll('#bnav .bn').forEach(btn => {
    btn.addEventListener('click', () => {
      const pageId = btn.getAttribute('data-page');
      navigateTo(pageId);
    });
  });

  // Handle Initial Route
  const activePage = localStorage.getItem('eduflow_active_page') || 'dashboard';
  navigateTo(activePage);
  
  // Set up default window resized layout listeners
  window.addEventListener('resize', () => {
    window.dispatchEvent(new CustomEvent('window:resize'));
  });
}

// Start Application
document.addEventListener('DOMContentLoaded', initApp);
