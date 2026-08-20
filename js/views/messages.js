// MESSAGES VIEW MODULE

import { state, sendParentMessage } from '../store.js';
import { showToast } from '../app.js';

let activeStudentId = 'GLA/001';

export function renderMessages() {
  const container = document.getElementById('page-messages');
  if (!container) return;

  // Render Skeleton Page (2-column layout: threads on left, active chat on right)
  container.innerHTML = `
    <div class="g3" style="grid-template-columns: 1.2fr 2fr; gap: 20px; align-items: stretch; min-height: 500px;">
      
      <!-- CHAT THREADS LIST -->
      <div class="card" style="padding: 16px; margin-bottom: 0; display: flex; flex-direction: column;">
        <div class="ctitle" style="margin-bottom: 14px;">Conversations</div>
        <div id="chat-threads-container" style="flex: 1; overflow-y: auto; max-height: 450px;"></div>
      </div>

      <!-- ACTIVE CHAT WINDOW -->
      <div class="card" style="padding: 20px; margin-bottom: 0; display: flex; flex-direction: column; justify-content: space-between;">
        
        <!-- CHAT HEADER -->
        <div id="chat-window-header" style="border-bottom: 1px solid var(--border); padding-bottom: 12px; margin-bottom: 14px; display: flex; align-items: center; justify-content: space-between;">
          <!-- Loaded dynamically -->
        </div>

        <!-- CHAT BUBBLES AREA -->
        <div id="chat-history-bubbles" class="chat-history" style="flex: 1; min-height: 280px; max-height: 320px;">
          <!-- Loaded dynamically -->
        </div>

        <!-- CHAT INPUT AREA -->
        <form id="chat-composer-form" style="display: flex; gap: 10px; margin-top: 14px;">
          <input type="text" id="chat-input-box" placeholder="Type SMS message reply to parent..." style="flex: 1; border: 1px solid var(--border); border-radius: var(--radius-sm); padding: 10px 14px; outline: none; background: var(--bg-card); color: var(--text-primary);" required autocomplete="off" />
          <button type="submit" class="btn primary">
            <i data-lucide="send" style="width: 14px; height: 14px;"></i> Send
          </button>
        </form>

      </div>
    </div>
  `;

  renderChatThreads();
  renderActiveChat();

  // Bind Form Submit
  const form = document.getElementById('chat-composer-form');
  if (form) {
    form.addEventListener('submit', handleSendMessage);
  }
}

function renderChatThreads() {
  const threadsContainer = document.getElementById('chat-threads-container');
  if (!threadsContainer) return;

  // Gather students that have messages in state
  const messageKeys = Object.keys(state.messages);
  
  if (messageKeys.length === 0) {
    threadsContainer.innerHTML = '<div style="text-align:center; color:var(--text-muted); padding:20px;">No messages yet.</div>';
    return;
  }

  threadsContainer.innerHTML = messageKeys.map(stuId => {
    const student = state.students.find(s => s.id === stuId);
    if (!student) return '';

    const history = state.messages[stuId];
    const lastMsg = history[history.length - 1];
    
    // Count unreads
    const unreadCount = history.filter(m => m.unread).length;
    const isActive = stuId === activeStudentId;

    return `
      <div class="chat-thread-item" data-id="${stuId}" style="padding: 12px; border-radius: var(--radius-sm); border-bottom: 1px solid var(--border); cursor: pointer; transition: var(--transition); background: ${isActive ? 'var(--accent-light)' : 'transparent'}; margin-bottom: 4px;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px;">
          <strong style="font-size: 13.5px; color: ${isActive ? 'var(--accent)' : 'var(--text-primary)'};">${student.par}</strong>
          <span style="font-size: 10.5px; color: var(--text-muted);">${lastMsg ? lastMsg.time.split(' ').slice(1).join(' ') : ''}</span>
        </div>
        <div style="font-size: 11px; color: var(--text-muted); margin-bottom: 4px; font-weight:600;">Re: ${student.f} ${student.l} (${student.cls})</div>
        <div style="display: flex; align-items: center; justify-content: space-between; gap: 8px;">
          <span style="font-size: 12.5px; color: var(--text-secondary); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 180px;">
            ${lastMsg ? lastMsg.text : ''}
          </span>
          ${unreadCount > 0 && !isActive ? `<span class="pill pg" style="padding:1px 6px; font-size:10px; border-radius:20px; font-weight:700;">${unreadCount}</span>` : ''}
        </div>
      </div>
    `;
  }).join('');

  // Bind thread clicks
  threadsContainer.querySelectorAll('.chat-thread-item').forEach(item => {
    item.addEventListener('click', () => {
      activeStudentId = item.getAttribute('data-id');
      
      // Clear unreads
      if (state.messages[activeStudentId]) {
        state.messages[activeStudentId].forEach(m => m.unread = false);
      }
      
      // Sync sidebar badges
      const unreadMsgs = Object.values(state.messages).reduce((acc, mList) => {
        return acc + mList.filter(m => m.unread).length;
      }, 0);
      document.getElementById('msg-badge').textContent = unreadMsgs;

      renderMessages();
    });
  });
}

