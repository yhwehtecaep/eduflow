// NOTICE BOARD & EVENTS VIEW MODULE

import { state, addNotice } from '../store.js';
import { openModal, closeModal, showToast } from '../app.js';

export function renderNotices() {
  const container = document.getElementById('page-notices');
  if (!container) return;

  // Render Notices
  const noticesHtml = state.notices.map(n => {
    let cardClass = '';
    if (n.type === 'urgent') cardClass = 'urgent';
    else if (n.type === 'info') cardClass = 'info';

    return `
      <div class="notice ${cardClass}">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">
          <div class="ntitle">${n.title}</div>
          <span style="font-size:10.5px; color:var(--text-muted); font-weight:600;">
            ${n.date ? new Date(n.date).toLocaleDateString('en-NG', {day:'numeric', month:'short'}) : 'Just now'}
          </span>
        </div>
        <div class="nbody">${n.body}</div>
      </div>
    `;
  }).join('');

  // Render Events Timeline
  const eventsHtml = state.events.map(e => {
    // Styling pills based on event type
    let pillClass = 'pgr';
    if (e.type === 'academic') pillClass = 'pb';
    else if (e.type === 'holiday') pillClass = 'pgr';
    else if (e.type === 'admin') pillClass = 'pa';
    else if (e.type === 'sport') pillClass = 'pg';

    const dateParts = e.d.split(' ');
    const month = dateParts[0];
    const day = dateParts[1] || '';

    return `
      <div style="display: flex; align-items: center; gap: 14px; padding: 12px 0; border-bottom: 1px solid var(--border);">
        <div style="min-width: 48px; text-align: center; background: var(--bg-primary); border-radius: var(--radius-sm); padding: 6px 4px; border:1px solid var(--border);">
          <div style="font-size: 9.5px; color: var(--text-muted); font-weight:700; text-transform:uppercase;">${month}</div>
          <div style="font-family: 'Syne', sans-serif; font-size: 17px; font-weight: 800; color:var(--accent); line-height:1.2;">${day}</div>
        </div>
        <div style="flex:1;">
          <div style="font-size: 13.5px; font-weight: 600; color:var(--text-primary);">${e.n}</div>
          <span class="pill ${pillClass}" style="margin-top: 3px; font-size: 9.5px; padding:1px 6px; text-transform:uppercase;">${e.type}</span>
        </div>
      </div>
    `;
  }).join('');

  container.innerHTML = `
    <div class="g2">
      <!-- NOTICE BOARD PANEL -->
      <div class="card" style="display:flex; flex-direction:column;">
        <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:18px;">
          <div class="ctitle" style="margin-bottom:0;">Notice Board</div>
        </div>
        <div style="max-height: 480px; overflow-y:auto; padding-right: 4px;">
          ${noticesHtml || '<div style="padding:20px; text-align:center; color:var(--text-muted);">No notices posted yet</div>'}
        </div>
      </div>

      <!-- UPCOMING EVENTS Timeline -->
      <div class="card" style="display:flex; flex-direction:column;">
        <div class="ctitle">Upcoming Events</div>
        <div style="max-height: 480px; overflow-y:auto; padding-right: 4px;">
          ${eventsHtml || '<div style="padding:20px; text-align:center; color:var(--text-muted);">No upcoming events scheduled</div>'}
        </div>
      </div>
    </div>
  `;
}

// Action Trigger to add announcement
window.addEventListener('action:openAddNotice', () => {
  openModal(`
    <div class="modal">
      <div class="mhd">
        <h3>Publish Notice Board Announcement</h3>
        <button class="mclose" onclick="closeModal()">&times;</button>
      </div>
      <form id="add-notice-form">
        <div class="fg">
          <label>Announcement Title</label>
          <input type="text" id="m-ntitle" placeholder="e.g. End of Term Examination Timetable" required />
        </div>

        <div class="fg">
          <label>Importance Category</label>
          <select id="m-ntype" required>
            <option value="">General announcement (Green theme)</option>
            <option value="urgent">Urgent notice (Red danger theme)</option>
            <option value="info">Info / Reminder (Blue theme)</option>
          </select>
        </div>

        <div class="fg" style="margin-bottom:24px;">
          <label>Detailed Announcement Text</label>
          <textarea id="m-nbody" placeholder="Write announcement details for notice board..." required></textarea>
        </div>

        <div style="display:flex; gap:10px; justify-content: flex-end;">
          <button type="button" class="btn" onclick="closeModal()">Cancel</button>
          <button type="submit" class="btn primary">Publish Announcement</button>
        </div>
      </form>
    </div>
  `);

  const form = document.getElementById('add-notice-form');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      
      const title = document.getElementById('m-ntitle').value;
      const body = document.getElementById('m-nbody').value;
      const type = document.getElementById('m-ntype').value;
      const todayDate = new Date().toISOString().split('T')[0];

      addNotice({
        id: 'not-' + Date.now(),
        title,
        body,
        type,
        date: todayDate
      });

      closeModal();
      showToast('✓ Announcement published to Notice Board');
      
      // Refresh Notices list
      if (document.getElementById('page-notices').classList.contains('active')) {
        renderNotices();
      }
    });
  }
});
