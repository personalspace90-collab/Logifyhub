// Logify Hub: Virtual Numbers page
(function () {
  // Shares the login saved by supa.js
  const client = supabase.createClient('https://kmraqlleekmuqtkqaxet.supabase.co', 'sb_publishable_P-jFTCxkHya3UGF2LpR_-A_3wi1yusW',
    { auth: { autoRefreshToken: false } });
  const icon = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="2" width="12" height="20" rx="2"/><line x1="11" y1="18" x2="13" y2="18"/></svg>';
  const countries = { usa: 'United States', england: 'United Kingdom', canada: 'Canada', nigeria: 'Nigeria' };
  const services = { whatsapp: 'WhatsApp', telegram: 'Telegram', google: 'Google', other: 'Other' };
  const options = map => Object.entries(map).map(([v, t]) => `<option value="${v}" style="background:#1a1a1d">${t}</option>`).join('');
  // 'usa' shows United States and Canada; 'global' shows everything else
  let region = 'usa';
  const inRegion = k => (k === 'usa' || k === 'canada') === (region === 'usa');
  // United States is listed first, then Canada
  const countryOptions = () => options(Object.fromEntries(Object.entries(countries).filter(([k]) => inRegion(k))
    .sort((x, y) => (y[0] === 'usa') - (x[0] === 'usa') || x[1].localeCompare(y[1]))));
  const picked = () => {
    return { country: $('vnCountry').value, service: $('vnService').value };
  };
  const serviceName = k => services[k] || k.charAt(0).toUpperCase() + k.slice(1);
  const safe = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

  const page = document.createElement('div');
  page.id = 'numbers';
  page.className = 'page';
  page.innerHTML = `
    <div class="co-wrap" style="max-width:520px;padding-bottom:5rem">
      <h1 class="co-title" id="vnTitle" style="margin-bottom:.4rem">Virtual Numbers</h1>
      <p class="sec-sub">Temporary numbers for receiving one SMS code.</p>
      <div style="display:flex;gap:.5rem;margin-bottom:.8rem"><button class="btn btn-ghost" id="vnUsa">USA &amp; Canada</button><button class="btn btn-ghost" id="vnGlobal">Global</button></div>
      <div class="panel">
        <div class="fg"><label for="vnCountry">Country</label><select id="vnCountry">${countryOptions()}</select></div>
        <div class="fg"><label>Choose the app</label><input id="vnSearch" placeholder="Search apps"></div>
        <div id="vnApps" style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.5rem;margin-bottom:.8rem"></div>
        <select id="vnService" style="display:none">${options(services)}</select>
        <div id="vnLines" style="margin-bottom:.8rem"></div>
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

  let lines = [], chosen = '';
  function drawLines() {
    let n = 0;
    $('vnLines').innerHTML = lines.map(l => {
      const name = l.id === 'any' ? 'Any provider' : 'Line ' + (++n);
      return `<button type="button" data-line="${safe(l.id)}" style="display:flex;justify-content:space-between;align-items:center;width:100%;text-align:left;padding:.75rem;margin-bottom:.4rem;border-radius:14px;cursor:pointer;background:var(--card);color:var(--txt);border:2px solid ${l.id === chosen ? 'var(--primary)' : 'var(--bord)'}">
        <span><b>${l.id === chosen ? '● ' : '○ '}${name}</b><small style="display:block;color:var(--mut)">${l.rate ? 'Delivery rate ' + Math.round(l.rate) + '%' : 'Delivery rate not shown'}</small></span><b>${fmt(l.price)}</b></button>`;
    }).join('');
    const line = lines.find(l => l.id === chosen);
    price = line ? line.price : 0;
    buy.disabled = busy || !line;
    buy.textContent = line ? 'Buy number for ' + fmt(price) : 'No numbers available right now';
  }
  async function showPrice() {
    const n = ++asked;
    lines = []; price = 0; $('vnLines').innerHTML = ''; buy.disabled = true; buy.textContent = 'Loading lines...';
    try {
      const data = await api({ action: 'operators', ...picked() });
      if (n !== asked) return;
      lines = data.operators;
      chosen = lines[0]?.id || '';
      drawLines();
    } catch (e) {
      if (n === asked) buy.textContent = e.message;
    }
  }
  $('vnLines').onclick = e => {
    const line = e.target.closest('[data-line]');
    if (line && !busy) { chosen = line.dataset.line; drawLines(); }
  };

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
    const { country, service } = picked(), operator = chosen;
    conf('Buy this number?', `${serviceName(service)}, ${countries[country]} for about ${fmt(price)} from your wallet.`, async () => {
      if (busy) return;
      busy = true; buy.disabled = true; buy.textContent = 'Getting your number...';
      try {
        const { order } = await api({ action: 'buy', country, service, operator });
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
    drawApps();
    loadPrices();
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
    if ([...select.options].some(o => o.value === current)) select.value = current;
    draw();
  });

  // App tiles with live "from" prices
  let amounts = {};
  const popular = ['whatsapp', 'telegram', 'tiktok', 'instagram', 'facebook', 'google', 'twitter', 'discord', 'snapchat'];
  const colours = ['#16a34a', '#0284c7', '#111827', '#c026d3', '#2563eb', '#7c3aed', '#ea580c'];
  function drawApps() {
    const q = $('vnSearch').value.trim().toLowerCase();
    const rank = k => (popular.indexOf(k) + 1) || 99;
    const keys = [...$('vnService').options].map(o => o.value)
      .filter(k => serviceName(k).toLowerCase().includes(q))
      .sort((a, b) => rank(a) - rank(b) || a.localeCompare(b));
    $('vnApps').innerHTML = keys.slice(0, 12).map(k => `<button type="button" data-app="${safe(k)}" style="padding:.7rem .2rem;border-radius:16px;cursor:pointer;background:var(--card);color:var(--txt);border:2px solid ${k === $('vnService').value ? 'var(--primary)' : 'var(--bord)'};overflow:hidden">
      <span style="display:inline-flex;width:38px;height:38px;border-radius:50%;align-items:center;justify-content:center;color:#fff;font-weight:700;background:${colours[k.charCodeAt(0) % colours.length]}">${safe(serviceName(k)[0])}</span>
      <b style="display:block;font-size:.76rem;margin-top:.3rem">${safe(serviceName(k))}</b>
      <small style="color:var(--mut)">${amounts[k] ? 'from ' + fmt(amounts[k]) : ''}</small></button>`).join('') || '<p>No app found.</p>';
  }
  async function loadPrices() {
    const country = picked().country;
    amounts = {};
    const { data } = await client.functions.invoke('countries', { body: { country, prices: true } });
    if (country !== picked().country || !data || data.error) return;
    amounts = data;
    drawApps();
  }
  $('vnSearch').oninput = drawApps;
  $('vnApps').onclick = e => {
    const tile = e.target.closest('[data-app]');
    if (!tile) return;
    $('vnService').value = tile.dataset.app;
    drawApps();
    showPrice();
  };
  $('vnUsa').onclick = () => openNumbers('usa');
  $('vnGlobal').onclick = () => openNumbers('global');

  window.openNumbers = function (which) {
    if (!CU || CU === 'admin') { go('login'); toast('Please login first.'); return; }
    region = which === 'global' ? 'global' : 'usa';
    $('vnTitle').textContent = region === 'usa' ? 'USA & Canada Numbers' : 'Global Numbers';
    $('vnCountry').innerHTML = countryOptions();
    for (const [id, on] of [['vnUsa', region === 'usa'], ['vnGlobal', region === 'global']]) {
      $(id).style.cssText = on ? 'background:#0b1533;color:#fff' : '';
    }
    $('vnSearch').value = ''; amounts = {};
    orders = []; draw(); go('numbers'); loadServices(); refresh();
  };

  // Desktop sidebar link
  const sidebarDivider = document.querySelector('#dashboard .dash-sb .sb-div');
  if (sidebarDivider) sidebarDivider.insertAdjacentHTML('beforebegin',
    `<div class="sb-i" onclick="openNumbers('usa')"><span class="ic">${icon}</span> USA Numbers</div><div class="sb-i" onclick="openNumbers('global')"><span class="ic">${icon}</span> Global Numbers</div>`);

  // Dashboard quick action (this is the one phone users see)
  const quick = document.querySelector('#dhome .dgrid .panel:last-child > div:last-child');
  if (quick) quick.insertAdjacentHTML('beforeend',
    '<button class="btn btn-ghost btn-full" onclick="openNumbers(\'usa\')" style="border-radius:8px">USA Numbers</button><button class="btn btn-ghost btn-full" onclick="openNumbers(\'global\')" style="border-radius:8px">Global Numbers</button>');

  // Tidy the phone menu built by theme.js, after it has loaded
  window.addEventListener('load', () => {
    const drawer = document.getElementById('thDrawer');
    if (!drawer) return;
    const find = text => [...drawer.querySelectorAll('button')].filter(b => b.textContent.trim().toLowerCase() === text.toLowerCase());
    const make = (text, action, after) => {
      const b = document.createElement('button');
      b.textContent = text;
      b.onclick = e => { e.stopPropagation(); document.body.classList.remove('th-open'); action(); };
      after.after(b);
      return b;
    };
    const old = find('Virtual numbers')[0] || find('Store')[0];
    if (!old) return;
    const usa = make('USA Numbers', () => openNumbers('usa'), old);
    let last = make('Global Numbers', () => openNumbers('global'), usa);
    find('Virtual numbers').forEach(b => b.remove());
    for (const [text, fn] of [['Gift Shop', 'openGifts'], ['Text to Speech', 'openTts'], ['Voice Cloning', 'openVoices']]) {
      find(text).forEach(b => b.remove());
      if (window[fn]) last = make(text, () => window[fn](), last);
    }
  });
})();
