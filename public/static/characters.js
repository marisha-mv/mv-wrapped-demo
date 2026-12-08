// Archetype characters: the six approved sprite sheets, one keyed renderer, one shared animation clock.
// Sheet format: 1536x1024 PNG, 3 columns x 2 rows of 512px square frames, read left-to-right then top-to-bottom.
// Frames are shown one at a time with background-size 300% 200%, so any square box size S gives the
// original 3S x 2S sheet and positions -col*S, -row*S (expressed as col*50%, row*100%).
const CHAR_COLS=3,CHAR_ROWS=2,CHAR_FRAMES=6,CHAR_FRAME_MS=167,CHAR_ENTRANCE_MS=900;
const CHARACTERS={
  builder:  {name:'The Quiet Builder', src:'/static/chars/the-quiet-builder.webp'},
  architect:{name:'The Mind Architect',src:'/static/chars/the-mind-architect.webp'},
  mystic:   {name:'The Mystic',        src:'/static/chars/the-mystic.webp'},
  heart:    {name:'The Heart Opener',  src:'/static/chars/the-heart-opener.webp'},
  vital:    {name:'The Vital One',     src:'/static/chars/the-vital-one.webp'},
  voice:    {name:'The Voice',         src:'/static/chars/the-voice.webp'}};
const _charNorm=s=>String(s||'').toLowerCase().replace(/^the\s+/,'').replace(/[^a-z]/g,'');
const _CHAR_BY_NAME=Object.fromEntries(Object.entries(CHARACTERS).map(([k,c])=>[_charNorm(c.name),k]));
// The archetype's real name decides the character. With no name, its live key decides (via AURA_KEY).
// A name or key with no approved art returns null, and the caller shows a neutral labelled fallback.
function charKeyFor(a){
  if(!a)return null;
  if(a.name)return _CHAR_BY_NAME[_charNorm(a.name)]||null;
  const k=AURA_KEY[a.key];return k&&CHARACTERS[k]?k:null}
// Identity colour for a stage: the member's own archetype colours when given, else the aura colour metadata.
function charIdentity(k,a){const A=AURA[k]||AURA.mv;return {c1:a?.a1||A.glow,c2:a?.a2||A.tint}}

function charFramePos(f){return `${(f%CHAR_COLS)*50}% ${Math.floor(f/CHAR_COLS)*100}%`}
// Markup for one character. anim: the group it animates in ('story', 'preview'), or '' for a static first frame.
function charHTML(k,{anim='',cls='',label='',ident=null}={}){
  const C=CHARACTERS[k];
  if(!C)return `<div class="char-stage char-fallback ${cls}" role="img" aria-label="${__esc(label||'Archetype character')}">${avatarSVG('','fb'+Math.random().toString(36).slice(2,7))}<span class="char-pending">Character art coming for this archetype</span></div>`;
  const I=ident||charIdentity(k);
  return `<div class="char-stage ${cls}" style="--id1:${I.c1};--id2:${I.c2}" role="img" aria-label="${__esc(label||C.name+' character')}"><span class="grain" aria-hidden="true"></span><span class="char-sprite" ${anim?`data-anim="${anim}"`:''} style="background-image:url('${C.src}');background-position:0% 0%"></span></div>`}

// One clock for every animated character on the page. It runs only while something is visible and unpaused,
// so changing slides, replaying or reopening the preview never stacks timers.
const Sprites=(()=>{
  const items=new Map(),pauses=new Set(),mq=matchMedia('(prefers-reduced-motion: reduce)');
  let raf=0,last=0,forceStill=false;
  const still=()=>forceStill||mq.matches;
  const visible=el=>{if(!el.isConnected)return false;const sl=el.closest('.slide');return !(sl&&!sl.classList.contains('on'))};
  const set=(it,f)=>{if(it.f!==f){it.f=f;it.el.style.backgroundPosition=charFramePos(f)}};
  function step(t){
    raf=0;const dt=last?Math.min(t-last,100):0;last=t;let running=false;
    for(const [el,it] of items){
      if(!el.isConnected){items.delete(el);continue}
      const v=visible(el);
      if(!v){it.vis=false;continue}
      if(!it.vis){it.vis=true;it.acc=0;set(it,0)}          // (re)appears: entrance, then idle from frame 1
      if(still()){set(it,0);continue}                       // reduced motion: first frame only
      if(document.hidden||pauses.has(it.g)||pauses.has('*'))continue; // paused: hold the current frame
      it.acc+=dt;running=true;
      set(it,it.acc<it.delay?0:Math.floor((it.acc-it.delay)/CHAR_FRAME_MS)%CHAR_FRAMES);
    }
    if(running)raf=requestAnimationFrame(step);else last=0;
  }
  function kick(){if(!raf){last=0;raf=requestAnimationFrame(step)}}
  function mount(root){(root||document).querySelectorAll('.char-sprite[data-anim]').forEach(el=>{if(!items.has(el))items.set(el,{el,g:el.dataset.anim,acc:0,f:0,vis:false,delay:el.dataset.anim==='story'?CHAR_ENTRANCE_MS:0})});kick()}
  function unmount(root){(root||document).querySelectorAll('.char-sprite').forEach(el=>items.delete(el))}
  function pause(g){pauses.add(g);kick()}
  function resume(g){pauses.delete(g);kick()}
  document.addEventListener('visibilitychange',kick);
  mq.addEventListener?.('change',kick);
  return {mount,unmount,pause,resume,kick,isPaused:g=>pauses.has(g),setStill(v){forceStill=!!v;kick()},_count:()=>items.size,_running:()=>!!raf};
})();

