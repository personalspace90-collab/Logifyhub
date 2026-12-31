// Logify Hub: use Supabase instead of Firebase for data and login
(function () {
  const sb = supabase.createClient('https://kmraqlleekmuqtkqaxet.supabase.co', 'sb_publishable_P-jFTCxkHya3UGF2LpR_-A_3wi1yusW');
  if (!localStorage.getItem('sb-kmraqlleekmuqtkqaxet-auth-token')) localStorage.removeItem('lgf_s');
  const clean = s => String(s || '').replace(/[<>"'`]/g, '');
  const day = d => new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  const run = async q => { const { data, error } = await q; if (error) { toast(error.message); throw error; } return data; };
  const all = t => run(sb.from(t).select('*'));
  const toUser = p => ({ id: p.id, name: clean(p.name) || clean(p.email), email: clean(p.email), phone: clean(p.phone),
    status: p.banned ? 'banned' : 'active', admin: p.is_admin, readNotifs: JSON.parse(localStorage.getItem('read_' + p.id) || '[]') });

  window.fbWait = async () => { await sb.auth.getSession(); };
  window.fbUsers = async () => (await all('profiles')).map(toUser);
  window.fbSaveUser = async u => {
    localStorage.setItem('read_' + u.id, JSON.stringify(u.readNotifs || []));
    if (CU === 'admin') await run(sb.from('profiles').update({ banned: u.status === 'banned' }).eq('id', u.id));
  };
  window.fbDelUser = async id => { await run(sb.from('profiles').update({ banned: true }).eq('id', id)); };

  window.fbGetAdmin = async () => {
    const row = await run(sb.from('settings').select('value').eq('key', 'pay_account').maybeSingle());
    return row ? { payAccount: row.value } : {};
  };
  window.fbSetAdmin = async d => { if (d.payAccount) await run(sb.from('settings').upsert({ key: 'pay_account', value: d.payAccount })); };

  window.fbProducts = async () => {
    const list = await run(sb.from('products').select('*').eq('active', true));
    const stock = CU === 'admin' ? await run(sb.from('product_stock').select('product_id,item').is('order_id', null).order('id')) : null;
    return list.map(p => ({ id: p.id, name: p.name, cat: p.category, price: Number(p.price), desc: p.description, icon: p.icon,
      deliveryFormat: p.delivery_format, unlimited: false,
      stock: stock ? stock.filter(s => s.product_id === p.id).map(s => s.item) : Array(p.stock_count) }));
  };
  window.fbSaveProduct = async p => {
    const row = { name: p.name, category: p.cat, price: p.price, description: p.desc, icon: p.icon, delivery_format: p.deliveryFormat };
    if (!String(p.id).startsWith('prd-')) row.id = p.id;
    const saved = await run(sb.from('products').upsert(row).select().single());
    await run(sb.from('product_stock').delete().eq('product_id', saved.id).is('order_id', null));
    if (p.stock.length) await run(sb.from('product_stock').insert(p.stock.map(item => ({ product_id: saved.id, item }))));
  };
  window.fbDelProduct = async id => { await run(sb.from('products').update({ active: false }).eq('id', id)); };

  window.fbOrders = async () => (await run(sb.from('orders').select('*,profiles(name,email),products(delivery_format)').order('id')))
    .map(o => ({ id: String(o.id), uid: o.user_id, name: clean(o.profiles?.name), email: clean(o.profiles?.email), product: o.product_name,
      productId: o.product_id, qty: o.qty, total: Number(o.total), status: o.status, date: day(o.created_at),
      cred: o.delivered ? { format: o.products?.delivery_format || 'Item', data: o.delivered } : null }));
  window.fbSaveOrder = async o => { await run(sb.from('orders').update({ status: o.status }).eq('id', o.id)); };

  window.fbGetWallet = async uid => {
    const w = await run(sb.from('wallets').select('balance').eq('user_id', uid).maybeSingle());
    const tx = await run(sb.from('transactions').select('*').eq('user_id', uid).order('id'));
    return { balance: Number(w?.balance || 0),
      transactions: tx.map(t => ({ type: t.type, amount: Number(t.amount), desc: clean(t.description), date: day(t.created_at) })) };
  };
  window.fbSaveWallet = async (uid, w) => { // admin manual credit
    const t = w.transactions.at(-1);
    await run(sb.from('wallets').update({ balance: w.balance }).eq('user_id', uid));
    await run(sb.from('transactions').insert({ user_id: uid, type: t.type, amount: t.amount, description: t.desc }));
  };

  window.fbDepositRequests = async () => (await run(sb.from('deposit_requests').select('*,profiles(name,email)')))
    .map(r => ({ id: String(r.id), uid: r.user_id, name: clean(r.profiles?.name), email: clean(r.profiles?.email), amount: Number(r.amount),
      sender: clean(r.sender), ref: clean(r.reference), status: r.status, date: day(r.created_at), time: r.created_at }));
  window.fbSaveDepositRequest = async r => {
    await run(r.time && r.status !== 'pending'
      ? sb.from('deposit_requests').update({ status: r.status }).eq('id', r.id)
      : sb.from('deposit_requests').insert({ amount: r.amount, sender: r.sender, reference: r.ref }));
  };
  window.approveDep = async id => { await run(sb.rpc('approve_deposit', { p_id: Number(id) })); renderDepReqs(); toast('Wallet credited.'); };

  window.fbNotifications = async () => (await all('notifications')).map(n => ({ id: String(n.id), uid: n.user_id || 'all',
    title: clean(n.title), body: clean(n.body), date: day(n.created_at), time: n.created_at }));
  window.fbSaveNotification = async n => { await run(sb.from('notifications').insert({ user_id: n.uid === 'all' ? null : n.uid, title: n.title, body: n.body })); };

  const val = id => document.getElementById(id).value;
  async function enter(userId) {
    const u = toUser(await run(sb.from('profiles').select('*').eq('id', userId).single()));
    if (u.status === 'banned') { await sb.auth.signOut(); toast('Account banned.'); return; }
    localStorage.setItem('lgf_s', u.admin ? 'admin' : u.email);
    PAY_ACCOUNT = (await fbGetAdmin()).payAccount || PAY_ACCOUNT;
    if (u.admin) { CU = 'admin'; go('admin'); await loadStats(); return; }
    CU = u; DB.users = [u]; DB.orders = await fbOrders(); PRODUCTS = await fbProducts();
    await loadDash(u); go('dashboard'); await loadNotifBell();
  }
  window.doLogin = async () => {
    const { data, error } = await sb.auth.signInWithPassword({ email: val('le').trim(), password: val('lp') });
    if (error) { toast(error.message); return; }
    await enter(data.user.id);
  };
  window.doRegister = async () => {
    const name = (val('rf').trim() + ' ' + val('rl').trim()).trim(), password = val('rp');
    if (!name || password.length < 6 || password !== val('rp2')) { toast('Check your name and passwords (6+ characters).'); return; }
    const { data, error } = await sb.auth.signUp({ email: val('re').trim(), password, options: { data: { name, phone: val('rph') } } });
    if (error) { toast(error.message); return; }
    if (!data.session) { toast('Check your email to confirm your account.'); return; }
    await enter(data.user.id);
  };
  const logout = window.doLogout;
  window.doLogout = async () => { await sb.auth.signOut(); logout(); };

  const setPassword = async pw => {
    if (pw.length < 6) { toast('Password min 6 characters.'); return; }
    const { error } = await sb.auth.updateUser({ password: pw });
    toast(error ? error.message : 'Password updated.');
  };
  window.updateProfile = () => setPassword(val('newpw'));
  window.chgPw = () => val('npw') === val('npw2') ? setPassword(val('npw')) : toast('Passwords do not match.');

  window.buyWithWallet = async () => {
    const o = await run(sb.rpc('buy_product', { p_product: CP.id, p_qty: Number(val('cq')) }));
    PRODUCTS = await fbProducts(); DB.orders = await fbOrders(); await loadWallet(); await rdash(CU);
    const saved = DB.orders.find(x => x.id === String(o.id));
    showDelivered(saved.cred);
  };
})();
