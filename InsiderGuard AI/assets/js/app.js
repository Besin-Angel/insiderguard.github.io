// Default restricted extensions and domain keywords
const blockedExtensions = ['.pdf', '.exe', '.apk', '.bat', '.msi', '.zip', '.rar', '.dmg'];
const blockedKeywords = ['torrent', 'gambling', 'malware', 'phishing', 'unauthorized'];

// Initial Audit Logs
const auditLogs = [
  { time: '08:05 AM', target: 'remote_access_setup.exe', reason: 'Restricted App (.EXE)', status: 'BLOCKED' },
  { time: '08:02 AM', target: 'confidential_report.pdf', reason: 'Restricted Document (.PDF)', status: 'BLOCKED' },
  { time: '07:54 AM', target: 'https://unauthorized-torrent.net', reason: 'Blacklisted keyword "torrent"', status: 'BLOCKED' },
  { time: '07:45 AM', target: 'https://portal.university.edu/syllabus', reason: 'Verified safe resource', status: 'ALLOWED' }
];

// Switch between Home, Login, Sign Up, and Dashboard views
function showView(viewId) {
  document.querySelectorAll('.page-view').forEach(section => {
    section.classList.remove('active');
  });
  document.getElementById(viewId).classList.add('active');

  // Update active nav link
  document.querySelectorAll('.navbar-nav .nav-link').forEach(link => link.classList.remove('active'));
  if (viewId === 'homeView') document.getElementById('nav-home').classList.add('active');
  if (viewId === 'dashboardView') document.getElementById('nav-dashboard').classList.add('active');

  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Navigate to a Home section from any view
function navigateToSection(sectionId) {
  showView('homeView');
  setTimeout(() => {
    const el = document.getElementById(sectionId);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  }, 50);
}

// Quick fill sample and trigger scan
function fillAndScan(sampleText) {
  document.getElementById('scanInput').value = sampleText;
  runScan();
}

// AI Threat Scanner logic
function runScan() {
  const rawValue = document.getElementById('scanInput').value.trim();
  const input = rawValue.toLowerCase();
  const alertBox = document.getElementById('scanAlert');

  if (!input) {
    alertBox.className = 'alert alert-warning mt-3 mb-0';
    alertBox.innerHTML = '<i class="bi bi-exclamation-triangle-fill"></i><div>Please enter a link, PDF name, or app file to scan.</div>';
    animateScanResult(alertBox);
    return;
  }

  let blocked = false;
  let reason = 'Verified safe resource';

  // Check file extensions
  for (const ext of blockedExtensions) {
    if (input.endsWith(ext) || input.includes(ext + '?') || input.includes(ext + '/')) {
      blocked = true;
      reason = `Restricted file extension (${ext.toUpperCase()})`;
      break;
    }
  }

  // Check domain keywords
  if (!blocked) {
    for (const word of blockedKeywords) {
      if (input.includes(word)) {
        blocked = true;
        reason = `Blacklisted keyword "${word}"`;
        break;
      }
    }
  }

  const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  if (blocked) {
    alertBox.className = 'alert alert-danger mt-3 mb-0';
    alertBox.innerHTML = `<i class="bi bi-x-octagon-fill"></i><div><strong>BLOCKED BY INSIDERGUARD AI:</strong> ${escapeHtml(reason)}.</div>`;
    auditLogs.unshift({ time: now, target: rawValue, reason: reason, status: 'BLOCKED' });
  } else {
    alertBox.className = 'alert alert-success mt-3 mb-0';
    alertBox.innerHTML = `<i class="bi bi-check-circle-fill"></i><div><strong>ALLOWED:</strong> No restricted links, PDFs, or executable apps detected.</div>`;
    auditLogs.unshift({ time: now, target: rawValue, reason: reason, status: 'ALLOWED' });
  }

  animateScanResult(alertBox);
  updateDashboardUI();
}

// Login / Sign Up Handler
function handleAuth(event, type) {
  event.preventDefault();
  let displayName = 'Security Admin';

  if (type === 'signup') {
    displayName = document.getElementById('signupName').value.trim() || 'New User';
  } else {
    const email = document.getElementById('loginEmail').value.trim();
    displayName = email.split('@')[0];
  }

  document.getElementById('currentUserDisplay').textContent = displayName;
  document.getElementById('authButtonsLogin').classList.add('d-none');
  document.getElementById('authButtonsSignup').classList.add('d-none');
  document.getElementById('authUserBadge').classList.remove('d-none');

  showView('dashboardView');
}

// Logout Handler
function logoutUser() {
  document.getElementById('authButtonsLogin').classList.remove('d-none');
  document.getElementById('authButtonsSignup').classList.remove('d-none');
  document.getElementById('authUserBadge').classList.add('d-none');
  showView('loginView');
}

// Add Custom Restriction Rule in Dashboard
function addCustomRule() {
  const inputEl = document.getElementById('newRuleInput');
  const val = inputEl.value.trim().toLowerCase();
  if (!val) return;

  if (val.startsWith('.')) {
    if (!blockedExtensions.includes(val)) blockedExtensions.push(val);
  } else {
    if (!blockedKeywords.includes(val)) blockedKeywords.push(val);
  }

  inputEl.value = '';
  updateDashboardUI();
}

// Render Audit Log Table
function renderLogs() {
  const filter = document.getElementById('logFilter').value;
  const tbody = document.getElementById('auditLogBody');
  tbody.innerHTML = '';

  const filtered = auditLogs.filter(item => filter === 'ALL' || item.status === filter);

  filtered.forEach(item => {
    const badge = item.status === 'BLOCKED'
      ? '<span class="badge bg-danger">Blocked</span>'
      : '<span class="badge bg-success">Allowed</span>';

    tbody.innerHTML += `
      <tr>
        <td class="text-muted small">${item.time}</td>
        <td><code>${escapeHtml(item.target)}</code></td>
        <td>${escapeHtml(item.reason)}</td>
        <td>${badge}</td>
      </tr>
    `;
  });
}

// Update Dashboard Stats & Rules Badges
function updateDashboardUI() {
  const blockedCount = auditLogs.filter(l => l.status === 'BLOCKED').length;
  const allowedCount = auditLogs.filter(l => l.status === 'ALLOWED').length;
  const totalRules = blockedExtensions.length + blockedKeywords.length;

  document.getElementById('statBlockedCount').textContent = blockedCount;
  document.getElementById('statAllowedCount').textContent = allowedCount;
  document.getElementById('statRulesCount').textContent = totalRules;

  const rulesContainer = document.getElementById('activeRulesList');
  rulesContainer.innerHTML = '';
  [...blockedExtensions, ...blockedKeywords].forEach(rule => {
    rulesContainer.innerHTML += `<span class="badge bg-secondary-subtle text-dark border${rule.startsWith('.') ? ' rule-ext' : ''}">${escapeHtml(rule)}</span>`;
  });

  renderLogs();
}

// Contact Form Submission
function handleContactSubmit(event) {
  event.preventDefault();
  document.getElementById('contactFeedback').classList.remove('d-none');
  event.target.reset();
}

// Initialize Dashboard on Page Load
document.addEventListener('DOMContentLoaded', () => {
  updateDashboardUI();
});


// ---------- UI enhancements (glass redesign) ----------
function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

// Restart the BLOCKED / ALLOWED result transition on every scan
function animateScanResult(el) {
  el.classList.remove('result-in');
  void el.offsetWidth;
  el.classList.add('result-in');
}

document.documentElement.classList.add('js');
document.addEventListener('DOMContentLoaded', () => {
  // Bump dashboard stats when their value changes
  ['statBlockedCount', 'statAllowedCount', 'statRulesCount'].forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
    let prev = el.textContent;
    new MutationObserver(() => {
      if (el.textContent === prev) return;
      prev = el.textContent;
      el.classList.remove('is-updating');
      void el.offsetWidth;
      el.classList.add('is-updating');
    }).observe(el, { childList: true, characterData: true, subtree: true });
  });

  // Fill progress bars when they scroll into view
  const bars = document.querySelectorAll('.progress');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('is-visible'); io.unobserve(e.target); }
    }), { threshold: 0.4 });
    bars.forEach(b => io.observe(b));
  } else {
    bars.forEach(b => b.classList.add('is-visible'));
  }

  // Stronger navbar glass after scrolling
  const nav = document.querySelector('.glass-nav');
  const onScroll = () => nav && nav.classList.toggle('is-scrolled', window.scrollY > 8);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Close the mobile menu after choosing a link
  const menu = document.getElementById('mainNav');
  document.querySelectorAll('#mainNav .nav-link, #mainNav .btn').forEach(link => {
    link.addEventListener('click', () => {
      if (menu.classList.contains('show') && window.bootstrap) bootstrap.Collapse.getOrCreateInstance(menu).hide();
    });
  });
});
