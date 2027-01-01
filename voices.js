// Logify Hub: Voice setup with consent, and admin review
(function () {
  const client = supabase.createClient('https://kmraqlleekmuqtkqaxet.supabase.co', 'sb_publishable_P-jFTCxkHya3UGF2LpR_-A_3wi1yusW', { auth: { autoRefreshToken: false } });
  const $ = id => document.getElementById(id);
  const safe = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const run = async q => { const { data, error } = await q; if (error) { toast(error.message); throw error; } return data; };
  const page = document.createElement('div');
  page.id = 'voices';
  page.className = 'page';
  page.innerHTML = `<div class="co-wrap" style="max-width:520px;padding-bottom:5rem">
    <h1 class="co-title" style="margin-bottom:.4rem">Voice Cloning</h1>
    <div class="panel" id="vcForm">
      <div class="fg"><label for="vcName">Voice name</label><input id="vcName" maxlength="60"></div>
      <div class="fg"><label for="vcSample">1. Upload a video of the voice (under 50 MB)</label><input id="vcSample" type="file" accept="video/*"></div>
      <p style="font-size:.82rem;margin-bottom:.5rem">2. The voice owner records a video saying:<br><b id="vcPhrase">Loading...</b></p>
      <div class="fg"><input id="vcConsent" type="file" accept="video/*" capture="user"></div>
      <button class="btn btn-primary btn-full" id="vcSend">Send for review (₦500)</button>
      <p style="color:var(--mut2);font-size:.75rem;margin-top:.7rem">Only your own voice, or someone who agrees on camera. No public figures. Rejected requests are refunded.</p>
    </div>
    <div class="panel" style="margin-top:1rem"><div class="panel-t">Requests</div><div id="vcList"></div></div>
    <button class="btn btn-ghost btn-full" style="margin-top:1rem" id="vcBack">Back</button>
  </div>`;
  document.body.appendChild(page);
  let request = null;
  const admin = () => CU === 'admin';

  async function list() {
    let q = client.from('voice_requests').select('*').neq('status', 'draft').order('id', { ascending: false }).limit(30);
    if (admin()) q = q.eq('status', 'pending');
    const rows = await run(q);
    const html = await Promise.all(rows.map(async r => {
      let review = '';
      if (admin()) {
        const link = async p => (await client.storage.from('voices').createSignedUrl(p, 3600)).data?.signedUrl || '';
        review = `<div><a href="${safe(await link(r.sample_path))}" target="_blank">Voice video</a> | <a href="${safe(await link(r.consent_path))}" target="_blank">Consent video</a></div>
          <div>Must say code <b>${safe(r.code)}</b>, by the same person.</div>
          <div class="abs" style="margin-top:.4rem"><button class="btn btn-xs btn-green" data-ok="${r.id}">Approve</button><button class="btn btn-xs btn-red" data-no="${r.id}">Reject and refund</button></div>`;
      }
      return `<div style="padding:.6rem 0;border-bottom:1px solid var(--bord);font-size:.82rem"><b>${safe(r.name)}</b> <span class="tag t-b">${safe(r.status)}</span>${review}</div>`;
    }));
    $('vcList').innerHTML = html.join('') || '<p>No requests.</p>';
  }

  async function start() {
    $('vcForm').style.display = admin() ? 'none' : '';
    if (!admin()) {
      request = await run(client.rpc('voice_start'));
      $('vcPhrase').textContent = `“I agree to let Logify Hub copy my voice. My code is ${request.code}.”`;
    }
    list();
  }

  $('vcSend').onclick = () => {
    const name = $('vcName').value.trim(), sample = $('vcSample').files[0], consent = $('vcConsent').files[0];
    if (!request || name.length < 2 || !sample || !consent) return toast('Add a name and both videos.');
    conf('Send this voice?', '₦500 from your wallet. I confirm the voice owner agrees.', async () => {
      $('vcSend').disabled = true; $('vcSend').textContent = 'Uploading...';
      try {
        const put = async (file, label) => {
          const path = `${CU.id}/${request.id}-${label}.${file.name.split('.').pop().toLowerCase()}`;
          await run(client.storage.from('voices').upload(path, file));
          return path;
        };
        const p_sample = await put(sample, 'voice' + Date.now()), p_consent = await put(consent, 'consent' + Date.now());
        await run(client.rpc('voice_submit', { p_id: request.id, p_name: name, p_sample, p_consent }));
        toast('Sent for review.');
        $('vcName').value = $('vcSample').value = $('vcConsent').value = '';
        loadWallet(); await start();
      } catch (e) { console.error(e); }
      $('vcSend').disabled = false; $('vcSend').textContent = 'Send for review (₦500)';
    });
  };

  $('vcList').onclick = async e => {
    const { ok, no } = e.target.dataset;
    if (!ok && !no) return;
    let voiceId = '';
    if (ok) {
      voiceId = (prompt('Only if the same person says the code: create a PRIVATE voice on fish.audio from the video, then paste its voice ID') || '').trim();
      if (!voiceId) return;
    } else if (!confirm('Reject and refund?')) return;
    await run(client.rpc('voice_review', { p_id: Number(ok || no), p_voice_id: voiceId }));
    list();
  };

  window.openVoices = function () {
    if (!CU) { go('login'); toast('Please login first.'); return; }
    go('voices'); start();
  };
  $('vcBack').onclick = () => go(admin() ? 'admin' : 'dashboard');
  const add = (sel, where, html) => document.querySelector(sel)?.insertAdjacentHTML(where, html);
  add('#dhome .dgrid .panel:last-child > div:last-child', 'beforeend', '<button class="btn btn-ghost btn-full" onclick="openVoices()" style="border-radius:8px">Voice Cloning</button>');
  add('#dashboard .dash-sb .sb-div', 'beforebegin', '<div class="sb-i" onclick="openVoices()">Voice Cloning</div>');
  add('#adminMobTabs', 'beforeend', '<div class="adm-tab" onclick="openVoices()">🎙 Voices</div>');
  add('#admin .dash-sb', 'beforeend', '<div class="sb-i" onclick="openVoices()">🎙 Voices</div>');
})();
