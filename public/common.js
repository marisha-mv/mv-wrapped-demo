// Wrapped Aura version of the live common.js: the avatar, the glyphs and the share cards, drawn in the Night + Play system.
// Daydream layer: DM Sans / DM Serif Display, plum-coral and blue-butter card surfaces, cream spark, Daydream confetti.
// Same functions and the same share flow as ../original/common.js (card, shareCard, mottoCard, shareMotto, openShareSheet).
function __esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}

// Live archetype keys -> Wrapped Aura archetypes.
const AURA_KEY={builder:'builder',mind:'architect',mystic:'mystic',connection:'heart',body:'vital',authority:'voice'};
// Night values of aura-<k>-tint/glow/deep/spark (from tokens.css), for drawing on canvas.
const AURA={
  mv:{tint:'#7A12D4',glow:'#B517FF',deep:'#12002A',spark:'#FF4FA3'},
  builder:{tint:'#C98A4E',glow:'#FF8A1F',deep:'#2A1204',spark:'#FF3D6E'},
  architect:{tint:'#5B78D9',glow:'#2F55FF',deep:'#050A2E',spark:'#FF7A45'},
  mystic:{tint:'#9C6FC4',glow:'#A43BFF',deep:'#1C0533',spark:'#4FA8FF'},
  heart:{tint:'#C77AA8',glow:'#F0288A',deep:'#33061F',spark:'#FF8A3D'},
  vital:{tint:'#7FA595',glow:'#59C29A',deep:'#03100B',spark:'#E8F06A'},
  voice:{tint:'#C9673F',glow:'#3346E8',deep:'#2B0C04',spark:'#FFC93D'}};
const myAura=()=>AURA_KEY[W.palette||W.archetype?.key]||'mv';

// ---------- glyphs (white, from the Glyphs component) ----------
const SPK='M50 0C53 30 70 47 100 50C70 53 53 70 50 100C47 70 30 53 0 50C30 47 47 30 50 0Z';
function sparkleSVG(w=64){return `<svg class="glyph sparkle twinkle" viewBox="0 0 100 100" width="${w}" aria-hidden="true" fill="#fff"><path d="${SPK}"/></svg>`}
function sunburstSVG(w=220,full=false){
  if(full){let l='';for(let a=0;a<360;a+=10)l+=`<line x1="100" y1="100" x2="${(100+98*Math.cos(a*Math.PI/180)).toFixed(1)}" y2="${(100+98*Math.sin(a*Math.PI/180)).toFixed(1)}"/>`;
    return `<svg class="glyph" viewBox="0 0 200 200" width="${w}" aria-hidden="true"><g stroke="currentColor" stroke-width=".6" opacity=".8">${l}</g></svg>`}
  const ls=[8,26,44,62,90,118,136,154,172].map(a=>`<line x1="110" y1="150" x2="${(110+160*Math.cos(a*Math.PI/180)).toFixed(1)}" y2="${(150-160*Math.sin(a*Math.PI/180)).toFixed(1)}"/>`).join('');
  return `<svg class="glyph" viewBox="0 0 220 150" width="${w}" aria-hidden="true"><g stroke="#fff" stroke-width="1" opacity=".85">${ls}</g><line x1="0" y1="149.5" x2="220" y2="149.5" stroke="#fff" stroke-width="1"/></svg>`}
function orbRows(){let rows='',y=6;for(let i=0;i<11;i++){const hg=3+i*1.15,gap=9-i*.55;rows+=`<rect x="0" y="${y.toFixed(1)}" width="180" height="${hg.toFixed(1)}"/>`;y+=hg+Math.max(2.4,gap)}return {rows,off:((180-y)/2).toFixed(1)}}

// The avatar is the aura itself (open question 2 in the system): a striped orb, with the live build's props as small white marks.
function avatarSVG(cls,id){
  const p=W.props||{},o=orbRows();
  return `<svg class="avatar ${cls||''}" viewBox="0 0 220 220" role="img" aria-label="${__esc(W.archetype.name)} avatar" fill="#fff">
  <defs><clipPath id="oc${id}"><circle cx="110" cy="114" r="84"/></clipPath></defs>
  <g clip-path="url(#oc${id})"><g transform="translate(20 ${(24+ +o.off).toFixed(1)})">${o.rows}</g></g>
  ${p.spark?`<path transform="translate(22 30) scale(.26)" d="${SPK}"/><path transform="translate(178 160) scale(.18)" d="${SPK}"/>`:''}
  ${p.crown?'<path d="M92 22L98 6L110 18L122 6L128 22" fill="none" stroke="#fff" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>':''}
  ${p.flame?'<path d="M188 62c8 7 9 17 3 23-5 5-15 3-16-5-1-5 2-7 2-12 4 2 5 5 6 7 2-4 3-8 5-13z" fill="none" stroke="#fff" stroke-width="2" stroke-linejoin="round"/>':''}
  ${p.lotus?'<g fill="none" stroke="#fff" stroke-width="2"><path d="M110 214c-16-2-30-9-36-19 13 0 27 5 36 19z"/><path d="M110 214c16-2 30-9 36-19-13 0-27 5-36 19z"/></g>':''}</svg>`;
}

