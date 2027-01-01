// Logify Hub: Gift Shop (US delivery)
(function () {
  const client = supabase.createClient('https://kmraqlleekmuqtkqaxet.supabase.co', 'sb_publishable_P-jFTCxkHya3UGF2LpR_-A_3wi1yusW', { auth: { autoRefreshToken: false } });
  const safe = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const $ = id => document.getElementById(id);
  const field = (id, label, extra = '') => `<div class="fg"><label for="${id}">${label}</label><input id="${id}" ${extra}></div>`;
  const run = async q => { const { data, error } = await q; if (error) { toast(error.message); throw error; } return data; };
  const admin = () => CU === 'admin';

  const page = document.createElement('div');
  page.id = 'gifts';
  page.className = 'page';
  page.innerHTML = `<div class="co-wrap" style="max-width:520px;padding-bottom:5rem">
    <h1 class="co-title" style="margin-bottom:.4rem">Gift Shop</h1>
    <p class="sec-sub">Real gifts delivered to addresses in the USA. Your account name goes on every gift.</p>
    <div class="panel" id="gfAdd">
      <div class="panel-t">Add a gift</div>
      ${field('gfName', 'Name')}
      <div class="fg"><label for="gfCat">Category</label><select id="gfCat"><option>Flowers</option><option>Rings</option><option>Cakes</option><option>Hampers</option></select></div>
      ${field('gfPrice', 'Price (₦)', 'type="number" min="1"')}
      ${field('gfImg', 'Photo (JPG, PNG or WebP, under 5 MB)', 'type="file" accept="image/jpeg,image/png,image/webp"')}
      <button class="btn btn-primary btn-full" id="gfSave">Add gift</button>
    </div>
    <div class="panel" style="margin-top:1rem"><div class="panel-t">Gifts</div><div id="gfList"></div></div>
    <div class="panel" id="gfForm" style="margin-top:1rem">
      <div class="panel-t">Delivery details</div>
      <div class="fg"><label for="gfGift">Gift</label><select id="gfGift"></select></div>
      ${field('gfTo', 'Recipient full name')}${field('gfAddr', 'Street address')}${field('gfCity', 'City')}
      ${field('gfState', 'State (2 letters, e.g. TX)', 'maxlength="2"')}${field('gfZip', 'ZIP code', 'inputmode="numeric"')}
      ${field('gfMsg', 'Message (optional)', 'maxlength="200"')}
      <button class="btn btn-primary btn-full" id="gfBuy">Order gift</button>
    </div>
    <div class="panel" style="margin-top:1rem"><div class="panel-t">Orders</div><div id="gfOrders"></div></div>
    <button class="btn btn-ghost btn-full" style="margin-top:1rem" id="gfBack">Back</button>
  </div>`;
  document.body.appendChild(page);

  let gifts = [];
  async function load() {
    gifts = await run(client.from('gifts').select('*').eq('active', true).order('category'));
    const orders = await run(client.from('gift_orders').select('*').order('id', { ascending: false }).limit(50));
    $('gfAdd').style.display = admin() ? '' : 'none';
    $('gfForm').style.display = admin() ? 'none' : '';
    $('gfList').innerHTML = gifts.map(g => `<div class="tx-row">${g.image_url ? `<img src="${safe(g.image_url)}" alt="${safe(g.name)}" style="width:72px;height:72px;object-fit:cover;border-radius:10px;margin-right:.6rem">` : ''}<span style="flex:1">${safe(g.name)} <small>(${safe(g.category)})</small></span>
      <span><b>${fmt(g.price)}</b> ${admin() ? `<button class="btn btn-xs btn-red" data-hide="${g.id}">Remove</button>` : ''}</span></div>`).join('') || '<p>No gifts yet.</p>';
    $('gfGift').innerHTML = gifts.map(g => `<option value="${g.id}">${safe(g.name)}: ${fmt(g.price)}</option>`).join('');
    $('gfOrders').innerHTML = orders.map(o => `<div style="padding:.7rem 0;border-bottom:1px solid var(--bord);font-size:.82rem">
      <b>${safe(o.gift_name)}</b>, ${fmt(o.price)} <span class="tag t-b">${safe(o.status)}</span>
      <div>To ${safe(o.recipient)}, ${safe(o.address)}, ${safe(o.city)}, ${safe(o.state)} ${safe(o.zip)}</div>
      ${admin() ? `<div>From: ${safe(o.sender_name)}. Message: ${safe(o.message)}</div>` : ''}
      ${o.tracking ? `<div>Tracking: ${safe(o.tracking)}</div>` : ''}
      ${admin() && (o.status === 'paid' || o.status === 'ordered') ? `<div class="abs" style="margin-top:.4rem">
        <button class="btn btn-xs btn-ghost" data-id="${o.id}" data-st="ordered">Bought</button>
        <button class="btn btn-xs btn-green" data-id="${o.id}" data-st="shipped">Shipped</button>
        <button class="btn btn-xs btn-red" data-id="${o.id}" data-st="cancelled">Cancel and refund</button></div>` : ''}
    </div>`).join('') || '<p>No orders yet.</p>';
  }

  $('gfSave').onclick = async () => {
    const name = $('gfName').value.trim(), price = Number($('gfPrice').value);
    if (!name || !(price > 0)) return toast('Enter a name and price.');
    $('gfSave').disabled = true;
    try {
      let image_url = null;
      const file = $('gfImg').files[0];
      if (file) {
        const path = Date.now() + '.' + file.type.split('/')[1];
        await run(client.storage.from('gifts').upload(path, file));
        image_url = client.storage.from('gifts').getPublicUrl(path).data.publicUrl;
      }
      await run(client.from('gifts').insert({ name, price, image_url, category: $('gfCat').value }));
      $('gfName').value = $('gfPrice').value = $('gfImg').value = '';
      load();
    } catch (e) { console.error(e); }
    $('gfSave').disabled = false;
  };

  $('gfBuy').onclick = () => {
    const gift = gifts.find(g => g.id === Number($('gfGift').value));
    if (!gift) return toast('No gift selected.');
    const v = id => $(id).value.trim();
    conf('Order this gift?', `${gift.name} for ${fmt(gift.price)} from your wallet.`, async () => {
      $('gfBuy').disabled = true;
      try {
        await run(client.rpc('gift_buy', { p_gift: gift.id, p_recipient: v('gfTo'), p_address: v('gfAddr'), p_city: v('gfCity'), p_state: v('gfState'), p_zip: v('gfZip'), p_message: v('gfMsg') }));
        toast('Gift ordered.');
        ['gfTo', 'gfAddr', 'gfCity', 'gfState', 'gfZip', 'gfMsg'].forEach(id => { $(id).value = ''; });
        loadWallet(); load();
      } catch (e) { console.error(e); }
      $('gfBuy').disabled = false;
    });
  };

  page.addEventListener('click', async e => {
    const { hide, id, st } = e.target.dataset;
    if (hide) { await run(client.from('gifts').update({ active: false }).eq('id', hide)); load(); }
    if (st) {
      const tracking = st === 'shipped' ? prompt('Tracking number') : null;
      if (st === 'shipped' && !tracking) return;
      if (st === 'cancelled' && !confirm('Cancel and refund this order?')) return;
      await run(client.rpc('gift_update', { p_id: Number(id), p_status: st, p_tracking: tracking })); load();
    }
  });

  window.openGifts = function () {
    if (!CU) { go('login'); toast('Please login first.'); return; }
    go('gifts'); load();
  };
  $('gfBack').onclick = () => go(admin() ? 'admin' : 'dashboard');

  const link = '<button class="btn btn-ghost btn-full" onclick="openGifts()" style="border-radius:8px">Gift Shop</button>';
  document.querySelector('#dhome .dgrid .panel:last-child > div:last-child')?.insertAdjacentHTML('beforeend', link);
  document.querySelector('#dashboard .dash-sb .sb-div')?.insertAdjacentHTML('beforebegin', '<div class="sb-i" onclick="openGifts()">Gift Shop</div>');
  document.querySelector('#adminMobTabs')?.insertAdjacentHTML('beforeend', '<div class="adm-tab" onclick="openGifts()">🎁 Gifts</div>');
  document.querySelector('#admin .dash-sb')?.insertAdjacentHTML('beforeend', '<div class="sb-i" onclick="openGifts()">🎁 Gifts</div>');

  // theme.js builds its side menu after this file runs, so add the button once everything has loaded
  window.addEventListener('load', () => {
    const after = [...document.querySelectorAll('#thDrawer button')].find(b => b.textContent === 'Virtual numbers');
    if (!after) return;
    const b = document.createElement('button');
    b.textContent = 'Gift Shop';
    b.onclick = e => { e.stopPropagation(); document.body.classList.remove('th-open'); openGifts(); };
    after.after(b);
  });
})();
