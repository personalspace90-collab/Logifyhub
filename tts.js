// Logify Hub: Text to Speech
(function () {
  const client = supabase.createClient('https://kmraqlleekmuqtkqaxet.supabase.co', 'sb_publishable_P-jFTCxkHya3UGF2LpR_-A_3wi1yusW', { auth: { autoRefreshToken: false } });
  const $ = id => document.getElementById(id);
  const safe = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const page = document.createElement('div');
  page.id = 'tts';
  page.className = 'page';
  page.innerHTML = `<div class="co-wrap" style="max-width:520px;padding-bottom:5rem">
    <h1 class="co-title" style="margin-bottom:.4rem">Text to Speech</h1>
    <p class="sec-sub">Turn your text into an AI voice. Do not use it to deceive or impersonate anyone.</p>
    <div class="panel">
      <div class="fg"><label for="ttsVoice">Voice</label><select id="ttsVoice"></select></div>
      <div class="fg"><label for="ttsText">Text</label><textarea id="ttsText" maxlength="3000" rows="6"></textarea></div>
      <button class="btn btn-primary btn-full" id="ttsGo" disabled>Loading...</button>
      <audio id="ttsAudio" controls style="width:100%;margin-top:1rem;display:none"></audio>
      <a id="ttsSave" class="btn btn-ghost btn-full" download="logifyhub-voice.mp3" style="display:none;margin-top:.5rem;text-align:center">Download MP3</a>
      <p style="color:var(--mut2);font-size:.75rem;margin-top:.7rem">Download your audio before leaving. It is not saved.</p>
    </div>
    <button class="btn btn-ghost btn-full" style="margin-top:1rem" onclick="go('dashboard')">Back to dashboard</button>
  </div>`;
  document.body.appendChild(page);

  let info = null, busy = false;
  const price = () => Math.max(info.minimum, Math.ceil(new TextEncoder().encode($('ttsText').value.trim()).length * info.price_per_1000 / 1000));
  function label() {
    if (!info || busy) return;
    const empty = !$('ttsText').value.trim();
    $('ttsGo').disabled = empty;
    $('ttsGo').textContent = empty ? 'Type your text' : 'Create audio for ' + fmt(price());
  }
  async function api(body) {
    const { data, error } = await client.functions.invoke('tts', { body });
    if (!error) return data;
    const detail = await error.context?.json?.().catch(() => null);
    throw new Error(detail?.error || 'Could not connect. Try again.');
  }
  $('ttsText').oninput = label;
  $('ttsGo').onclick = () => {
    const text = $('ttsText').value.trim(), voice = $('ttsVoice').value;
    conf('Create this audio?', `${fmt(price())} will be taken from your wallet.`, async () => {
      if (busy) return;
      busy = true; $('ttsGo').disabled = true; $('ttsGo').textContent = 'Creating audio...';
      try {
        const data = await api({ text, voice });
        const url = URL.createObjectURL(new Blob([data], { type: 'audio/mpeg' }));
        $('ttsAudio').src = $('ttsSave').href = url;
        $('ttsAudio').style.display = $('ttsSave').style.display = 'block';
      } catch (e) { toast(e.message); }
      busy = false; label(); loadWallet();
    });
  };
  window.openTts = async function () {
    if (!CU || CU === 'admin') { go('login'); toast('Please login first.'); return; }
    go('tts');
    page.querySelector('.panel').innerHTML = '<p style="text-align:center;font-weight:700">Coming soon</p>';
    return;
    try {
      info = await api({ action: 'info' });
      $('ttsVoice').innerHTML = '<option value="">Standard voice</option>' + info.voices.map(v => `<option value="${safe(v.id)}">${safe(v.name)}</option>`).join('');
      label();
    } catch (e) { $('ttsGo').textContent = e.message; }
  };
  document.querySelector('#dhome .dgrid .panel:last-child > div:last-child')?.insertAdjacentHTML('beforeend', '<button class="btn btn-ghost btn-full" onclick="openTts()" style="border-radius:8px">Text to Speech</button>');
  document.querySelector('#dashboard .dash-sb .sb-div')?.insertAdjacentHTML('beforebegin', '<div class="sb-i" onclick="openTts()">Text to Speech</div>');
})();
