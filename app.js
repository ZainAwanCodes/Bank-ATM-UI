// --- STATE & DATA ---
const accounts = [
  { name: 'Aryan Sharma', accNo: '4532 1548 3698 7412', pin: '1234', balance: 25000, history: [] },
  { name: 'Priya Mehta', accNo: '5412 7534 9812 3456', pin: '5678', balance: 15400, history: [] },
  { name: 'Rahul Verma', accNo: '3782 8224 6310 0051', pin: '9012', balance: 8500, history: [] }
];

let currentUser = null;
let currentScreenId = 'screen-welcome';
let sessionInterval = null;
let sessionTimeLeft = 300; // 5 mins
let currentInputTarget = null; // 'withdraw' or 'deposit'
let tempAmount = '0';
let currentTransactionDetails = null; // To hold details for the receipt

// --- DOM ELEMENTS ---
const screens = document.querySelectorAll('.screen-panel');
const welcomeDatetime = document.getElementById('welcomeDatetime');

// Login Elements
const inpName = document.getElementById('inp-name');
const inpAccno = document.getElementById('inp-accno');
const inpPin = document.getElementById('inp-pin');
const errName = document.getElementById('err-name');
const errAccno = document.getElementById('err-accno');
const errPin = document.getElementById('err-pin');
const btnLogin = document.getElementById('btn-login');
const togglePin = document.getElementById('togglePin');
const demoChips = document.querySelectorAll('.demo-chip');

// Menu Elements
const userAvatar = document.getElementById('userAvatar');
const displayName = document.getElementById('displayName');
const sessionTimer = document.getElementById('sessionTimer');
const lastLogin = document.getElementById('lastLogin');

// Menu Buttons
const btnFastcash = document.getElementById('btn-fastcash');
const btnWithdraw = document.getElementById('btn-withdraw');
const btnDeposit = document.getElementById('btn-deposit');
const btnBalance = document.getElementById('btn-balance');
const btnExit = document.getElementById('btn-exit');

// Fast Cash Elements
const fcBalance = document.getElementById('fcBalance');
const btnFastcashBack = document.getElementById('btn-fastcash-back');
const fastcashBtns = document.querySelectorAll('.fastcash-btn');

// Withdraw / Deposit Elements
const withdrawDisplay = document.getElementById('withdrawDisplay');
const withdrawBalance = document.getElementById('withdrawBalance');
const depositDisplay = document.getElementById('depositDisplay');
const btnWithdrawBack = document.getElementById('btn-withdraw-back');
const btnDepositBack = document.getElementById('btn-deposit-back');
const btnWithdrawConfirm = document.getElementById('btn-withdraw-confirm');
const btnDepositConfirm = document.getElementById('btn-deposit-confirm');
const numpadBtns = document.querySelectorAll('.numpad-btn');

// Balance Elements
const balanceDisplay = document.getElementById('balanceDisplay');
const balAccDisplay = document.getElementById('balAccDisplay');
const balNameDisplay = document.getElementById('balNameDisplay');
const txList = document.getElementById('txList');
const btnBalanceBack = document.getElementById('btn-balance-back');
const btnBalanceReceipt = document.getElementById('btn-balance-receipt');

// Processing & Success
const procTitle = document.getElementById('procTitle');
const procSub = document.getElementById('procSub');
const procIcon = document.getElementById('procIcon');
const progressFill = document.getElementById('progressFill');

const successTitle = document.getElementById('successTitle');
const successMsg = document.getElementById('successMsg');
const successDetail = document.getElementById('successDetail');
const btnPrintReceipt = document.getElementById('btn-print-receipt');
const btnAnother = document.getElementById('btn-another');

// Thank You
const tyName = document.getElementById('tyName');
const tyCountdown = document.getElementById('tyCountdown');

// Overlays & Slots
const receiptOverlay = document.getElementById('receiptOverlay');
const receiptBody = document.getElementById('receiptBody');
const receiptBarcodeNum = document.getElementById('receiptBarcodeNum');
const btnCloseReceipt = document.getElementById('btn-close-receipt');
const btnDownloadReceipt = document.getElementById('btn-download-receipt');
const toast = document.getElementById('toast');
const toastIcon = document.getElementById('toastIcon');
const toastMsg = document.getElementById('toastMsg');
const cashDispenseOverlay = document.getElementById('cashDispenseOverlay');
const cashSlot = document.querySelector('.cash-slot');
const receiptSlot = document.querySelector('.receipt-slot');


// --- UTILITIES ---

