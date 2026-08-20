// SYSTEM SETTINGS VIEW MODULE

import { state, updateSettings } from '../store.js';
import { showToast } from '../app.js';

export function renderSettings() {
  const container = document.getElementById('page-settings');
  if (!container) return;

  const s = state.settings;

  container.innerHTML = `
    <div class="g2">
      <!-- SCHOOL PROFILE CARD -->
      <form id="settings-profile-form" class="card">
        <div class="ctitle">School Profile Profile</div>
        
        <div class="frow">
          <div class="fg">
            <label>School Name</label>
            <input type="text" id="set-name" value="${s.schoolName}" required />
          </div>
          <div class="fg">
            <label>School Code</label>
            <input type="text" id="set-code" value="${s.schoolCode}" required />
          </div>
        </div>

        <div class="frow">
          <div class="fg">
            <label>Address</label>
            <input type="text" id="set-address" value="${s.address}" required />
          </div>
          <div class="fg">
            <label>City</label>
            <input type="text" id="set-city" value="${s.city}" required />
          </div>
        </div>

        <div class="frow" style="margin-bottom:20px;">
          <div class="fg">
            <label>Support Phone Number</label>
            <input type="text" id="set-phone" value="${s.phone}" required />
          </div>
          <div class="fg">
            <label>Support Email Address</label>
            <input type="email" id="set-email" value="${s.email}" required />
          </div>
        </div>

        <button type="submit" class="btn primary">Save Profile Changes</button>
      </form>

      <!-- TUITION STRUCTURE CARD -->
      <form id="settings-fees-form" class="card">
        <div class="ctitle">Termly Tuition Fee Structure</div>
        
        <div class="fg" style="margin-bottom:12px;">
          <label>Primary Section (₦)</label>
          <input type="number" id="set-fee-pri" value="${s.feeStructure['Primary'] || 45000}" min="0" required />
        </div>
        
        <div class="fg" style="margin-bottom:12px;">
          <label>Junior Secondary School - JSS (₦)</label>
          <input type="number" id="set-fee-jss" value="${s.feeStructure['JSS'] || 68000}" min="0" required />
        </div>

        <div class="fg" style="margin-bottom:24px;">
          <label>Senior Secondary School - SSS (₦)</label>
          <input type="number" id="set-fee-sss" value="${s.feeStructure['SSS'] || 85000}" min="0" required />
        </div>

        <button type="submit" class="btn primary">Update Fees Structure</button>
      </form>
    </div>
  `;

  // Bind local form submits
  document.getElementById('settings-profile-form').addEventListener('submit', handleProfileSubmit);
  document.getElementById('settings-fees-form').addEventListener('submit', handleFeesSubmit);
}

function handleProfileSubmit(e) {
  if (e) e.preventDefault();
  
  const schoolName = document.getElementById('set-name').value;
  const schoolCode = document.getElementById('set-code').value;
  const address = document.getElementById('set-address').value;
  const city = document.getElementById('set-city').value;
  const phone = document.getElementById('set-phone').value;
  const email = document.getElementById('set-email').value;

  updateSettings({
    schoolName,
    schoolCode,
    address,
    city,
    phone,
    email
  });

  showToast('✓ School profile parameters saved.');
}

function handleFeesSubmit(e) {
  if (e) e.preventDefault();

  const pri = parseInt(document.getElementById('set-fee-pri').value) || 0;
  const jss = parseInt(document.getElementById('set-fee-jss').value) || 0;
  const sss = parseInt(document.getElementById('set-fee-sss').value) || 0;

  updateSettings({
    feeStructure: {
      'Primary': pri,
      'JSS': jss,
      'SSS': sss
    }
  });

  showToast('✓ Tuition fee structures updated.');
}

// Global action binding from Topbar Action Button
window.addEventListener('action:saveSettings', () => {
  // Submit both forms programmatically
  const profileForm = document.getElementById('settings-profile-form');
  const feesForm = document.getElementById('settings-fees-form');
  
  if (profileForm && feesForm) {
    if (profileForm.checkValidity() && feesForm.checkValidity()) {
      handleProfileSubmit();
      handleFeesSubmit();
    } else {
      showToast('Error: Please fill in all required settings fields.');
    }
  }
});
