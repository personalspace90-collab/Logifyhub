// Logify Hub: Virtual Numbers page
(function () {
  // Shares the login saved by supa.js
  const client = supabase.createClient('https://kmraqlleekmuqtkqaxet.supabase.co', 'sb_publishable_P-jFTCxkHya3UGF2LpR_-A_3wi1yusW',
    { auth: { autoRefreshToken: false } });
  const icon = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="2" width="12" height="20" rx="2"/><line x1="11" y1="18" x2="13" y2="18"/></svg>';
  const countries = { usa: 'United States', england: 'United Kingdom', canada: 'Canada', nigeria: 'Nigeria' };
  const services = { whatsapp: 'WhatsApp', telegram: 'Telegram', google: 'Google', other: 'Other' };
  const options = map => Object.entries(map).map(([v, t]) => `<option value="${v}" style="background:#1a1a1d">${t}</option>`).join('');
  // United States appears as two lines
  const countryOptions = () => options(Object.fromEntries(Object.entries(countries)
    .sort((x, y) => (y[0] === 'usa') - (x[0] === 'usa') || x[1].localeCompare(y[1]))
    .flatMap(([k, t]) => k === 'usa' ? [['usa:1', t + ' Line 1'], ['usa:2', t + ' Line 2']] : [[k, t]])));
  const picked = () => {
    const [country, line] = $('vnCountry').value.split(':');
    return { country, line: Number(line || 0), service: $('vnService').value };
  };
  const serviceName = k => services[k] || k.charAt(0).toUpperCase() + k.slice(1);
  const safe = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

  const page = document.createElement('div');
  page.id = 'numbers';
  page.className = 'page';
  page.innerHTML = `
    <div class="co-wrap" style="max-width:520px;padding-bottom:5rem">
      <h1 class="co-title" style="margin-bottom:.4rem">Virtual Numbers</h1>
      <p class="sec-sub">Temporary numbers for receiving one SMS code.</p>
      <div class="panel">
        <div class="fg"><label for="vnCountry">Country</label><select id="vnCountry">${countryOptions()}</select></div>
        <div class="fg"><label for="vnService">Service</label><select id="vnService">${options(services)}</select></div>
        <button class="btn btn-primary btn-full" id="vnBuy" disabled>Checking price...</button>
        <p style="color:var(--mut2);font-size:.75rem;margin-top:.7rem">If no code arrives before the number expires, your money goes back to your wallet. Use only for lawful verification. Fraud or abuse leads to a ban.</p>
      </div>
      <div class="panel" style="margin-top:1rem"><div class="panel-t">Your numbers</div><div id="vnOrders"></div></div>
      <button class="btn btn-ghost btn-full" style="margin-top:1rem" onclick="go('dashboard')">Back to dashboard</button>
    </div>`;
  document.body.appendChild(page);

  const $ = id => document.getElementById(id);
  const buy = $('vnBuy');
  let price = 0, asked = 0, orders = [], timer = null, busy = false;

  async function api(body) {
    const { data, error } = await client.functions.invoke('sms', { body });
    if (!error) return data;
    const detail = await error.context?.json?.().catch(() => null);
    throw new Error(detail?.error || 'Could not connect. Try again.');
  }

  async function showPrice() {
    const n = ++asked;
    price = 0; buy.disabled = true; buy.textContent = 'Checking price...';
    try {
      const data = await api({ action: 'price', ...picked() });
      if (n !== asked) return;
      price = data.price; buy.disabled = busy; buy.textContent = 'Buy number for ' + fmt(price);
    } catch (e) {
      if (n === asked) buy.textContent = e.message;
    }
  }

  function draw() {
    $('vnOrders').innerHTML = orders.map(o => `
      <div style="padding:.7rem 0;border-bottom:1px solid var(--bord)">
        <div style="display:flex;justify-content:space-between;gap:.5rem;font-size:.82rem">
          <span>${safe(serviceName(o.service))}, ${safe(countries[o.country] || o.country)}</span><b>${fmt(o.price)}</b>
        </div>
        ${o.phone ? `<div style="display:flex;justify-content:space-between;align-items:center;margin-top:.35rem">
          <b style="font-size:1.05rem">${safe(o.phone)}</b><button class="btn btn-ghost btn-xs" data-copy="${safe(o.phone)}">Copy</button></div>` : ''}
        ${o.status === 'received' ? `<div style="display:flex;justify-content:space-between;align-items:center;margin-top:.35rem;color:var(--green)">
            <b>Code: ${safe(o.code || o.sms_text)}</b><button class="btn btn-ghost btn-xs" data-copy="${safe(o.code || o.sms_text)}">Copy</button></div>`
        : o.status === 'refunded' ? '<div style="margin-top:.35rem;font-size:.76rem;color:var(--mut2)">Refunded to your wallet</div>'
        : `<div style="display:flex;justify-content:space-between;align-items:center;margin-top:.35rem;font-size:.76rem;color:var(--gold)">
            <span>Waiting for code...</span><button class="btn btn-red btn-xs" data-cancel="${o.id}">Cancel and refund</button></div>`}
      </div>`).join('') || '<p style="color:var(--mut2);font-size:.82rem">Numbers you buy will show here.</p>';
  }

  async function refresh() {
    clearTimeout(timer);
    if (!CU || CU === 'admin' || !page.classList.contains('active')) return;
    try {
      const before = orders.filter(o => o.status === 'pending').length;
      orders = (await api({ action: 'list' })).orders || [];
      draw();
      if (orders.filter(o => o.status === 'pending').length < before) loadWallet();
    } catch (e) { console.error(e); }
    clearTimeout(timer);
    if (orders.some(o => o.status === 'pending')) timer = setTimeout(refresh, 8000);
  }

  buy.onclick = () => {
    const { country, line, service } = picked();
    conf('Buy this number?', `${serviceName(service)}, ${countries[country]}${line ? ' Line ' + line : ''} for about ${fmt(price)} from your wallet.`, async () => {
      if (busy) return;
      busy = true; buy.disabled = true; buy.textContent = 'Getting your number...';
      try {
        const { order } = await api({ action: 'buy', country, line, service });
        toast('Number ready. Charged ' + fmt(order.price));
      } catch (e) { toast(e.message); }
      busy = false;
      loadWallet(); await refresh(); showPrice();
    });
  };

  $('vnOrders').onclick = async e => {
    const { copy, cancel } = e.target.dataset;
    if (copy) { await navigator.clipboard.writeText(copy); toast('Copied'); }
    if (cancel) {
      e.target.disabled = true;
      try { await api({ action: 'cancel', id: Number(cancel) }); }
      catch (err) { toast(err.message); e.target.disabled = false; }
      await refresh(); loadWallet();
    }
  };
  // Show every service 5sim has for the chosen country
  let loaded = 0;
  async function loadServices() {
    const n = ++loaded, select = $('vnService'), current = select.value;
    const { data } = await client.functions.invoke('countries', { body: { country: picked().country } });
    if (n !== loaded) return;
    if (Array.isArray(data) && data.length) {
      select.innerHTML = options(Object.fromEntries(data.map(k => [k, serviceName(k)])));
      select.value = data.includes(current) ? current : data.includes('whatsapp') ? 'whatsapp' : data[0];
    }
    showPrice();
  }
  $('vnCountry').onchange = () => { ++asked; buy.disabled = true; buy.textContent = 'Loading services...'; loadServices(); };
  $('vnService').onchange = showPrice;

  // Load every 5sim country; the four above stay if this fails
  client.functions.invoke('countries').then(({ data, error }) => {
    if (error || !data) return;
    for (const [key, name] of Object.entries(data)) if (!countries[key]) countries[key] = name;
    const select = $('vnCountry'), current = select.value;
    select.innerHTML = countryOptions();
    select.value = current;
    draw();
  });

  window.openNumbers = function () {
    if (!CU || CU === 'admin') { go('login'); toast('Please login first.'); return; }
    orders = []; draw(); go('numbers'); loadServices(); refresh();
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
