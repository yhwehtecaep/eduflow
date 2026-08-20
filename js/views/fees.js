// FEE COLLECTION VIEW MODULE

import { state, recordPayment } from '../store.js';
import { openModal, closeModal, showToast } from '../app.js';

export function renderFees() {
  const container = document.getElementById('page-fees');
  if (!container) return;

  // Compute live billing statistics
  const billed = state.students.reduce((sum, s) => sum + s.due, 0);
  const collected = state.students.reduce((sum, s) => sum + s.paid, 0);
  const outstanding = billed - collected;

  // Render Skeleton Page
  container.innerHTML = `
    <!-- FEES KPI STATS -->
    <div class="g3c">
      <div class="stat-card green" style="padding: 18px;">
        <div class="slabel">Billed This Term</div>
        <div class="sval" style="font-size: 22px;">₦${billed.toLocaleString()}</div>
      </div>
      <div class="stat-card teal" style="padding: 18px;">
        <div class="slabel">Tuition Collected</div>
        <div class="sval" style="font-size: 22px;">₦${collected.toLocaleString()}</div>
      </div>
      <div class="stat-card coral" style="padding: 18px;">
        <div class="slabel">Outstanding Dues</div>
        <div class="sval" style="font-size: 22px;">₦${outstanding.toLocaleString()}</div>
      </div>
    </div>

    <!-- FEES RECORDS TABLE -->
    <div class="card">
      <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 12px; margin-bottom: 20px;">
        <h3 class="stitle" style="font-family:'Syne',sans-serif; font-size: 15px; font-weight: 700;">Tuition Ledger &mdash; 2025/2026 Term 2</h3>
        <div style="display: flex; gap: 8px;">
          <button class="btn sm" id="fees-send-reminders-btn">Send Reminders</button>
        </div>
      </div>

      <div class="tw">
        <table>
          <thead>
            <tr>
              <th>Student</th>
              <th>Class</th>
              <th>Due Billed</th>
              <th>Amount Paid</th>
              <th>Balance Outstanding</th>
              <th>Status</th>
              <th style="width: 90px;">Action</th>
            </tr>
          </thead>
          <tbody id="fees-tbl-body"></tbody>
        </table>
      </div>
    </div>
  `;

  renderTuitionRows();

  // Bind Actions
  document.getElementById('fees-send-reminders-btn').addEventListener('click', () => {
    const overdueCount = state.students.filter(s => s.due > s.paid).length;
    showToast(`✓ Fee reminder SMS notifications dispatched to ${overdueCount} parent contacts.`);
  });
}

function renderTuitionRows() {
  const tbody = document.getElementById('fees-tbl-body');
  if (!tbody) return;

  tbody.innerHTML = state.students.map(s => {
    const balance = s.due - s.paid;
    const p = Math.round((s.paid / s.due) * 100);
    
    let statusPillClass = 'pc';
    let statusText = 'Unpaid';
    if (p === 100) { statusPillClass = 'pg'; statusText = 'Paid'; }
    else if (p > 0) { statusPillClass = 'pa'; statusText = 'Partial'; }

    return `
      <tr>
        <td><strong>${s.f} ${s.l}</strong></td>
        <td>${s.cls}</td>
        <td>₦${s.due.toLocaleString()}</td>
        <td>₦${s.paid.toLocaleString()}</td>
        <td style="font-weight: 700; color: ${balance > 0 ? 'var(--danger)' : 'var(--success)'};">
          ₦${balance.toLocaleString()}
        </td>
        <td><span class="pill ${statusPillClass}">${statusText}</span></td>
        <td>
          <button class="btn sm pay-fee-btn" data-id="${s.id}" ${balance === 0 ? 'disabled' : ''}>
            Pay
          </button>
        </td>
      </tr>
    `;
  }).join('');

  // Bind individual click handlers
  tbody.querySelectorAll('.pay-fee-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const studentId = btn.getAttribute('data-id');
      openPaymentModal(studentId);
    });
  });
}