// ---------- canvas helpers ----------
function _blob(x,cx,cy,rx,ry,col){x.save();x.translate(cx,cy);x.scale(1,ry/rx);const g=x.createRadialGradient(0,0,0,0,0,rx);g.addColorStop(0,col);g.addColorStop(1,col+'00');x.fillStyle=g;x.fillRect(-rx,-rx,2*rx,2*rx);x.restore()}
let _noise=null;function _grain(x,w,h){if(!_noise){const n=document.createElement('canvas');n.width=n.height=180;const c=n.getContext('2d'),d=c.createImageData(180,180);for(let i=0;i<d.data.length;i+=4){const v=Math.random()*255;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255}c.putImageData(d,0,0);_noise=n}
  x.save();x.globalCompositeOperation='overlay';x.globalAlpha=.22;x.fillStyle=x.createPattern(_noise,'repeat');x.fillRect(0,0,w,h);x.restore()}
// One aura card on the Night ground: the spectrum recipe (tint, deep, glow, spark), a veil, a bottom veil, and grain.
// Daydream immersive surface: plum ground, lilac/coral/amber blooms, bottom scrim, film grain. Full bleed.
const DD={coral:{g:'#210B29',b:[[.25,.28,.55,'#D8C6FF'],[.9,.52,.62,'#FF634E'],[.58,.86,.7,'#F9B862']]},
  blue:{g:'#234EE8',b:[[.85,.12,.6,'#EFF6B1'],[.1,.9,.7,'#5B7BFF'],[.6,.55,.5,'#2C3FC9']]}};
function _ddCard(x,Wd,H,v){const D=DD[v]||DD.coral;x.fillStyle=D.g;x.fillRect(0,0,Wd,H);x.save();x.filter='blur(40px)';
  D.b.forEach(([bx,by,r,c])=>_blob(x,Wd*bx,H*by,Wd*r,H*r*.8,c));x.filter='none';
  const g=x.createLinearGradient(0,H,0,H*.38);g.addColorStop(0,'rgba(16,11,28,.82)');g.addColorStop(.45,'rgba(16,11,28,.5)');g.addColorStop(1,'rgba(16,11,28,0)');x.fillStyle=g;x.fillRect(0,0,Wd,H);
  x.globalAlpha=.9;_grain(x,Wd,H);x.restore()}
