const welcomeLine = document.getElementById('welcome-line');
const tipLine = document.getElementById('tip-line');
const accountRows = document.getElementById('account-rows');
const logoutBtn = document.getElementById('logout-btn');

function formatDate(iso) {
  try {
    return new Date(iso + 'Z').toLocaleString();
  } catch {
    return iso;
  }
}

async function loadDashboard() {
  try {
    const [meRes, dataRes] = await Promise.all([
      fetch('/api/auth/me'),
      fetch('/api/dashboard-data')
    ]);

    if (meRes.status === 401 || dataRes.status === 401) {
      window.location.href = '/';
      return;
    }

    const me = await meRes.json();
    const data = await dataRes.json();

    welcomeLine.textContent = data.message;
    tipLine.textContent = data.tip;
    tipLine.className = '';

    accountRows.innerHTML = `
      <div class="kv-row"><span class="k">Name</span><span class="v">${me.user.name}</span></div>
      <div class="kv-row"><span class="k">Email</span><span class="v">${me.user.email}</span></div>
      <div class="kv-row"><span class="k">Member since</span><span class="v">${formatDate(me.user.created_at)}</span></div>
    `;
  } catch (err) {
    tipLine.textContent = 'Could not load your dashboard. Please refresh.';
  }
}

logoutBtn.addEventListener('click', async () => {
  logoutBtn.disabled = true;
  logoutBtn.textContent = 'Logging out…';
  try {
    await fetch('/api/auth/logout', { method: 'POST' });
  } finally {
    window.location.href = '/';
  }
});

loadDashboard();