// Payment Recording Modal
function openPaymentModal(selectedStudentId = '') {
  // Populate dropdown options
  const dropdownHtml = state.students.map(s => `
    <option value="${s.id}" ${s.id === selectedStudentId ? 'selected' : ''}>
      ${s.f} ${s.l} &mdash; ${s.cls} (Bal: ₦${(s.due - s.paid).toLocaleString()})
    </option>
  `).join('');

  openModal(`
    <div class="modal">
      <div class="mhd">
        <h3>Record Fee Payment</h3>
        <button class="mclose" onclick="closeModal()">&times;</button>
      </div>
      <form id="record-payment-form">
        <div class="fg">
          <label>Select Student</label>
          <select id="m-pay-student" required>
            <option value="" disabled ${!selectedStudentId ? 'selected' : ''}>Choose student...</option>
            ${dropdownHtml}
          </select>
        </div>

        <div class="frow">
          <div class="fg">
            <label>Amount (₦)</label>
            <input type="number" id="m-pay-amount" placeholder="e.g. 45000" min="1" required />
          </div>
          <div class="fg">
            <label>Payment Method</label>
            <select id="m-pay-method" required>
              <option selected>Bank Transfer</option>
              <option>Paystack</option>
              <option>Cash</option>
              <option>Flutterwave</option>
            </select>
          </div>
        </div>

        <div class="fg" style="margin-bottom: 24px;">
          <label>Reference / Teller ID</label>
          <input type="text" id="m-pay-ref" placeholder="Transaction ref code" required />
        </div>

        <div style="display:flex; gap:10px; justify-content: flex-end;">
          <button type="button" class="btn" onclick="closeModal()">Cancel</button>
          <button type="submit" class="btn primary">Record & View Receipt</button>
        </div>
      </form>
    </div>
  `);

  // Handle Submit
  const form = document.getElementById('record-payment-form');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      
      const sId = document.getElementById('m-pay-student').value;
      const amt = parseInt(document.getElementById('m-pay-amount').value) || 0;
      const method = document.getElementById('m-pay-method').value;
      const ref = document.getElementById('m-pay-ref').value;

      // Fetch student to ensure they are not overpaying
      const s = state.students.find(x => x.id === sId);
      if (s && amt > (s.due - s.paid)) {
        alert(`Warning: Payment amount (₦${amt.toLocaleString()}) exceeds student's remaining tuition balance (₦${(s.due - s.paid).toLocaleString()}). Setting payment to remaining balance.`);
      }

      const receipt = recordPayment(sId, amt, method, ref);
      
      closeModal();
      showToast('✓ Payment recorded successfully!');
      
      // Open receipt printer preview
      if (receipt) {
        openReceiptPrintModal(receipt);
      }

      // Re-render
      if (document.getElementById('page-fees').classList.contains('active')) {
        renderFees();
      }
    });
  }
}

// Receipt Print modal
function openReceiptPrintModal(r) {
  openModal(`
    <div class="modal" style="width: 480px;">
      <div class="mhd" style="border-bottom:1px solid var(--border); padding-bottom:12px; margin-bottom:16px;">
        <h3>Payment Receipt</h3>
        <button class="mclose" onclick="closeModal()">&times;</button>
      </div>

      <!-- Receipt template container -->
      <div class="print-card-receipt" id="printable-receipt-container" style="border:1px dashed #000; padding:20px; font-family:'Courier New', monospace; background:#ffffff; color:#000000;">
        <div style="text-align:center; border-bottom:1px dashed #000; padding-bottom:14px; margin-bottom:14px;">
          <h2 style="font-size:18px; font-weight:700;">GREENLEAF ACADEMY</h2>
          <p style="font-size:11px; margin-top:2px;">Lagos, Nigeria</p>
          <h3 style="font-size:13px; font-weight:700; margin-top:10px; background:#eee; padding:3px 0; letter-spacing:0.5px;">OFFICIAL PAYMENT RECEIPT</h3>
        </div>

        <div class="print-row"><span style="color:#555;">Receipt No:</span><strong>${r.receiptNo}</strong></div>
        <div class="print-row"><span style="color:#555;">Date:</span><strong>${r.date}</strong></div>
        <div class="print-row"><span style="color:#555;">Student:</span><strong>${r.studentName}</strong></div>
        <div class="print-row"><span style="color:#555;">Class:</span><strong>${r.class}</strong></div>
        <div class="print-row"><span style="color:#555;">Method:</span><strong>${r.method}</strong></div>
        <div class="print-row"><span style="color:#555;">Reference:</span><strong style="word-break:break-all;">${r.ref}</strong></div>
        
        <div class="print-row total" style="border-top:1px dashed #000; font-size:15px; margin-top:10px; padding-top:10px;">
          <span>AMOUNT PAID:</span><strong>₦${r.amount.toLocaleString()}</strong>
        </div>
        <div class="print-row" style="border-bottom:none;"><span style="color:#555;">Tuition Balance:</span><strong>₦${r.balance.toLocaleString()}</strong></div>

        <div style="text-align:center; font-size:10px; margin-top:24px; color:#555; border-top:1px dashed #000; padding-top:12px;">
          Thank you for your payment. <br/>Keep this receipt for academic clearances.
        </div>
      </div>

      <div style="display:flex; gap:10px; justify-content: flex-end; margin-top:20px;">
        <button class="btn" onclick="closeModal()">Cancel</button>
        <button class="btn primary" id="confirm-print-receipt-btn">
          <i data-lucide="printer" style="width:14px; height:14px;"></i> Print Receipt
        </button>
      </div>
    </div>
  `);

  // Bind printer
  document.getElementById('confirm-print-receipt-btn').addEventListener('click', () => {
    const receipt = document.getElementById('printable-receipt-container');
    receipt.classList.add('printable-area');
    window.print();
    receipt.classList.remove('printable-area');
  });
}

// Bind custom triggers from store navigation
window.addEventListener('action:openRecordPayment', (e) => {
  const preSelectedId = e.detail || '';
  openPaymentModal(preSelectedId);
});