function _auraCard(x,Wd,H,k,inset=28,rad=72){return _ddCard(x,Wd,H,'coral');const A=AURA[k]||AURA.mv;x.fillStyle='#050608';x.fillRect(0,0,Wd,H);
  x.save();x.beginPath();x.roundRect(inset,inset,Wd-2*inset,H-2*inset,rad);x.clip();
  x.fillStyle=A.tint;x.fillRect(0,0,Wd,H);x.filter='blur(60px)';
  _blob(x,Wd*.64,H*.58,Wd*.40,H*.40,A.tint);_blob(x,Wd*.24,H*.16,Wd*.56,H*.40,A.deep);_blob(x,Wd*.22,H*.88,Wd*.60,H*.52,A.glow);_blob(x,Wd*.88,H*.56,Wd*.44,H*.38,A.spark);
  x.filter='none';let g=x.createLinearGradient(0,0,Wd*.6,H*.55);g.addColorStop(0,'rgba(0,0,0,.35)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,Wd,H);
  g=x.createLinearGradient(0,H,0,H*.55);g.addColorStop(0,'rgba(0,0,0,.42)');g.addColorStop(.3,'rgba(0,0,0,.3)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,Wd,H);
  _grain(x,Wd,H);x.restore();x.strokeStyle='rgba(255,255,255,.08)';x.lineWidth=2;x.beginPath();x.roundRect(inset,inset,Wd-2*inset,H-2*inset,rad);x.stroke()}
const DSPK='M50 0L59 40L100 50L59 59L50 100L41 59L0 50L41 40Z';
function _sparkle(x,cx,cy,s){x.save();x.translate(cx-s*.42,cy-s/2);x.scale(s*.84/100,s/100);x.shadowColor='#FFF0D9';x.shadowBlur=36;x.fillStyle='#FFF8EB';x.fill(new Path2D(DSPK));x.restore()}
function _glass(x,X,Y,w,h,r){x.save();x.fillStyle='rgba(251,247,240,.12)';x.beginPath();x.roundRect(X,Y,w,h,r);x.fill();x.strokeStyle='rgba(251,247,240,.35)';x.lineWidth=2;x.stroke();x.restore()}
// Canvas text with every number in DM Serif Display (same rule as the page's .nm numerals), words in the given sans.
const _SERIF='"DM Serif Display", Georgia, serif',_NUMRE=/(\d+(?:[.,:\/]\d+)*%?)/;
function _mixText(x,txt,X,Y,sansFont){const px=/(\d+(?:\.\d+)?)px/.exec(sansFont)[1],serif=`400 ${px}px ${_SERIF}`,parts=String(txt).split(_NUMRE);
  const ws=parts.map((t,i)=>{x.font=i%2?serif:sansFont;return t?x.measureText(t).width:0}),tot=ws.reduce((a,b)=>a+b,0),al=x.textAlign;
  let sx=al==='center'?X-tot/2:al==='right'||al==='end'?X-tot:X;x.save();x.textAlign='left';
  parts.forEach((t,i)=>{if(t){x.font=i%2?serif:sansFont;x.fillText(t,sx,Y)}sx+=ws[i]});x.restore();x.font=sansFont}
async function _fonts(){await document.fonts.ready;try{await Promise.all(['400 40px "DM Sans"','500 40px "DM Sans"','400 80px "DM Serif Display"','italic 400 80px "DM Serif Display"'].map(f=>document.fonts.load(f)))}catch(e){}}

// The share image. 'story' = 1080x1920 for Stories, 'feed' = 1080x1350 for feed posts.
// Same content as the live card (their archetype character or their own photo, archetype, what they worked on, the laws badge, rank or brule,
// the friend link), drawn as one aura card in their archetype colours. Nothing private: no money, email or ids.
// The Mindvalley wordmark on every shared card (Nicole's QA note): white, top left, opposite the sparkle.
let _wmImg=null;
function _wordmarkImg(){return _wmImg||(_wmImg=fetch('static/brand/mindvalley-wordmark-white.png').then(r=>{if(!r.ok)throw new Error('wordmark '+r.status);return r.blob()}).then(b=>createImageBitmap(b)).catch(e=>{_wmImg=null;throw e}))}
async function _wordmark(x,X,Y,w){try{const im=await _wordmarkImg();x.save();x.globalAlpha=.95;x.drawImage(im,X,Y,w,w*im.height/im.width);x.restore()}catch(e){}}
async function card(format='story'){
  await _fonts();
  const Wd=1080,H=format==='feed'?1350:1920,k=H/1920,fk=format==='feed'?.82:1,Y=v=>Math.round(v*k);
  const c=document.createElement('canvas');c.width=Wd;c.height=H;const x=c.getContext('2d');
  const fit=(txt,weight,family,max,min,width)=>{let f=max;do{x.font=`${weight} ${f}px ${family}`;f-=4}while(x.measureText(txt).width>width&&f>min)};
  _auraCard(x,Wd,H,myAura());
  _sparkle(x,Wd-170,Y(190),110*fk);
  await _wordmark(x,90,Y(150),Math.round(300*fk));
  const av=Math.round(520*(format==='feed'?.62:1)),cy=Y(500);
  if(W.selfie){ // their own face in a thin white ring, the orb as a sticker
    const ph=new Image();ph.src=W.selfie;await ph.decode();const R=av*.42;
    x.save();x.beginPath();x.arc(540,cy,R,0,7);x.closePath();x.clip();const sc=Math.max(2*R/ph.width,2*R/ph.height);x.drawImage(ph,540-ph.width*sc/2,cy-ph.height*sc/2,ph.width*sc,ph.height*sc);x.restore();
    x.save();x.shadowColor='rgba(255,255,255,.6)';x.shadowBlur=40;x.lineWidth=4;x.strokeStyle='#FBF7F0';x.beginPath();x.arc(540,cy,R,0,7);x.stroke();x.restore();
    // Their archetype character (static first frame) as the sticker; the orb only if there is no approved character.
    const ck=typeof charKeyFor==='function'?charKeyFor(W.archetype):null,ss=Math.round(av*.42);let drew=false;
    if(ck){try{await drawCharTile(x,ck,Math.round(540+R*.42),Math.round(cy+R*.2),ss,{a:W.archetype});drew=true}catch(e){}}
    if(!drew){const st=new Image();st.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(avatarSVG('','cards').replace('<svg ',`<svg xmlns="http://www.w3.org/2000/svg" width="${av*.36}" height="${av*.36}" `));await st.decode();x.drawImage(st,540+R*.5,cy+R*.3,av*.36,av*.36)}
  } else {
    // Their archetype character, static first frame, in a soft-corner identity tile (same-origin image: canvas stays exportable).
    const ck=typeof charKeyFor==='function'?charKeyFor(W.archetype):null,cs=Math.round(av*.88);let drew=false;
    if(ck){try{await drawCharTile(x,ck,540-cs/2,cy-cs/2,cs,{a:W.archetype});drew=true}catch(e){}}
    if(!drew){const img=new Image();img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(avatarSVG('','card').replace('<svg ',`<svg xmlns="http://www.w3.org/2000/svg" width="${av}" height="${av}" `));await img.decode();
    x.save();x.shadowColor='rgba(255,255,255,.55)';x.shadowBlur=50;x.drawImage(img,540-av/2,cy-av/2,av,av);x.restore()}
  }
  x.textAlign='center';x.fillStyle='#FBF7F0';x.letterSpacing='0px';x.globalAlpha=.85;_mixText(x,`My Mindvalley ${W.year}`,540,Y(860),`500 ${30*fk}px "DM Sans", sans-serif`);x.globalAlpha=1;x.letterSpacing='0px';
  x.font=`italic 400 ${76*fk}px "DM Serif Display", Georgia, serif`;x.fillText("I'm",540,Y(950));
  x.letterSpacing=`${-4*fk}px`;fit(W.share.archetype,'400','"DM Sans", sans-serif',124*fk,50,940);_mixText(x,W.share.archetype,540,Y(1072),x.font);x.letterSpacing='0px';
  // What they worked on, in words a stranger understands; traits if unknown.
  const skills=W.share.skills&&W.share.skills.length,chips=(skills?W.share.skills:W.share.traits).map(t=>t.charAt(0).toUpperCase()+t.slice(1));
  if(skills){x.globalAlpha=.8;x.font=`500 ${26*fk}px "DM Sans", sans-serif`;x.fillText(W.share.chipsLabel||'This year I worked on',540,Y(1140));x.letterSpacing='0px';x.globalAlpha=1}
  let cf=34*fk;do{x.font=`400 ${cf}px "DM Sans", sans-serif`;cf-=2}while(chips.reduce((a,t)=>a+x.measureText(t).width+60*fk+20,0)>960&&cf>18);
  const tw=chips.map(t=>x.measureText(t).width+60*fk);let cx=540-(tw.reduce((a,b)=>a+b,0)+20*(tw.length-1))/2;const cy2=Y(skills?1166:1130);
  chips.forEach((t,i)=>{x.fillStyle='rgba(255,255,255,.16)';x.beginPath();x.roundRect(cx,cy2,tw[i],72*fk,36*fk);x.fill();x.strokeStyle='rgba(255,255,255,.3)';x.lineWidth=2;x.stroke();x.fillStyle='#FBF7F0';_mixText(x,t,cx+tw[i]/2,cy2+47*fk,x.font);cx+=tw[i]+20});
  // The badge: a glass card with a dot-matrix number
  const bh=184*fk,by=Y(1282);_glass(x,140,by,800,bh,44);
  x.fillStyle='#FBF7F0';x.textAlign='left';const bg=W.share.badge||{big:`${W.share.lived}/10`,lines:['Laws of the','Extraordinary Mind','lived this year']};const lt=bg.big;
  x.letterSpacing=`${-2*fk}px`;x.font=`400 ${110*fk}px ${_SERIF}`;const lw=x.measureText(lt).width;
  x.font=`400 ${30*fk}px "DM Sans", sans-serif`;const tw2=Math.max(...bg.lines.map(t=>x.measureText(t).width)),gx=540-(lw+40+tw2)/2;
  x.font=`400 ${110*fk}px ${_SERIF}`;x.fillText(lt,gx,by+bh*.72);x.letterSpacing='0px';
  x.font=`400 ${30*fk}px "DM Sans", sans-serif`;const tx=gx+lw+40;bg.lines.forEach((t,i)=>_mixText(x,t,tx,by+bh*[.38,.6,.82][i],x.font));
  x.textAlign='center';
  if(W.share.status){const y=Y(1500),t=W.share.status;fit(t,'400','"DM Sans", sans-serif',38*fk,22,780);const w=x.measureText(t).width+110;
    x.fillStyle='#FBF7F0';x.beginPath();x.roundRect(540-w/2,y,w,84*fk,42*fk);x.fill();_sparkle(x,540-w/2+42,y+42*fk,30);x.fillStyle='#191522';_mixText(x,t,555,y+55*fk,x.font)}
  else if(W.share.brule&&format==='story'){x.globalAlpha=.8;x.font='500 26px "DM Sans", sans-serif';x.fillText('Brule I broke',540,1530);x.letterSpacing='0px';x.globalAlpha=1;
    const q=`«${W.share.brule}»`;fit(q,'400','"DM Sans", sans-serif',40,22,860);_mixText(x,q,540,1592,x.font);const w=x.measureText(q).width;x.fillStyle='#FBF7F0';x.fillRect(540-w/2,1578,w,3)}
  x.fillStyle='#FBF7F0';x.font=`400 ${40*fk}px "DM Sans", sans-serif`;x.fillText('How many laws do you live?',540,H-Y(184));
  x.globalAlpha=.85;x.font=`400 ${30*fk}px "DM Sans", sans-serif`;x.fillText(W.friendUrl.replace(/^https?:\/\/(www\.)?/,'')+'  ·  @mindvalley',540,H-Y(124));x.globalAlpha=1;
  return new Promise(r=>c.toBlob(r,'image/png'));
}

async function shareCard(format='story'){
  const blob=await card(format),file=new File([blob],`mindvalley-wrapped-${W.year}-${format}.png`,{type:'image/png'});
  const text=W.share.lived?`I'm ${W.share.archetype}. I live ${W.share.lived} of the 10 Laws of the Extraordinary Mind. How many do you live? ${W.shareUrl||W.friendUrl}`:`I'm ${W.share.archetype}. My ${W.year} with Mindvalley. How many of the 10 Laws do you live? ${W.shareUrl||W.friendUrl}`;
  if(navigator.canShare&&navigator.canShare({files:[file]})){try{await navigator.share({files:[file],text});return}catch(e){if(e.name==='AbortError')return}}
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=file.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000);
}

// The motto card: pure type on a horizon, made to be posted.
async function mottoCard(){
  await _fonts();
  const c=document.createElement('canvas');c.width=1080;c.height=1920;const x=c.getContext('2d'),A=AURA[myAura()];
  _ddCard(x,1080,1920,'blue');
  _sparkle(x,880,260,100);
  await _wordmark(x,90,150,300);
  x.textAlign='center';x.fillStyle='#FBF7F0';
  const block=(label,text,y,maxF)=>{x.globalAlpha=.85;_mixText(x,label,540,y,'500 32px "DM Sans", sans-serif');x.letterSpacing='0px';x.globalAlpha=1;
    const words=text.split(' ');let f=maxF,lines=[];for(;f>=56;f-=6){x.font=`400 ${f}px "DM Sans", sans-serif`;x.letterSpacing=`${-f*.05}px`;lines=[];let cur='';for(const w of words){const t=cur?cur+' '+w:w;if(x.measureText(t).width>940&&cur){lines.push(cur);cur=w}else cur=t}lines.push(cur);if(lines.length<=2&&lines.every(l=>x.measureText(l).width<=960))break}
    lines.forEach((l,i)=>x.fillText(l,540,y+f*1.0+i*f*1.0));x.letterSpacing='0px';return y+f*1.0+(lines.length-1)*f*1.0};
  const end1=block(`My ${W.year} word`,W.motto,W.word2027?500:740,180);
  if(W.word2027){x.globalAlpha=.6;x.font='400 60px "DM Sans", sans-serif';x.fillText('↓',540,end1+120);x.globalAlpha=1}
  const end2=W.word2027?block(`My ${W.year+1} word`,W.word2027,end1+230,200):end1;
  const para=(txt,y)=>{x.font='italic 400 52px "DM Serif Display", Georgia, serif';const ws=txt.split(' ');let line='';for(const w of ws){const t=line?line+' '+w:w;if(x.measureText(t).width>900&&line){x.fillText(line,540,y);line=w;y+=62}else line=t}x.fillText(line,540,y)};
  if(!W.word2027&&W.mottoDef)para(W.mottoDef,end1+110);
  if(W.motto2027)para(W.motto2027,end2+90);
  x.font='italic 400 50px "DM Serif Display", Georgia, serif';x.globalAlpha=.9;x.fillText(W.share.archetype,540,1600);x.globalAlpha=1;
  _mixText(x,`What's your ${W.year} word?`,540,1736,'400 40px "DM Sans", sans-serif');
  x.globalAlpha=.85;x.font='400 30px "DM Sans", sans-serif';x.fillText(W.friendUrl.replace(/^https?:\/\/(www\.)?/,'')+'  ·  @mindvalley',540,1796);x.globalAlpha=1;
  return new Promise(r=>c.toBlob(r,'image/png'));
}
async function shareMotto(){
  const blob=await mottoCard(),file=new File([blob],`my-${W.year}-motto.png`,{type:'image/png'});
  const text=`My ${W.year} word: ${W.motto}. What's yours? ${W.shareUrl||W.friendUrl}`;
  if(navigator.canShare&&navigator.canShare({files:[file]})){try{await navigator.share({files:[file],text});return}catch(e){if(e.name==='AbortError')return}}
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=file.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000);
}

