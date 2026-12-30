// Logify Hub: Virtual Numbers page (preview, no orders or wallet charges yet)
(function () {
  const icon = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="2" width="12" height="20" rx="2"/><line x1="11" y1="18" x2="13" y2="18"/></svg>';
  const options = list => list.map(x => `<option style="background:#1a1a1d">${x}</option>`).join('');

  const page = document.createElement('div');
  page.id = 'numbers';
  page.className = 'page';
  page.innerHTML = `
    <div class="co-wrap" style="max-width:520px;padding-bottom:5rem">
      <h1 class="co-title" style="margin-bottom:.4rem">Virtual Numbers</h1>
      <p class="sec-sub">Temporary numbers for receiving one SMS code.</p>
      <div class="panel">
        <div class="fg"><label for="vnCountry">Country</label>
          <select id="vnCountry">${options(['United States', 'United Kingdom', 'Canada', 'Nigeria'])}</select></div>
        <div class="fg"><label for="vnService">Service</label>
          <select id="vnService">${options(['WhatsApp', 'Telegram', 'Google', 'Other'])}</select></div>
        <button class="btn btn-primary btn-full" disabled style="opacity:.5;cursor:not-allowed">Opening soon</button>
        <p style="color:var(--mut2);font-size:.75rem;margin-top:.7rem">Use only for lawful verification and privacy. Fraud or account abuse leads to a ban.</p>
      </div>
      <button class="btn btn-ghost btn-full" style="margin-top:1rem" onclick="go('dashboard')">Back to dashboard</button>
    </div>`;
  document.body.appendChild(page);

  window.openNumbers = function () {
    if (!CU || CU === 'admin') { go('login'); toast('Please login first.'); return; }
    go('numbers');
  };

  // Desktop sidebar link
  const sidebarDivider = document.querySelector('#dashboard .dash-sb .sb-div');
  if (sidebarDivider) sidebarDivider.insertAdjacentHTML('beforebegin',
    `<div class="sb-i" onclick="openNumbers()"><span class="ic">${icon}</span> Virtual Numbers</div>`);

  // Dashboard quick action (this is the one phone users see)
  const quick = document.querySelector('#dhome .dgrid .panel:last-child > div:last-child');
  if (quick) quick.insertAdjacentHTML('beforeend',
    '<button class="btn btn-ghost btn-full" onclick="openNumbers()" style="border-radius:8px">Virtual Numbers</button>');
})();
