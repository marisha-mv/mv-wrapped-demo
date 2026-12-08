// Hold-to-reveal particle sphere: a hollow cloud of fine white points, drawn procedurally on canvas.
// The sphere is the progress indicator: pressing grows its radius and lifts its light; releasing early eases it back.
// One controller per hold slide; its frame loop runs only while that slide is showing and the tab is visible.
function createOrbHold(root,{duration=1400,reduce=()=>false,onStart,onCancel,onComplete}={}){
  const srp=root.querySelector('.orb-sr'),btn=root.querySelector('.orb-btn'),cv=root.querySelector('canvas'),st=root.querySelector('.orb-status'),pct=root.querySelector('.orb-pct'),skip=root.querySelector('.orb-skip');
  const x=cv.getContext('2d'),glowEl=root.querySelector('.orb-glow');
  // Blue bloom behind the sphere: same hold value (vp) and expansion (e) as the particles. Opacity carries the feedback;
  // scale only grows when motion is allowed. Idle is barely there.
  function bloom(e){if(!glowEl)return;glowEl.style.opacity=(.1+.5*vp).toFixed(3);glowEl.style.transform=`scale(${(.82+.4*e).toFixed(3)})`}
  let css=0,dpr=1,P=null,raf=0,active=false,holding=false,done=false,t0=0,p=0,vp=0,ang=0,last=0,pid=null;
  const IDLE=.70,FULL=.93; // diameter as a share of the button box: ~215px idle, ~285px full at 390px wide
  const PAD=14,GAP=14.5;    // the canvas reaches PAD css px past the button on each side; the ring sits GAP px outside the largest sphere
  function gen(){const bx=css-2*PAD,n=Math.max(1400,Math.min(3200,Math.round(bx*bx*.034)));P=new Float32Array(n*8);
    for(let i=0;i<n;i++){const r=Math.random;
      // Uniform shell, plus a share biased to the poles so the top and bottom read densest, as in the reference.
      const y=r()<.34?(1-Math.pow(r(),2.6)*.32)*(r()<.5?-1:1):r()*2-1,th=r()*Math.PI*2,rr=Math.sqrt(Math.max(0,1-y*y));
      const o=i*8;P[o]=rr*Math.cos(th);P[o+1]=y;P[o+2]=rr*Math.sin(th);
      P[o+3]=1-Math.pow(r(),3)*.2;                  // depth into the shell (most points on the surface)
      P[o+4]=r()<.92?.55+r()*.75:1.4+r()*.5;           // point size, css px
      P[o+5]=.45+r()*.55;P[o+6]=r()*6.283;P[o+7]=.4+r()*1.2}}
  function size(){const r=cv.getBoundingClientRect();if(!r.width)return false;const d=Math.min(2,devicePixelRatio||1),w=Math.round(r.width*d);
    if(w!==cv.width||d!==dpr){dpr=d;cv.width=cv.height=w}if(Math.abs(r.width-css)>2||!P){css=r.width;gen()}return true}
  const ease=v=>1-Math.pow(1-v,3);
  function draw(t){if(!P||!cv.width)return;const Wd=cv.width,c=Wd/2,box=Wd-2*PAD*dpr,still=reduce(),e=still?0:ease(vp),R=box*(IDLE+(FULL-IDLE)*e)/2;
    bloom(e);x.clearRect(0,0,Wd,Wd);const ca=Math.cos(ang),sa=Math.sin(ang),tl=.32,ct=Math.cos(tl),stl=Math.sin(tl),glow=1+.6*vp,spread=1+1.6*e,tt=t/1000;
    const paths=Array.from({length:8},()=>new Path2D());
    for(let o=0;o<P.length;o+=8){const X=P[o],Y=P[o+1],Z=P[o+2];
      const x1=X*ca-Z*sa,z1=X*sa+Z*ca,y2=Y*ct-z1*stl,z2=Y*stl+z1*ct;
      const k=(1-(1-P[o+3])*spread)+(still?0:Math.sin(tt*P[o+7]+P[o+6])*.012*(1+e));
      const rho=Math.min(1,x1*x1+y2*y2);const a=P[o+5]*(.5+.5*(z2*.5+.5))*(.22+1.3*rho*rho)*glow;/* bright silhouette, sparse dark centre */const b=Math.min(7,(a*8)|0);if(b<1)continue;
      const s=P[o+4]*dpr;paths[b].rect(c+x1*R*k-s/2,c+y2*R*k-s/2,s,s)}
    x.fillStyle='#FBF7F0';for(let b=1;b<8;b++){x.globalAlpha=(b+.5)/8;x.fill(paths[b])}x.globalAlpha=1;
    // Progress ring: follows the sphere's current radius R (particles reach ~1.025 x R) with GAP px clear outside,
    // so it grows and contracts with the sphere. Stroke stays 2 css px. Its arc is the hold value: p while holding,
    // easing back to 0 with the sphere on early release. Reduced motion: R is the static sphere's radius.
    const rr=Math.min(R*1.025+GAP*dpr,Wd/2-2*dpr),lw=2*dpr,top=-Math.PI/2;
    x.lineWidth=lw;x.lineCap='round';x.strokeStyle='rgba(251,247,240,.15)';x.beginPath();x.arc(c,c,rr,0,Math.PI*2);x.stroke();
    if(vp>.001){x.strokeStyle='rgba(251,247,240,.9)';x.beginPath();x.arc(c,c,rr,top,top+Math.PI*2*Math.min(1,vp));x.stroke()}}
  function setStatus(){const t=done?'Revealed':holding?'Keep holding':'Press and hold to reveal';if(st.textContent!==t)st.textContent=t;
    const q=holding&&p<1?Math.floor(p*4)*25:-1,qt=q>0?`${q}%`:'';if(srp&&srp.textContent!==qt)srp.textContent=qt;
    pct.textContent=holding?` · ${Math.round(p*100)}%`:''}
  function frame(t){raf=0;if(!active||done)return;const dt=last?Math.min(64,t-last):16;last=t;
    if(holding){p=Math.min(1,(t-t0)/duration);vp=p;setStatus();if(p>=1){draw(t);finish();return}}
    else if(vp>0)vp=reduce()?0:Math.max(0,vp-dt/380);
    if(!reduce())ang+=dt*.00011;
    draw(t);
    if(holding||vp>0||!reduce())raf=requestAnimationFrame(frame);else last=0}
  function kick(){if(!raf&&active&&!done){last=0;raf=requestAnimationFrame(frame)}}
  function release(){if(pid!=null){try{btn.releasePointerCapture(pid)}catch(e){}pid=null}}
  function begin(){if(done||holding||!active)return;holding=true;t0=performance.now();p=0;root.classList.add('holding');setStatus();onStart&&onStart();kick()}
  function end(){if(!holding)return;holding=false;p=0;release();root.classList.remove('holding');setStatus();onCancel&&onCancel();kick()}
  // After a pointer hold completes the sphere disappears, so the release 'click' would land on the slide and count as
  // tap-to-next. Swallow just that one click (removed shortly after the pointer is lifted).
  function swallowClick(){const blk=e=>{e.stopPropagation();e.preventDefault()};addEventListener('click',blk,true);
    const off=()=>setTimeout(()=>removeEventListener('click',blk,true),350);addEventListener('pointerup',off,{capture:true,once:true});addEventListener('pointercancel',off,{capture:true,once:true})}
  function finish(){if(done)return;if(pid!=null)swallowClick();holding=false;done=true;p=1;release();root.classList.remove('holding');setStatus();cancelAnimationFrame(raf);raf=0;onComplete&&onComplete()}
  // Pointer: capture so the hold survives small finger drift; leaving the sphere, cancel or losing capture ends it.
  btn.addEventListener('pointerdown',e=>{e.stopPropagation();if(e.pointerType==='mouse'&&e.button!==0)return;e.preventDefault();if(holding)return;
    pid=e.pointerId;try{btn.setPointerCapture(pid)}catch(err){}begin()});
  btn.addEventListener('pointerup',e=>{e.stopPropagation();if(e.pointerId===pid)end()});
  btn.addEventListener('pointercancel',e=>{if(e.pointerId===pid)end()});
  btn.addEventListener('lostpointercapture',e=>{if(e.pointerId===pid){pid=null;end()}});
  btn.addEventListener('pointermove',e=>{if(e.pointerId!==pid||!holding)return;const r=btn.getBoundingClientRect();
    if(Math.hypot(e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2)>r.width*.75)end()});
  btn.addEventListener('click',e=>e.stopPropagation()); // never tap-to-next from the sphere
  btn.addEventListener('contextmenu',e=>e.preventDefault());
  // Keyboard: Space or Enter held down; key repeats are ignored.
  btn.addEventListener('keydown',e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();e.stopPropagation();if(!e.repeat)begin()}});
  btn.addEventListener('keyup',e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();e.stopPropagation();end()}});
  btn.addEventListener('blur',end);
  skip.addEventListener('pointerdown',e=>e.stopPropagation());
  skip.addEventListener('click',e=>{e.stopPropagation();if(active)finish()});
  const onBlur=()=>end(),onVis=()=>{if(document.hidden){end();cancelAnimationFrame(raf);raf=0}else kick()},onResize=()=>{if(active&&size())draw(performance.now())};
  addEventListener('blur',onBlur);document.addEventListener('visibilitychange',onVis);addEventListener('resize',onResize);
  setStatus();
  return {
    activate(){if(done)return;active=true;size();draw(performance.now());kick()},
    deactivate(){end();active=false;vp=0;bloom(0);cancelAnimationFrame(raf);raf=0},
    destroy(){this.deactivate();done=true;removeEventListener('blur',onBlur);document.removeEventListener('visibilitychange',onVis);removeEventListener('resize',onResize)},
    _state:()=>({active,holding,done,p,vp,raf:!!raf,n:P?P.length/8:0})};
}