// Share panel: same three-step Instagram route as the live build, as a Night sheet with the glow CTA.
async function openShareSheet(kind='story'){
  document.getElementById('mvw-sheet')?.remove();
  const css=`#mvw-sheet{position:fixed;inset:0;z-index:9999;display:flex;align-items:flex-end;justify-content:center;background:rgba(0,0,0,.55);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);font-family:"Inter Tight",system-ui,sans-serif;animation:mvwF .3s ease}
  #mvw-sheet .p{width:100%;max-width:480px;background:#16171C;color:#fff;border-radius:32px 32px 0 0;box-shadow:inset 0 1px 0 rgba(255,255,255,.14);padding:24px 22px calc(22px + env(safe-area-inset-bottom));animation:mvwU .6s cubic-bezier(.22,1,.36,1)}
  #mvw-sheet .mvw-top{position:static;display:flex;gap:16px;align-items:center;margin:0;padding:0;transform:none}#mvw-sheet .mvw-img{position:static;flex:none;width:92px;aspect-ratio:9/16;object-fit:cover;border-radius:16px;box-shadow:0 8px 24px rgba(0,0,0,.6),0 0 0 1px rgba(255,255,255,.12);background:#050608}
  #mvw-sheet .feed .mvw-img{aspect-ratio:4/5}#mvw-sheet .mvw-h{position:static;font:300 24px/1.15 "Inter Tight",sans-serif;letter-spacing:-.02em;text-transform:none;color:#fff;margin:0 0 6px}#mvw-sheet .mvw-sub{position:static;font:400 14px/1.4 "Inter Tight",sans-serif;letter-spacing:0;text-transform:none;color:rgba(255,255,255,.62);margin:0}
  #mvw-sheet ol{list-style:none;padding:0;margin:20px 0;display:grid;gap:12px}#mvw-sheet li{display:flex;gap:12px;align-items:center;font-size:16px;font-weight:400}#mvw-sheet li strong{font-weight:500}
  #mvw-sheet li b{flex:none;width:30px;height:30px;border-radius:50%;background:#fff;color:#16131F;display:grid;place-items:center;font:400 15px "DM Serif Display",Georgia,serif}
  #mvw-sheet .ok{display:inline-block;margin-left:6px;padding:3px 10px;border-radius:99px;background:#E4F25C;color:#16131F;font-size:12px;font-weight:500}
  #mvw-sheet .go{width:100%;border:0;border-radius:99px;min-height:54px;font:500 17px "Inter Tight",sans-serif;color:#fff;background:linear-gradient(90deg,#CC3524,#A3239E);box-shadow:0 14px 34px -10px #A3239E;cursor:pointer}
  #mvw-sheet .go[disabled]{opacity:.5}#mvw-sheet .x{width:100%;border:0;background:none;padding:14px;font:400 15px "Inter Tight",sans-serif;color:rgba(255,255,255,.62);cursor:pointer}
  #mvw-sheet .go:focus-visible,#mvw-sheet .x:focus-visible{outline:2px solid #E4F25C;outline-offset:3px}
  @keyframes mvwU{from{transform:translateY(100%)}}@keyframes mvwF{from{opacity:0}}`;
  const link=W.shareUrl||W.friendUrl, isMotto=kind==='motto', fmt=isMotto?'story':kind;
  const caption=W.share.lived?`I'm ${W.share.archetype}. I live ${W.share.lived} of the 10 Laws of the Extraordinary Mind. How many do you live? ${link}`:`I'm ${W.share.archetype}. My ${W.year} with Mindvalley. How many of the 10 Laws do you live? ${link}`;
  const copyText=fmt==='story'?link:caption;
  const canFiles=!!(navigator.canShare&&navigator.share);
  const steps=fmt==='story'
    ?[`Tap <strong>Instagram</strong>`,`Choose <strong>Story</strong>`,`Add a <strong>link sticker</strong> and paste <span class="ok" id="mvw-ok">Link copied</span>`]
    :[`Tap <strong>Instagram</strong>`,`Choose <strong>Post</strong>`,`Paste your caption <span class="ok" id="mvw-ok">Caption copied</span>`];
  const el=document.createElement('div');el.id='mvw-sheet';el.setAttribute('role','dialog');el.setAttribute('aria-label','Share to Instagram');
  el.innerHTML=`<style>${css}</style><div class="p ${fmt}"><div class="mvw-top"><img class="mvw-img" alt="" id="mvw-img"><div><div class="mvw-h">${fmt==='story'?'Share to your Story':'Post to your feed'}</div><p class="mvw-sub">${canFiles?'Three taps and it’s up.':'Save your card, then post it from your phone.'}</p></div></div>
    <ol>${(canFiles?steps:[`Tap <strong>Save my card</strong>`,`Open Instagram on your phone`,fmt==='story'?`Add it to your Story with a <strong>link sticker</strong> <span class="ok" id="mvw-ok">Link copied</span>`:`Post it and paste your caption <span class="ok" id="mvw-ok">Caption copied</span>`]).map((t,i)=>`<li><b>${i+1}</b><span>${t}</span></li>`).join('')}</ol>
    <button class="go" id="mvw-go" disabled>Getting your card ready…</button><button class="x" id="mvw-x">Not now</button></div>`;
  el.addEventListener('click',e=>{e.stopPropagation();if(e.target===el)el.remove()});
  document.body.appendChild(el);
  el.querySelector('#mvw-x').onclick=()=>el.remove();
  const copy=()=>{try{navigator.clipboard&&navigator.clipboard.writeText(copyText).catch(()=>{})}catch(e){}};
  copy();
  const blob=await (isMotto?mottoCard():card(fmt));
  const name=`mindvalley-wrapped-${W.year}-${isMotto?'word':fmt}.png`,file=new File([blob],name,{type:'image/png'});
  el.querySelector('#mvw-img').src=URL.createObjectURL(blob);
  const go=el.querySelector('#mvw-go');go.disabled=false;
  const shareable=canFiles&&navigator.canShare({files:[file]});
  go.textContent=shareable?'Open Instagram':'Save my card';
  go.onclick=()=>{
    copy();
    try{window.dataLayer=window.dataLayer||[];window.dataLayer.push({event:'wrapped_share_click',format:isMotto?'word':fmt})}catch(e){}
    if(shareable){navigator.share({files:[file]}).then(()=>el.remove()).catch(()=>{});return}
    const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();
  };
}

