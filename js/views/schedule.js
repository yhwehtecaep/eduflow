// SCHEDULE / TIMETABLE VIEW MODULE

import { state, addSchedulePeriod, deleteSchedulePeriod } from '../store.js';
import { openModal, closeModal, showToast } from '../app.js';

let activeClass = 'JSS 1A';
let activeDay = 'Mon';

export function renderSchedule() {
  const container = document.getElementById('page-schedule');
  if (!container) return;

  container.innerHTML = `
    <!-- CLASS CHOOSER TABS -->
    <div style="display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 18px; align-items: center;">
      <span style="font-size: 13.5px; color: var(--text-secondary); font-weight:600;">Class:</span>
      <button class="btn sm class-tab ${activeClass === 'JSS 1A' ? 'primary' : ''}" data-class="JSS 1A">JSS 1A</button>
      <button class="btn sm class-tab ${activeClass === 'Primary 3B' ? 'primary' : ''}" data-class="Primary 3B">Primary 3B</button>
      <button class="btn sm class-tab ${activeClass === 'SSS 2A' ? 'primary' : ''}" data-class="SSS 2A">SSS 2A</button>
    </div>

    <!-- MAIN TIMETABLE CONTAINER -->
    <div class="card">
      <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 12px; margin-bottom: 20px; border-bottom: 1px solid var(--border); padding-bottom: 14px;">
        <!-- DAY TABS -->
        <div id="day-tabs" style="display: flex; gap: 6px; flex-wrap: wrap;">
          ${['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].map(day => `
            <button class="btn sm day-tab-btn ${day === activeDay ? 'primary' : ''}" style="${day === activeDay ? '' : 'background:transparent; border-color:transparent;'}" data-day="${day}">
              ${day}
            </button>
          `).join('')}
        </div>
      </div>

      <!-- TIMETABLE LIST -->
      <div id="timetable-list-container"></div>
    </div>
  `;

  // Bind class selectors
  container.querySelectorAll('.class-tab').forEach(btn => {
    btn.addEventListener('click', () => {
      activeClass = btn.getAttribute('data-class');
      renderSchedule();
    });
  });

  // Bind day selectors
  container.querySelectorAll('.day-tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      activeDay = btn.getAttribute('data-day');
      renderSchedule();
    });
  });

  renderTimetableList();
}

function renderTimetableList() {
  const listContainer = document.getElementById('timetable-list-container');
  if (!listContainer) return;

  // Filter schedules. Note: initial mock data don't have cls property, so we default them to JSS 1A.
  const filtered = state.schedule.filter(p => {
    const matchesDay = p.d === activeDay;
    const matchesClass = p.cls ? p.cls === activeClass : activeClass === 'JSS 1A';
    return matchesDay && matchesClass;
  });

  if (filtered.length === 0) {
    listContainer.innerHTML = `
      <div style="text-align: center; padding: 40px 20px; color: var(--text-muted);">
        <i data-lucide="calendar-x" style="width:36px; height:36px; stroke-width:1.5; margin-bottom:10px; color:var(--text-muted);"></i>
        <div>No periods scheduled for ${activeClass} on ${activeDay}</div>
        <p style="font-size:12px; margin-top:4px;">Click the top-right button to add a new period.</p>
      </div>
    `;
    lucide.createIcons();
    return;
  }

  // Render Schedule timeline cards
  listContainer.innerHTML = filtered.map(p => `
    <div class="sci" style="align-items: center;">
      <div class="sct" style="font-size: 13px; font-weight: 700;">${p.t}</div>
      <div class="scb" style="background: ${p.c || 'var(--accent)'}; min-height: 46px;"></div>
      <div style="flex: 1;">
        <div class="scn" style="font-size:14.5px;">${p.s}</div>
        <div class="scs" style="font-size:12px; color:var(--text-muted);">
          <span><i data-lucide="user" style="width: 12px; height: 12px; vertical-align: middle;"></i> ${p.te}</span>
          <span>&middot;</span>
          <span><i data-lucide="map-pin" style="width: 12px; height: 12px; vertical-align: middle;"></i> ${p.r}</span>
        </div>
      </div>
      <div>
        <button class="btn sm danger icon-only delete-period-btn" data-id="${p.id}" aria-label="Delete Period">
          <i data-lucide="trash-2" style="width:14px; height:14px;"></i>
        </button>
      </div>
    </div>
  `).join('');

  // Bind deletes
  listContainer.querySelectorAll('.delete-period-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-id');
      if (confirm('Are you sure you want to delete this period from the timetable?')) {
        deleteSchedulePeriod(id);
        showToast('Period deleted');
        renderSchedule();
      }
    });
  });

  lucide.createIcons();
}

// Action Trigger to Add Period
window.addEventListener('action:openAddPeriod', () => {
  openModal(`
    <div class="modal">
      <div class="mhd">
        <h3>Add Period to ${activeClass}</h3>
        <button class="mclose" onclick="closeModal()">&times;</button>
      </div>
      <form id="add-period-form">
        <div class="frow">
          <div class="fg">
            <label>Day of Week</label>
            <select id="m-pd">
              <option ${activeDay === 'Mon' ? 'selected' : ''}>Mon</option>
              <option ${activeDay === 'Tue' ? 'selected' : ''}>Tue</option>
              <option ${activeDay === 'Wed' ? 'selected' : ''}>Wed</option>
              <option ${activeDay === 'Thu' ? 'selected' : ''}>Thu</option>
              <option ${activeDay === 'Fri' ? 'selected' : ''}>Fri</option>
            </select>
          </div>
          <div class="fg">
            <label>Time Slot</label>
            <input type="text" id="m-pt" placeholder="e.g. 11:30 AM" required />
          </div>
        </div>

        <div class="fg">
          <label>Subject Title</label>
          <input type="text" id="m-ps" placeholder="e.g. Biology" required />
        </div>

        <div class="frow" style="margin-bottom:20px;">
          <div class="fg">
            <label>Instructor / Teacher</label>
            <input type="text" id="m-pte" placeholder="e.g. Mrs. Funke" required />
          </div>
          <div class="fg">
            <label>Room / Laboratory</label>
            <input type="text" id="m-pr" placeholder="e.g. Lab 2" required />
          </div>
        </div>

        <div style="display:flex; gap:10px; justify-content: flex-end;">
          <button type="button" class="btn" onclick="closeModal()">Cancel</button>
          <button type="submit" class="btn primary">Add to Timetable</button>
        </div>
      </form>
    </div>
  `);

  // Handle Form Submit
  const form = document.getElementById('add-period-form');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      
      const d = document.getElementById('m-pd').value;
      const t = document.getElementById('m-pt').value;
      const s = document.getElementById('m-ps').value;
      const te = document.getElementById('m-pte').value;
      const r = document.getElementById('m-pr').value;

      const colors = ['#1D9E75', '#639922', '#D85A30', '#BA7517', '#378ADD', '#7F77DD', '#D4537E'];
      const randomColor = colors[Math.floor(Math.random() * colors.length)];

      addSchedulePeriod({
        id: 'sc-' + Date.now(),
        cls: activeClass,
        d, t, s, te, r,
        c: randomColor
      });

      closeModal();
      showToast(`✓ Added ${s} to ${d}'s timetable`);
      
      // Refresh Timetable
      activeDay = d;
      renderSchedule();
    });
  }
});