// The sheet as an ImageBitmap for canvas export (the artifact's own bundled file, never an external URL).
const _charImgs={};
function charImage(k){const C=CHARACTERS[k];if(!C)return Promise.reject(new Error('no character'));
  // fetch + createImageBitmap is origin-clean whatever host serves the file, so toBlob() can never be blocked.
  return _charImgs[k]||(_charImgs[k]=fetch(C.src).then(r=>{if(!r.ok)throw new Error('character image '+r.status);return r.blob()}).then(b=>createImageBitmap(b)).catch(e=>{delete _charImgs[k];throw e}))}
// Draw the first frame (or frame f) of a character inside a soft-corner identity tile.
async function drawCharTile(x,k,X,Y,S,{f=0,a=null,r=null}={}){
  const im=await charImage(k),fw=im.width/CHAR_COLS,fh=im.height/CHAR_ROWS,I=charIdentity(k,a),R=r??S*.14;
  x.save();x.beginPath();x.roundRect(X,Y,S,S,R);x.clip();
  x.fillStyle='rgba(251,247,240,.14)';x.fillRect(X,Y,S,S);
  const g=x.createRadialGradient(X+S/2,Y+S*.56,0,X+S/2,Y+S*.56,S*.62);g.addColorStop(0,I.c1+'B3');g.addColorStop(.55,I.c2+'55');g.addColorStop(1,I.c2+'00');x.fillStyle=g;x.fillRect(X,Y,S,S);
  const p=S*.05;x.drawImage(im,(f%CHAR_COLS)*fw,Math.floor(f/CHAR_COLS)*fh,fw,fh,X+p,Y+p,S-2*p,S-2*p);
  x.restore();
}

// Design preview: all six characters with labels and one pause, for review only. Never shown inside the story.
function openCharacterPreview(){
  document.getElementById('char-preview')?.remove();
  const el=document.createElement('div');el.id='char-preview';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label','Design preview: all six archetype characters');
  el.innerHTML=`<div class="cp-panel"><div class="cp-head"><span class="cp-tag">Design preview · not member data</span><button class="cp-x" type="button" aria-label="Close preview">Close</button></div>
    <p class="cp-sub">All six archetype characters, for review. In the story each member meets only their own.</p>
    <div class="cp-grid">${Object.keys(CHARACTERS).map(k=>`<figure class="cp-item">${charHTML(k,{anim:'preview',cls:'cp-stage'})}<figcaption>${__esc(CHARACTERS[k].name)}</figcaption></figure>`).join('')}</div>
    <button class="cp-pause" type="button" aria-pressed="false">Pause all</button></div>`;
  const close=()=>{Sprites.unmount(el);el.remove();document.removeEventListener('keydown',esc)};
  const esc=e=>{if(e.key==='Escape')close()};
  el.addEventListener('click',e=>{e.stopPropagation();if(e.target===el)close()});
  el.addEventListener('pointerdown',e=>e.stopPropagation());
  el.querySelector('.cp-x').onclick=close;
  const pb=el.querySelector('.cp-pause');
  const sync=()=>{const p=Sprites.isPaused('preview');pb.textContent=p?'Play all':'Pause all';pb.setAttribute('aria-pressed',String(p))};
  Sprites.resume('preview');sync();
  pb.onclick=()=>{Sprites.isPaused('preview')?Sprites.resume('preview'):Sprites.pause('preview');sync()};
  document.addEventListener('keydown',esc);
  document.body.appendChild(el);Sprites.mount(el);el.querySelector('.cp-x').focus();
}