function formatCurrency(amount) {
  return amount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function maskAccount(accNo) {
  return '**** **** **** ' + accNo.slice(-4);
}

function updateDateTime() {
  const now = new Date();
  welcomeDatetime.textContent = now.toLocaleString('en-US', { 
    weekday: 'short', month: 'short', day: 'numeric', 
    hour: '2-digit', minute: '2-digit', second: '2-digit' 
  });
}
setInterval(updateDateTime, 1000);
updateDateTime();

function showToast(msg, type = 'success') {
  toastMsg.textContent = msg;
  toast.className = 'toast show ' + type;
  toastIcon.textContent = type === 'success' ? '✓' : '✕';
  setTimeout(() => { toast.classList.remove('show'); }, 3000);
}

// --- NAVIGATION ---

function switchScreen(screenId) {
  screens.forEach(s => s.classList.remove('active'));
  document.getElementById(screenId).classList.add('active');
  currentScreenId = screenId;

  // Screen specific resets
  if (screenId === 'screen-withdraw') {
    currentInputTarget = 'withdraw';
    tempAmount = '0';
    withdrawDisplay.textContent = tempAmount;
    withdrawBalance.textContent = '₹' + formatCurrency(currentUser.balance);
  } else if (screenId === 'screen-deposit') {
    currentInputTarget = 'deposit';
    tempAmount = '0';
    depositDisplay.textContent = tempAmount;
  }
}

// --- LOGIN LOGIC ---

// Welcome screen click to enter login
document.querySelector('.insert-card-anim').addEventListener('click', () => {
  switchScreen('screen-login');
});

// Demo accounts fill
demoChips.forEach(chip => {
  chip.addEventListener('click', (e) => {
    inpName.value = e.target.dataset.name;
    inpAccno.value = e.target.dataset.acc;
    inpPin.value = e.target.dataset.pin;
    clearLoginErrors();
  });
});

togglePin.addEventListener('click', () => {
  if (inpPin.type === 'password') {
    inpPin.type = 'text';
    togglePin.textContent = '🙈';
  } else {
    inpPin.type = 'password';
    togglePin.textContent = '👁';
  }
});

function clearLoginErrors() {
  errName.textContent = '';
  errAccno.textContent = '';
  errPin.textContent = '';
  document.querySelectorAll('.input-wrapper').forEach(w => w.style.borderColor = '');
}

btnLogin.addEventListener('click', () => {
  clearLoginErrors();
  const name = inpName.value.trim();
  const acc = inpAccno.value.trim();
  const pin = inpPin.value.trim();

  let hasErr = false;
  if (!name) { errName.textContent = 'Name is required'; hasErr = true; }
  if (!acc || acc.length < 16) { errAccno.textContent = 'Invalid account number'; hasErr = true; }
  if (!pin || pin.length < 4) { errPin.textContent = 'Invalid PIN'; hasErr = true; }

  if (hasErr) return;

  // Validate
  const user = accounts.find(a => a.accNo === acc && a.pin === pin && a.name.toLowerCase() === name.toLowerCase());
  
  if (user) {
    currentUser = user;
    initSession();
    showToast('Login Successful');
    switchScreen('screen-menu');
    // Clear inputs
    inpName.value = ''; inpAccno.value = ''; inpPin.value = '';
  } else {
    errPin.textContent = 'Invalid credentials. Please try again.';
    showToast('Login Failed', 'error');
  }
});


// --- SESSION ---
function initSession() {
  displayName.textContent = currentUser.name;
  userAvatar.textContent = currentUser.name.charAt(0).toUpperCase();
  lastLogin.textContent = new Date().toLocaleDateString();
  
  sessionTimeLeft = 300;
  updateTimerDisplay();
  clearInterval(sessionInterval);
  sessionInterval = setInterval(() => {
    sessionTimeLeft--;
    updateTimerDisplay();
    if (sessionTimeLeft <= 0) {
      logout('Session Expired');
    }
  }, 1000);
}

function updateTimerDisplay() {
  const m = Math.floor(sessionTimeLeft / 60).toString().padStart(2, '0');
  const s = (sessionTimeLeft % 60).toString().padStart(2, '0');
  sessionTimer.textContent = `${m}:${s}`;
  if (sessionTimeLeft < 60) sessionTimer.style.color = 'var(--danger)';
  else sessionTimer.style.color = '';
}

function logout(reason = '') {
  clearInterval(sessionInterval);
  currentUser = null;
  if (reason) showToast(reason, 'error');
  
  switchScreen('screen-thankyou');
  tyName.textContent = displayName.textContent;
  
  let cd = 5;
  tyCountdown.textContent = cd;
  const iv = setInterval(() => {
    cd--;
    tyCountdown.textContent = cd;
    if (cd <= 0) {
      clearInterval(iv);
      switchScreen('screen-welcome');
    }
  }, 1000);
}


// --- MENU ACTIONS ---
btnExit.addEventListener('click', () => logout('Logged out successfully'));

btnFastcash.addEventListener('click', () => {
  fcBalance.textContent = '₹' + formatCurrency(currentUser.balance);
  switchScreen('screen-fastcash');
});
btnFastcashBack.addEventListener('click', () => switchScreen('screen-menu'));

btnWithdraw.addEventListener('click', () => switchScreen('screen-withdraw'));
btnWithdrawBack.addEventListener('click', () => switchScreen('screen-menu'));

btnDeposit.addEventListener('click', () => switchScreen('screen-deposit'));
btnDepositBack.addEventListener('click', () => switchScreen('screen-menu'));

btnBalance.addEventListener('click', () => {
  updateBalanceScreen();
  switchScreen('screen-balance');
});
btnBalanceBack.addEventListener('click', () => switchScreen('screen-menu'));


// --- NUMPAD LOGIC ---
numpadBtns.forEach(btn => {
  btn.addEventListener('click', (e) => {
    const val = e.target.dataset.val;
    if (val === 'C') {
      tempAmount = '0';
    } else if (val === '⌫') {
      tempAmount = tempAmount.slice(0, -1);
      if (tempAmount === '') tempAmount = '0';
    } else {
      if (tempAmount === '0') tempAmount = val;
      else if (tempAmount.length < 7) tempAmount += val; // limit to 9,999,999
    }

    if (currentInputTarget === 'withdraw') {
      withdrawDisplay.textContent = Number(tempAmount).toLocaleString('en-IN');
    } else if (currentInputTarget === 'deposit') {
      depositDisplay.textContent = Number(tempAmount).toLocaleString('en-IN');
    }
  });
});

// --- TRANSACTIONS ---

fastcashBtns.forEach(btn => {
  btn.addEventListener('click', (e) => {
    const amt = parseInt(e.currentTarget.dataset.amount);
    processTransaction('withdraw', amt, 'Fast Cash');
  });
});

btnWithdrawConfirm.addEventListener('click', () => {
  const amt = parseInt(tempAmount);
  if (amt <= 0) { showToast('Enter a valid amount', 'error'); return; }
  if (amt % 100 !== 0) { showToast('Amount must be multiple of 100', 'error'); return; }
  processTransaction('withdraw', amt, 'Cash Withdrawal');
});

btnDepositConfirm.addEventListener('click', () => {
  const amt = parseInt(tempAmount);
  if (amt <= 0) { showToast('Enter a valid amount', 'error'); return; }
  processTransaction('deposit', amt, 'Cash Deposit');
});

function processTransaction(type, amount, title) {
  if (type === 'withdraw' && amount > currentUser.balance) {
    showToast('Insufficient Funds', 'error');
    return;
  }

  // Show processing
  switchScreen('screen-processing');
  procTitle.textContent = 'Processing...';
  procSub.textContent = 'Please wait while we secure your transaction.';
  procIcon.textContent = type === 'deposit' ? '💵' : '💳';
  progressFill.style.width = '0%';
  
  setTimeout(() => { progressFill.style.width = '30%'; }, 500);
  setTimeout(() => { progressFill.style.width = '70%'; }, 1500);
  setTimeout(() => { 
    progressFill.style.width = '100%'; 
    completeTransaction(type, amount, title);
  }, 2500);
}

function completeTransaction(type, amount, title) {
  const date = new Date();
  
  if (type === 'withdraw') {
    currentUser.balance -= amount;
    currentUser.history.unshift({ type: 'Debit', title, amount, date });
  } else {
    currentUser.balance += amount;
    currentUser.history.unshift({ type: 'Credit', title, amount, date });
  }

  // Keep history max 10
  if (currentUser.history.length > 10) currentUser.history.pop();

  currentTransactionDetails = {
    type, amount, title, date, bal: currentUser.balance, id: 'TXN' + Math.floor(Math.random()*1000000000)
  };

  // UI Updates for Success Screen
  successTitle.textContent = type === 'withdraw' ? 'Withdrawal Successful!' : 'Deposit Successful!';
  successMsg.textContent = `Amount: ₹${formatCurrency(amount)}`;
  
  successDetail.innerHTML = `
    <div class="sd-row"><span class="sd-label">Txn ID:</span><span class="sd-val">${currentTransactionDetails.id}</span></div>
    <div class="sd-row"><span class="sd-label">Date/Time:</span><span class="sd-val">${date.toLocaleString()}</span></div>
    <div class="sd-row"><span class="sd-label">Available Balance:</span><span class="sd-val highlight">₹${formatCurrency(currentUser.balance)}</span></div>
  `;

  switchScreen('screen-success');
  showToast('Transaction Completed');

  // Trigger hardware animations
  if (type === 'withdraw') {
    setTimeout(triggerCashDispense, 500);
  } else {
    // Flash slot for deposit
    cashSlot.classList.add('active');
    setTimeout(() => cashSlot.classList.remove('active'), 2000);
  }
}

btnAnother.addEventListener('click', () => switchScreen('screen-menu'));


// --- BALANCE & HISTORY ---
function updateBalanceScreen() {
  balanceDisplay.textContent = formatCurrency(currentUser.balance);
  balAccDisplay.textContent = maskAccount(currentUser.accNo);
  balNameDisplay.textContent = currentUser.name;

  txList.innerHTML = '';
  if (currentUser.history.length === 0) {
    txList.innerHTML = '<p class="tx-empty">No transactions yet.</p>';
  } else {
    currentUser.history.forEach(tx => {
      const isDebit = tx.type === 'Debit';
      const div = document.createElement('div');
      div.className = 'tx-item';
      div.innerHTML = `
        <div class="tx-info">
          <span class="tx-type">${tx.title}</span>
          <span class="tx-date">${tx.date.toLocaleString()}</span>
        </div>
        <span class="tx-amount ${isDebit ? 'debit' : 'credit'}">
          ${isDebit ? '-' : '+'}₹${formatCurrency(tx.amount)}
        </span>
      `;
      txList.appendChild(div);
    });
  }
}

// --- RECEIPT & HARDWARE ANIMATIONS ---

btnBalanceReceipt.addEventListener('click', () => {
  generateReceipt('balance');
});

btnPrintReceipt.addEventListener('click', () => {
  generateReceipt('transaction');
});

function generateReceipt(type) {
  // Flash receipt slot
  receiptSlot.classList.add('active');
  setTimeout(() => receiptSlot.classList.remove('active'), 2000);

  const d = new Date();
  receiptBarcodeNum.textContent = Math.floor(Math.random() * 1000000000000);

  let html = `
    <div class="rec-row"><span class="rec-label">Date:</span><span>${d.toLocaleDateString()}</span></div>
    <div class="rec-row"><span class="rec-label">Time:</span><span>${d.toLocaleTimeString()}</span></div>
    <div class="rec-row"><span class="rec-label">Card:</span><span>${maskAccount(currentUser.accNo)}</span></div>
    <div class="rec-row"><span class="rec-label">Name:</span><span>${currentUser.name}</span></div>
    <div class="receipt-divider-dotted"></div>
  `;

  if (type === 'balance') {
    html += `
      <div class="rec-row"><span class="rec-label">Txn Type:</span><span>Balance Enquiry</span></div>
      <div class="rec-row total"><span class="rec-label">Available Bal:</span><span>₹${formatCurrency(currentUser.balance)}</span></div>
    `;
  } else if (type === 'transaction' && currentTransactionDetails) {
    const td = currentTransactionDetails;
    html += `
      <div class="rec-row"><span class="rec-label">Txn ID:</span><span>${td.id}</span></div>
      <div class="rec-row"><span class="rec-label">Txn Type:</span><span>${td.title}</span></div>
      <div class="rec-row"><span class="rec-label">Amount:</span><span>₹${formatCurrency(td.amount)}</span></div>
      <div class="rec-row total"><span class="rec-label">Available Bal:</span><span>₹${formatCurrency(td.bal)}</span></div>
    `;
  }

  receiptBody.innerHTML = html;
  receiptOverlay.classList.add('show');
}

btnCloseReceipt.addEventListener('click', () => {
  receiptOverlay.classList.remove('show');
});

btnDownloadReceipt.addEventListener('click', () => {
  showToast('Receipt saved to device');
  setTimeout(() => receiptOverlay.classList.remove('show'), 1000);
});

function triggerCashDispense() {
  cashSlot.classList.add('active');
  cashDispenseOverlay.classList.add('show');
  
  setTimeout(() => {
    cashDispenseOverlay.classList.remove('show');
    cashSlot.classList.remove('active');
  }, 4000);
}
