// Logify Hub theme v2
document.addEventListener('DOMContentLoaded', () => {
  const css = `
  :root{--bg:#f5f8fd;--bg2:#fff;--card:#fff;--card2:#fff;--bord:#e3e9f2;--bord2:#cfd8e6;
    --primary:#2f6fd6;--primary2:#1f57b5;--green:#15803d;--red:#b91c1c;--gold:#b45309;
    --txt:#0b1533;--mut:#66728a;--mut2:#4a5568;--grad:linear-gradient(135deg,#62bdf3,#2f6fd6);}
  body,h1,h2,h3,.btn,div,input,select,textarea,button{font-family:Poppins,Inter,sans-serif!important;}
  nav{background:#fff!important;} .btn{border-radius:999px;} .btn-primary,.btn-green{color:#fff;}
  .btn-ghost,.cat-tab,.adm-tab,.hst{background:#fff;border-color:var(--bord2);}
  .cat-tab.on,.adm-tab.on{background:#0b1533;color:#fff;}
  .panel,.kpi,.prod-list,.how-card,.auth-box,.csum,.cred-box{border-radius:24px;}
  .fg input,.fg select,.fg textarea,#searchInp{background:#fff!important;border-color:var(--bord2)!important;border-radius:14px!important;font-size:16px!important;}
  .vacct-card,.cta-box{background:linear-gradient(145deg,#0b1533,#1d3b7d);color:#fff;border-radius:28px;border:0;
    --txt:#fff;--mut2:#cbd8f5;--primary2:#8fd0ff;--green:#6ee7a0;--grad:linear-gradient(135deg,#8fd0ff,#fff);--bord2:rgba(255,255,255,.3);}
  #home [style*="rgba(11,11,13"]{background:rgba(255,255,255,.95)!important;}
  #thBar,#thPop,#thDrawer,#thShade{display:none;}
  .th-user #thBar{display:flex;position:fixed;top:0;left:0;right:0;z-index:1500;gap:.6rem;align-items:center;
    padding:calc(.7rem + env(safe-area-inset-top)) 1rem .7rem;background:#f5f8fd;border-bottom:1px solid var(--bord);}
  .th-user nav,.th-user .mobnav,.th-user .back-fab,.th-user #dashboard .dash-sb{display:none!important;}
  .th-user #dashboard .dash-main{margin-left:0!important;}
  .th-b{height:44px;min-width:44px;border:1px solid var(--bord);background:#fff;color:var(--txt);border-radius:16px;font-weight:700;font-size:.9rem;padding:0 .8rem;}
  #thMenu{margin-right:auto;font-size:1.3rem;} #thAv,.th-blue{background:var(--grad);color:#fff;border:0;}
  #thPop.open{display:block;position:fixed;top:calc(68px + env(safe-area-inset-top));right:1rem;width:250px;background:#fff;border:1px solid var(--bord);
    border-radius:20px;z-index:1600;padding:.6rem;box-shadow:0 16px 40px -16px rgba(11,21,51,.35);overflow:hidden;}
  #thPop b,#thPop small{display:block;padding:0 .6rem;overflow:hidden;text-overflow:ellipsis;}
  #thPop button{display:block;width:100%;text-align:left;border:0;background:none;color:var(--txt);padding:.7rem .6rem;font-size:.9rem;}
  .th-open #thShade{display:block;position:fixed;inset:0;background:rgba(11,21,51,.55);z-index:9500;}
  #thDrawer{display:block;position:fixed;top:0;bottom:0;left:0;width:290px;max-width:80vw;background:#0c1b4a;z-index:9600;overflow-y:auto;
    padding:calc(1.4rem + env(safe-area-inset-top)) .9rem 2rem;transform:translateX(-105%);transition:transform .22s;}
  .th-open #thDrawer{transform:none;}
  #thDrawer h3{color:#fff;padding:0 .8rem .8rem;} #thDrawer small{display:block;color:#8fa0c8;padding:1rem .8rem .3rem;}
  #thDrawer button{display:block;width:100%;text-align:left;border:0;background:none;color:#e3ebff;font-weight:600;padding:.8rem;border-radius:16px;font-size:.95rem;}
  #thDrawer button:active{background:var(--grad);}
  .th-user #dhome>.dash-hd,.th-user #dhome>.kpis,.th-user #dhome>.dgrid{display:none;}
  #thHome p{color:var(--mut);} #thHome h1{font-size:1.7rem;margin-bottom:1.2rem;}
  .th-card{border-radius:30px;padding:1.6rem;color:#fff;margin-bottom:1.2rem;background:linear-gradient(150deg,#0b1533,#1d3b7d);}
  .th-card h2{font-size:1.65rem;line-height:1.25;margin-bottom:1.2rem;} .th-card h2 span{color:#73c5f8;}
  .th-wallet{background:linear-gradient(135deg,#2f6fd6,#55aeea);} .th-wallet strong{display:block;font-size:2.3rem;margin:.4rem 0 1rem;}
  .th-card .th-b{margin:0 .4rem .5rem 0;border-radius:999px;padding:0 1.2rem;}`;
  document.head.insertAdjacentHTML('beforeend',
    `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;600;700;800&display=swap"><style>${css}</style>`);

  document.body.insertAdjacentHTML('beforeend', `
    <header id="thBar"><button class="th-b" id="thMenu" aria-label="Menu">≡</button>
      <button class="th-b th-bal" id="thPill">₦0</button>
      <button class="th-b" id="thBell">Alerts</button>
      <button class="th-b" id="thAv" aria-label="Account"></button></header>
    <div id="thPop"><b id="thName"></b><small id="thMail"></small></div>
    <div id="thShade"></div><aside id="thDrawer"><h3>Logify Hub</h3></aside>`);

  const $ = id => document.getElementById(id);
  const pop = $('thPop'), drawer = $('thDrawer');
  const closeAll = () => { document.body.classList.remove('th-open'); pop.classList.remove('open'); };
  const dash = s => { go('dashboard'); dsh(s, null); window.scrollTo(0, 0); };
  const button = (parent, text, action, cls) => {
    const b = document.createElement('button');
    b.textContent = text;
    if (cls) b.className = cls;
    b.onclick = e => { e.stopPropagation(); closeAll(); action(e); };
    parent.appendChild(b);
  };
  const label = text => drawer.insertAdjacentHTML('beforeend', `<small>${text}</small>`);
  const alerts = e => toggleNotifPanel(e);

  label('Main');
  button(drawer, 'Dashboard', () => dash('dhome'));
  button(drawer, 'Store', () => go('store'));
  button(drawer, 'Virtual numbers', () => window.openNumbers && openNumbers());
  button(drawer, 'Gift Shop', () => window.openGifts && openGifts());
  button(drawer, 'Text to Speech', () => window.openTts && openTts());
  button(drawer, 'Voice Cloning', () => window.openVoices && openVoices());
  button(drawer, 'My orders', () => dash('dorders'));
  label('Account');
  button(drawer, 'Wallet and funding', () => dash('dwallet'));
  button(drawer, 'Notifications', alerts);
  button(drawer, 'Profile and security', () => dash('dprofile'));
  button(pop, 'Profile and security', () => dash('dprofile'));
  button(pop, 'Wallet', () => dash('dwallet'));
  button(pop, 'Sign out', doLogout);

  $('thMenu').onclick = () => document.body.classList.add('th-open');
  $('thShade').onclick = closeAll;
  $('thPill').onclick = () => dash('dwallet');
  $('thBell').onclick = e => { e.stopPropagation(); pop.classList.remove('open'); alerts(e); };
  $('thAv').onclick = e => { e.stopPropagation(); pop.classList.toggle('open'); };
  document.addEventListener('click', e => { if (!pop.contains(e.target)) pop.classList.remove('open'); });

  $('dhome').insertAdjacentHTML('afterbegin', `<div id="thHome"><p id="thHi"></p><h1 id="thWho"></h1>
    <div class="th-card"><h2>Digital products are live.<br><span>Buy and receive instantly.</span></h2></div>
    <div class="th-card th-wallet">Wallet balance<strong class="th-bal">₦0</strong></div></div>`);
  const cards = document.querySelectorAll('#thHome .th-card');
  button(cards[0], 'Browse store', () => go('store'), 'th-b th-blue');
  button(cards[1], 'Fund wallet', () => dash('dwallet'), 'th-b');

  const sync = () => {
    const user = CU && CU !== 'admin' ? CU : null;
    document.body.classList.toggle('th-user', !!user);
    if (!user) { closeAll(); return; }
    const hour = new Date().getHours();
    $('thHi').textContent = hour < 12 ? 'Good morning,' : hour < 17 ? 'Good afternoon,' : 'Good evening,';
    $('thWho').textContent = $('thName').textContent = user.name;
    $('thMail').textContent = user.email;
    $('thAv').textContent = initials(user.name);
    document.querySelectorAll('.th-bal').forEach(e => e.textContent = $('kwbal').textContent);
    const n = unreadNotifCount();
    $('thBell').textContent = n ? `Alerts ${n}` : 'Alerts';
  };
  const watch = new MutationObserver(sync);
  document.querySelectorAll('.page').forEach(p => watch.observe(p, { attributes: true, attributeFilter: ['class'] }));
  ['kwbal', 'navBellWrap3'].forEach(id => watch.observe($(id), { childList: true }));
  sync();
});
