// Logify Hub light redesign 
(function () {
  const css = `
  :root{--bg:#f4f8fd;--bg2:#fff;--card:#fff;--card2:#fff;--bord:#e3e9f2;--bord2:#cfd8e6;
    --primary:#2f6fd6;--primary2:#1f57b5;--green:#15803d;--red:#b91c1c;--gold:#b45309;--gold2:#f6b443;
    --txt:#0d1633;--mut:#66728a;--mut2:#4a5568;--grad:linear-gradient(135deg,#55b4f0,#2f6fd6);}
  nav{background:rgba(255,255,255,.94)!important;border-radius:20px;box-shadow:0 8px 24px -16px rgba(13,22,51,.35);}
  .logo{margin-right:auto;white-space:nowrap;}
  .btn{border-radius:999px;} .btn-green,.btn-primary{color:#fff;}
  .btn-ghost,.icon-btn,.user-chip,.cat-tab,.adm-tab,.hst{background:#fff;border-color:var(--bord2);}
  .btn-ghost:hover,.icon-btn:hover{background:#eaf2fd;}
  .nav-links a:hover,.sb-i:hover,.sb-i.on,.prod-row:hover{background:#eaf2fd;}
  .cat-tab.on,.adm-tab.on{background:#0d1633;color:#fff;}
  .panel,.kpi,.prod-list,.how-card,.auth-box,.csum,.cred-box{border-radius:22px;box-shadow:0 10px 30px -22px rgba(13,22,51,.4);}
  .fg input,.fg select,.fg textarea,#searchInp{background:#fff!important;border-color:var(--bord2)!important;border-radius:12px!important;}
  .fg input,.fg select,.fg textarea{font-size:16px;} .fg input::placeholder{color:#8a94a8;}
  .vacct-card,.th-hero,.cta-box{background:linear-gradient(145deg,#0d1633,#1d3b7d);color:#fff;border-radius:24px;border:0;}
  .vacct-card,.cta-box{--txt:#fff;--mut2:#cbd8f5;--primary2:#8fd0ff;--green:#6ee7a0;--grad:linear-gradient(135deg,#8fd0ff,#fff);--bord2:rgba(255,255,255,.3);}
  .vacct-btn.ref,.cta-box .btn-primary{background:#2f6fd6;color:#fff;}
  #home [style*="rgba(11,11,13"]{background:rgba(255,255,255,.95)!important;}
  .th-hero{padding:1.5rem;margin-bottom:1.2rem;} .th-hero h2{font:800 1.5rem/1.2 Montserrat;margin-bottom:1rem;}
  .th-menu{margin-right:.4rem;}
  .th-bal{font:700 .75rem Montserrat;border:1px solid var(--bord2);border-radius:999px;padding:.45rem .7rem;}
  #thShade{position:fixed;inset:0;background:rgba(13,22,51,.5);z-index:9500;display:none;}
  #thDrawer{position:fixed;top:0;bottom:0;left:0;width:280px;max-width:82vw;background:#0d1a45;z-index:9600;
    padding:calc(1.5rem + env(safe-area-inset-top)) .8rem 1rem;transform:translateX(-105%);transition:transform .22s;overflow-y:auto;}
  body.th-open #thDrawer{transform:none;} body.th-open #thShade{display:block;}
  #thDrawer b{display:block;color:#fff;font:800 1.2rem Montserrat;padding:0 .8rem 1.2rem;}
  #thDrawer button{display:block;width:100%;text-align:left;background:none;border:0;color:#dce6ff;font:600 .95rem Inter;padding:.9rem .8rem;border-radius:14px;}
  #thDrawer button:active{background:#2f6fd6;}
  @media(max-width:480px){nav .user-chip .un,#dashboard nav .logo,#store nav .logo{display:none;}
    #dashboard .th-menu,#store .th-menu{margin-right:auto;}}`;
  document.head.insertAdjacentHTML('beforeend', `<style>${css}</style>`);

  document.body.insertAdjacentHTML('beforeend', '<div id="thShade"></div><aside id="thDrawer"><b>Logify Hub</b></aside>');
  const drawer = document.getElementById('thDrawer');
  const close = () => document.body.classList.remove('th-open');
  document.getElementById('thShade').onclick = close;

  const dash = section => { go('dashboard'); dsh(section, null); };
  [['Dashboard', () => dash('dhome')], ['Store', () => go('store')], ['My orders', () => dash('dorders')],
   ['Wallet and funding', () => dash('dwallet')], ['Profile', () => dash('dprofile')], ['Sign out', doLogout]
  ].forEach(([label, action]) => {
    const b = document.createElement('button');
    b.textContent = label;
    b.onclick = () => { close(); action(); };
    drawer.appendChild(b);
  });

  ['dashboard', 'store'].forEach(id => {
    const nav = document.querySelector(`#${id} nav`);
    nav.insertAdjacentHTML('afterbegin', '<button class="icon-btn th-menu" aria-label="Menu"><svg viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button>');
    nav.querySelector('.th-menu').onclick = () => document.body.classList.add('th-open');
    nav.querySelector('.nav-links').insertAdjacentHTML('afterbegin', '<span class="th-bal">₦0</span>');
  });

  const balance = document.getElementById('kwbal');
  const sync = () => document.querySelectorAll('.th-bal').forEach(e => e.textContent = balance.textContent);
  new MutationObserver(sync).observe(balance, { childList: true });
  sync();

  document.querySelector('#dhome .dash-hd').insertAdjacentHTML('afterend',
    '<div class="th-hero"><h2>Fund your wallet, then buy and receive instantly.</h2><button class="btn btn-primary" onclick="go(\'store\')">Browse store</button></div>');
})();
