;(function(){
  function ensureHud(){
    if(document.querySelector('.voiceInfo')) return;
    const wrap = document.createElement('div');
    wrap.className = 'voiceInfo';
    wrap.innerHTML = [
  '<p>RADIO <span class="ico" id="sao-voice-ico" title="micro">🎤</span></p>',
  '<p><span class="badge pri">PRI</span> <span class="badge sec">SEC</span> <span class="badge atc">ATC</span></p>'
    ].join('');
    document.body.appendChild(wrap);
  }

  function setVisible(v){
    const root=document.querySelector('.voiceInfo');
    if(root){ root.style.display = v? 'block':'none'; }
  }

  // init asap
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', ensureHud);
  } else {
    ensureHud();
  }

  // informer le client Lua que l'UI est prête
  try {
    fetch(`https://${GetParentResourceName()}/uiReady`, { method: 'POST', body: '{}' });
  } catch(_) {}

  // NUI messages
  window.addEventListener('message', function(ev){
    const d = ev.data || {};
    if (typeof d.radioUiVisible !== 'undefined') setVisible(!!d.radioUiVisible);
    if (typeof d.talkingOn !== 'undefined'){
      const ico = document.getElementById('sao-voice-ico');
      if (ico){
        if (d.talkingOn === 'primary' || d.talkingOn === 'secondary' || d.talkingOn === 'atc'){
          ico.textContent = '📻';
          ico.title = 'radio';
        } else if (d.talkingOn === ''){
          ico.textContent = '🎤';
          ico.title = 'micro';
        }
      }
    }
    if (typeof d.receivingOn !== 'undefined'){
      const map = { primary: '.badge.pri', secondary: '.badge.sec', atc: '.badge.atc' };
      document.querySelectorAll('.badge.pri, .badge.sec, .badge.atc').forEach(el=>el.classList.remove('rx'));
      const sel = map[d.receivingOn];
      if (sel) {
        const el = document.querySelector(sel);
        if (el) el.classList.add('rx');
      }
    }
  });
})();