function renderActiveChat() {
  const header = document.getElementById('chat-window-header');
  const bubblesArea = document.getElementById('chat-history-bubbles');

  if (!header || !bubblesArea) return;

  const student = state.students.find(s => s.id === activeStudentId);
  if (!student) {
    header.innerHTML = '<div>Select a conversation</div>';
    bubblesArea.innerHTML = '';
    return;
  }

  // Render Header
  header.innerHTML = `
    <div>
      <div style="font-family:'Syne',sans-serif; font-size:16px; font-weight:700; color:var(--text-primary);">${student.par}</div>
      <div style="font-size: 11.5px; color: var(--text-muted); font-weight: 500;">Parent of ${student.f} ${student.l} &middot; Class ${student.cls}</div>
    </div>
    <div style="display:flex; gap:6px;">
      <a href="tel:${student.ph}" class="btn sm icon-only" title="Call Parent"><i data-lucide="phone" style="width:14px; height:14px;"></i></a>
    </div>
  `;

  // Render bubbles
  const history = state.messages[activeStudentId] || [];
  bubblesArea.innerHTML = history.map(m => {
    const isSchool = m.sender === 'school';
    return `
      <div style="display: flex; flex-direction: column; width: 100%; align-items: ${isSchool ? 'flex-end' : 'flex-start'}; margin-bottom: 12px;">
        <div class="msg-bubble ${m.sender}">
          ${m.text}
        </div>
        <div style="font-size: 10px; color: var(--text-muted); margin: 0 4px; font-weight:500;">
          ${m.sender === 'school' ? 'School Admin' : 'Parent'} &bull; ${m.time}
        </div>
      </div>
    `;
  }).join('');

  // Scroll to bottom
  bubblesArea.scrollTop = bubblesArea.scrollHeight;
  lucide.createIcons();
}

function handleSendMessage(e) {
  e.preventDefault();
  const input = document.getElementById('chat-input-box');
  if (!input) return;

  const text = input.value.trim();
  if (!text) return;

  sendParentMessage(activeStudentId, text, 'school');
  input.value = '';
  
  // Re-render
  renderActiveChat();
  renderChatThreads();
  
  showToast('✓ SMS Reply sent to parent');
}

// Redirect trigger for announcements
window.addEventListener('action:openNewAnnouncement', () => {
  // Open dialog for announcement broadcaster
  openModal(`
    <div class="modal" style="width: 480px;">
      <div class="mhd">
        <h3>Broadcast SMS Announcement</h3>
        <button class="mclose" onclick="closeModal()">&times;</button>
      </div>
      <form id="broadcast-announcement-form">
        <div class="fg">
          <label>Target Audience</label>
          <select id="m-broad-target" required>
            <option>All Parent Contacts</option>
            <option>Junior Secondary Parents</option>
            <option>Senior Secondary Parents</option>
            <option>Parents with tuition balance</option>
          </select>
        </div>
        
        <div class="fg">
          <label>Category</label>
          <select id="m-broad-cat" required>
            <option>General Announcement</option>
            <option>Academic Notice</option>
            <option>Payment Reminder</option>
          </select>
        </div>

        <div class="fg" style="margin-bottom: 24px;">
          <label>Message Content</label>
          <textarea id="m-broad-msg" placeholder="Type school announcement text..." required></textarea>
        </div>

        <div style="display:flex; gap:10px; justify-content: flex-end;">
          <button type="button" class="btn" onclick="closeModal()">Cancel</button>
          <button type="submit" class="btn primary">Send Broadcast</button>
        </div>
      </form>
    </div>
  `);

  const form = document.getElementById('broadcast-announcement-form');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const target = document.getElementById('m-broad-target').value;
      const count = target === 'All Parent Contacts' ? state.students.length : Math.max(1, Math.floor(state.students.length * 0.4));
      
      closeModal();
      showToast(`✓ Broadcast SMS successfully queued and sent to ${count} parent contacts!`);
    });
  }
});