// ---------- Finale share sheet ----------
// A bottom sheet with a swipeable carousel of the member's real cards (made by card() and mottoCard()), and three
// actions for the card in view: Share… (the phone's share sheet when it can take a file), Download, and Copy link.
// The link is the public Wrapped page from the member data (W.shareUrl / W.friendUrl), never this page's own address.
let _wrSel=0; // the card last in view, kept between openings
async function openWrappedSheet(opener){
  if(document.getElementById('wr-sheet'))return;
  const phone=document.getElementById('phone'),link=(W.friendUrl?W.friendUrl+'?utm_source=wrapped':''),linkLabel=link.replace(/^https?:\/\/(www\.)?/,'').replace(/[?#].*$/,'');
  const items=[
    {make:()=>card('story'),name:`mindvalley-wrapped-${W.year}-story.png`,label:`${W.share.archetype} · Story`,ar:'9/16'},
    {make:()=>card('feed'),name:`mindvalley-wrapped-${W.year}-post.png`,label:`${W.share.archetype} · Post`,ar:'4/5'},
    ...(W.word2027||W.motto?[{make:()=>mottoCard(),name:`mindvalley-wrapped-${W.year}-word.png`,label:W.word2027?`My ${W.year+1} word`:`My ${W.year} word`,ar:'9/16'}]:[])];
  const caption=W.share.lived?`I'm ${W.share.archetype} and I live ${W.share.lived} of the 10 Laws of the Extraordinary Mind. How many do you live? Find out yours: ${link} @mindvalley`:`I'm ${W.share.archetype}. My ${W.year} with @mindvalley. Find out yours: ${link}`;
  const ic={share:'<path d="M12 15V4m0 0L8 8m4-4 4 4"/><path d="M6 11H5a1 1 0 0 0-1 1v7a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-7a1 1 0 0 0-1-1h-1"/>',
    dl:'<path d="M12 4v11m0 0-4-4m4 4 4-4"/><path d="M5 19h14"/>',link:'<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
    x:'<path d="M6 6l12 12M18 6 6 18"/>',l:'<path d="M15 6l-6 6 6 6"/>',r:'<path d="M9 6l6 6-6 6"/>'};
  const svg=p=>`<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
  const el=document.createElement('div');el.id='wr-sheet';
  el.innerHTML=`<div class="wr-scrim" data-close></div>
  <div class="wr-panel" role="dialog" aria-modal="true" aria-labelledby="wr-title">
    <div class="wr-grab" aria-hidden="true"></div>
    <div class="wr-head"><h2 id="wr-title">Share your Wrapped</h2><button class="wr-x" type="button" aria-label="Close" data-close>${svg(ic.x)}</button></div>
    <div class="wr-car-wrap">
      <button class="wr-nav prev" type="button" aria-label="Previous card">${svg(ic.l)}</button>
      <ul class="wr-car" tabindex="0" aria-label="Cards to share" aria-roledescription="carousel">${items.map((it,i)=>`<li class="wr-card" style="--ar:${it.ar}" aria-label="${__esc(it.label)}, card ${i+1} of ${items.length}"><img alt="${__esc(it.label)}"><span class="wr-load">Making your card…</span></li>`).join('')}</ul>
      <button class="wr-nav next" type="button" aria-label="Next card">${svg(ic.r)}</button>
    </div>
    <div class="wr-meta"><span class="wr-cap" aria-live="polite"></span><span class="wr-ig">Posting to your Story? Tag <b>@mindvalley</b> and add a link sticker. We copy your link when you tap Share.</span><span class="wr-dots" aria-hidden="true">${items.map(()=>'<i></i>').join('')}</span></div>
    <div class="wr-acts">
      <button type="button" class="wr-act" data-a="share"><span class="wr-ic">${svg(ic.share)}</span>Share…</button>
      <button type="button" class="wr-act" data-a="dl"><span class="wr-ic">${svg(ic.dl)}</span>Download</button>
      ${link?`<button type="button" class="wr-act" data-a="link"><span class="wr-ic">${svg(ic.link)}</span>Copy link</button>`:''}
    </div>
    <p class="wr-status" role="status" aria-live="polite"></p>
  </div>`;
  document.body.appendChild(el);
  const panel=el.querySelector('.wr-panel'),car=el.querySelector('.wr-car'),cards=[...car.children],dots=[...el.querySelectorAll('.wr-dots i')],cap=el.querySelector('.wr-cap'),status=el.querySelector('.wr-status');
  // background: inert, story audio muted while open, restored on close
  const hadSound=typeof SND!=='undefined'&&SND.on&&SND.master;if(hadSound)SND.master.gain.value=0;
  if(phone)phone.inert=true;
  const blobs=[],urls=[];let sel=Math.min(_wrSel,items.length-1),closed=false;
  const say=t=>{status.textContent='';requestAnimationFrame(()=>status.textContent=t)};
  const setSel=i=>{sel=Math.max(0,Math.min(items.length-1,i));_wrSel=sel;cards.forEach((c,j)=>c.classList.toggle('on',j===sel));dots.forEach((d,j)=>d.classList.toggle('on',j===sel));cap.textContent=`${items[sel].label} · ${sel+1} of ${items.length}`;
    el.querySelector('.prev').disabled=sel===0;el.querySelector('.next').disabled=sel===items.length-1};
  const goTo=(i,smooth=true)=>{setSel(i);const c=cards[sel];car.scrollTo({left:c.offsetLeft-(car.clientWidth-c.offsetWidth)/2,behavior:smooth&&!matchMedia('(prefers-reduced-motion: reduce)').matches?'smooth':'auto'})};
  let st=0;car.addEventListener('scroll',()=>{cancelAnimationFrame(st);st=requestAnimationFrame(()=>{const mid=car.scrollLeft+car.clientWidth/2;let best=0,bd=1e9;cards.forEach((c,j)=>{const d=Math.abs(c.offsetLeft+c.offsetWidth/2-mid);if(d<bd){bd=d;best=j}});if(best!==sel)setSel(best)})},{passive:true});
  el.querySelector('.prev').onclick=()=>goTo(sel-1);el.querySelector('.next').onclick=()=>goTo(sel+1);
  car.addEventListener('keydown',e=>{if(e.key==='ArrowRight'){e.preventDefault();goTo(sel+1)}else if(e.key==='ArrowLeft'){e.preventDefault();goTo(sel-1)}});
  cards.forEach((c,j)=>c.addEventListener('click',()=>goTo(j)));
  // close: button, scrim, Escape; focus returns to the opener
  const close=()=>{if(closed)return;closed=true;urls.forEach(u=>URL.revokeObjectURL(u));if(phone)phone.inert=false;if(hadSound&&SND.on)SND.master.gain.value=.6;el.classList.add('out');
    const done=()=>{el.remove();opener&&opener.focus&&opener.focus()};matchMedia('(prefers-reduced-motion: reduce)').matches?done():setTimeout(done,200)};
  el.addEventListener('click',e=>{e.stopPropagation();if(e.target.closest('[data-close]'))close()});
  el.addEventListener('pointerdown',e=>e.stopPropagation());
  // keys stay inside the sheet (no slide navigation behind it); Tab is trapped in the panel
  el.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Escape'){e.preventDefault();close();return}
    if(e.key==='Tab'){const f=[...panel.querySelectorAll('button:not([disabled]),[tabindex="0"]')];if(!f.length)return;const a=f[0],b=f[f.length-1];
      if(e.shiftKey&&document.activeElement===a){e.preventDefault();b.focus()}else if(!e.shiftKey&&document.activeElement===b){e.preventDefault();a.focus()}}});
  setSel(sel);requestAnimationFrame(()=>goTo(sel,false));el.querySelector('.wr-x').focus();
  // render the member's cards with the existing renderers
  items.forEach((it,j)=>{blobs[j]=it.make().then(b=>{if(closed)return b;const u=URL.createObjectURL(b);urls.push(u);const im=cards[j].querySelector('img');im.src=u;cards[j].classList.add('ready');return b})});
  const fileFor=async j=>{const b=await blobs[j];return new File([b],items[j].name,{type:'image/png'})};
  const download=async()=>{const f=await fileFor(sel),u=URL.createObjectURL(f),a=document.createElement('a');a.href=u;a.download=f.name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000)};
  const copyLink=async()=>{try{await navigator.clipboard.writeText(link);say('Link copied: '+linkLabel)}catch(e){say('Couldn’t copy here. The link is '+linkLabel)}};
  el.querySelectorAll('.wr-act').forEach(b=>b.onclick=async()=>{const a=b.dataset.a;
    try{(window.dataLayer=window.dataLayer||[]).push({event:'wrapped_share_click',format:items[sel].name,action:a})}catch(e){}
    if(a==='share'){let copied=false;if(link&&navigator.clipboard)navigator.clipboard.writeText(link).then(()=>{copied=true}).catch(()=>{});let f;try{f=await fileFor(sel)}catch(e){say('Your card isn’t ready yet. Try again in a moment.');return}
      if(navigator.canShare&&navigator.share&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f],text:caption});say(copied?'Done. Your link is copied: paste it into a link sticker and tag @mindvalley.':'Done. Remember to tag @mindvalley.')}catch(e){if(e&&e.name==='AbortError')say('Share cancelled.');else say('Sharing isn’t available here. Download your card instead'+(link?' or copy the link.':'.'))}}
      else say('Sharing isn’t available here. Download your card instead'+(link?' or copy the link.':'.'))}
    else if(a==='dl'){try{await download();say('Downloading your card. If nothing appears, press and hold the card to save it.')}catch(e){say('Couldn’t download here. Press and hold the card to save it.')}}
    else if(a==='link')copyLink()});
  return {close,_state:()=>({sel,open:!closed})};
}
