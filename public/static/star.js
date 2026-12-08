// Dancing star: the star mode of the user's dancing-star.html (drawStar, starBody, grippingHand, spring legs, boots,
// noodle arms, accents), extracted as a component. Transparent canvas: no sceneBG, no sparkler mode, no demo UI.
// Uses the source's light-background palette so its accents read on the pale Daydream slide.
// Body grain (9,000 seeded dots, same seed as the source) is rendered once to an offscreen texture.
function createDancingStar(canvas,{reduce=()=>false}={}){
  const TAU=Math.PI*2,D=6,dark=false;
  // Figure bounds in the source's 900x800 space (star + accent ring, legs, boots and shadow), cropped tight.
  const VX=186,VY=92,VW=528,VH=600;
  const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n));
  function rng(seed){return()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
  const random=rng(13579);
  const grain=Array.from({length:9000},()=>({x:random()*900,y:random()*800,r:random()*1.1+.22,a:random()*.17}));
  let g=canvas.getContext('2d');
  function stroke(path,width,color){g.strokeStyle=color;g.lineWidth=width;g.lineCap='round';g.lineJoin='round';g.stroke(path)}
  function path(s){return new Path2D(s)}
  function shape(s,fill,ink=true,width=2.3){const p=path(s);g.fillStyle=fill;g.fill(p);if(ink)stroke(p,width,'#292237')}
  function noodle(a,b,c,width=18,color='#fff0da'){let p=new Path2D();p.moveTo(...a);p.quadraticCurveTo(...b,...c);stroke(p,width+4.5,'#292237');stroke(p,width,color)}
  function starPath(x,y,r,inner=r*.46,points=5,rotation=-Math.PI/2){let p=new Path2D();for(let i=0;i<points*2;i++){let a=rotation+i*Math.PI/points,R=i%2?inner:r;let xx=x+Math.cos(a)*R,yy=y+Math.sin(a)*R;i?p.lineTo(xx,yy):p.moveTo(xx,yy)}p.closePath();return p}
  function diamond(x,y,r,color,rot=0){g.save();g.translate(x,y);g.rotate(rot);let p=path(`M 0 ${-r} Q ${r*.12} ${-r*.12} ${r} 0 Q ${r*.12} ${r*.12} 0 ${r} Q ${-r*.12} ${r*.12} ${-r} 0 Q ${-r*.12} ${-r*.12} 0 ${-r} Z`);g.fillStyle=color;g.fill(p);g.restore()}
  function boot(x,y,rot){g.save();g.translate(x,y);g.rotate(rot);shape('M -19 -26 L 16 -26 L 17 -6 Q 43 -9 43 6 Q 44 16 24 17 L -22 17 Q -31 11 -24 1 Z','#292237',false);g.restore()}
  function grippingHand(x,y,side,tilt){g.save();g.translate(x,y);g.rotate(tilt);g.scale(side,1);shape('M -10 25 Q -32 19 -33 -3 Q -36 -18 -24 -22 L 6 -23 Q 25 -21 24 -5 L 17 19 L 7 29 Z','#fff0da');for(let i=0;i<4;i++){let xx=-20+i*9,yy=-12-i*1.5;shape(`M ${xx} ${yy+12} Q ${xx-8} ${yy+4} ${xx-4} ${yy-6} Q ${xx} ${yy-11} ${xx+6} ${yy-4} L ${xx+12} ${yy+4} Q ${xx+16} ${yy+12} ${xx+9} ${yy+15} Z`,'#fff0da',true,1.6)}g.restore()}
  // The source's starBody content (fill, facets, printed grain, magenta scribble, ray lines) in body space.
  function starBodyArt(){let p=starPath(0,0,176,83);g.fillStyle='#ffc627';g.fill(p);g.save();g.clip(p);g.fillStyle='#ffe254';g.beginPath();g.moveTo(0,0);g.lineTo(0,-200);g.lineTo(-190,40);g.closePath();g.fill();g.fillStyle='#ffad24';g.beginPath();g.moveTo(0,0);g.lineTo(190,40);g.lineTo(130,200);g.lineTo(0,0);g.fill();
    for(let i=0;i<grain.length;i++){let q=grain[i],xx=(q.x-450)*.46,yy=(q.y-400)*.5;g.fillStyle=i%3===0?'#ff6c9e':i%3===1?'#fff2a6':'#b550ce';g.globalAlpha=q.a*2.4;g.beginPath();g.arc(xx,yy,q.r*1.2,0,TAU);g.fill()}
    g.globalAlpha=1;let scribble=path('M -136 37 Q -35 -42 -63 4 Q -112 98 -18 34 Q 103 -55 35 33 Q -11 94 116 24');stroke(scribble,8,'#fc73cf');g.globalAlpha=.3;for(let i=0;i<5;i++){let a=-Math.PI/2+i*TAU/5;stroke(path(`M 0 0 L ${Math.cos(a)*176} ${Math.sin(a)*176}`),1.5,'#e49927')}g.restore()}
  let body=null,bodyK=0;const BR=182;
  function bodyTexture(k){if(body&&bodyK===k)return body;const c=document.createElement('canvas');c.width=c.height=Math.ceil(2*BR*k);const prev=g;g=c.getContext('2d');g.scale(k,k);g.translate(BR,BR);starBodyArt();g=prev;body=c;bodyK=k;return c}
  function starBody(x,y,rotation,compression=0,k){g.save();g.translate(x,y);g.rotate(rotation);g.scale(1+compression*.045,1-compression*.055);g.drawImage(bodyTexture(k),-BR,-BR,2*BR,2*BR);g.restore()}
  function drawStar(t,k){let a=t*TAU/6,sway=Math.sin(a*2),bounce=Math.cos(a*4),x=450+sway*31,y=354+bounce*34+Math.sin(a*8)*4,angle=sway*.14+Math.sin(a*4)*.025;let L={x:380+sway*8,y:641-Math.max(0,sway)*18},R={x:522+sway*8,y:641-Math.max(0,-sway)*18};
    g.save();g.globalAlpha=.09;g.fillStyle=dark?'#000':'#653e62';g.beginPath();g.ellipse(450,670,128,9,0,0,TAU);g.fill();g.restore();
    function springLeg(hx,hy,fx,fy,side){const dx=fx-hx,dy=fy-hy,d=Math.min(235,Math.hypot(dx,dy)),bend=Math.sqrt(Math.max(0,118*118-d*d/4));const kx=(hx+fx)/2+side*dy/Math.hypot(dx,dy)*bend,ky=(hy+fy)/2-side*dx/Math.hypot(dx,dy)*bend;const p=new Path2D();p.moveTo(hx,hy);p.lineTo(kx,ky);p.lineTo(fx,fy);stroke(p,23.5,'#292237');stroke(p,19,'#fff0da')}
    springLeg(x-48,y+93,L.x,L.y-15,-1);springLeg(x+48,y+93,R.x,R.y-15,1);boot(L.x,L.y,-.08+sway*.08);boot(R.x,R.y,.08+sway*.08);
    const left={x:x-126*Math.cos(angle),y:y-126*Math.sin(angle)+27},right={x:x+126*Math.cos(angle),y:y+126*Math.sin(angle)+27};
    noodle([x-76,y+88],[x-155,y+144],[left.x-5,left.y+20],16);noodle([x+76,y+88],[x+155,y+144],[right.x+5,right.y+20],16);
    starBody(x,y,angle,bounce,k);grippingHand(left.x,left.y,-1,-.3+angle);grippingHand(right.x,right.y,1,.3+angle);
    for(let i=0;i<13;i++){let theta=-Math.PI+i*TAU/13,rr=207+Math.sin(a*4+i)*5,px=x+Math.cos(theta)*rr,py=y+Math.sin(theta)*rr;let pulse=.45+.55*Math.sin(a*3+i);g.save();g.globalAlpha=clamp(pulse)*.8;g.strokeStyle=i%3===0?'#fa73cf':dark?'#ffe49e':'#dfaa29';g.lineWidth=2.6;g.lineCap='round';g.beginPath();g.moveTo(px,py);g.lineTo(px+Math.cos(theta)*(7+pulse*7),py+Math.sin(theta)*(7+pulse*7));g.stroke();g.restore()}
    diamond(x-208,y-122,9,'#ff76ca',a*.08);diamond(x+198,y-98,6,'#30c6ad',-a*.1)}
  // ---- lifecycle: one loop, only while active (slide showing) and the tab is visible ----
  let raf=0,active=false,time=0,last=0,k=1,dpr=1;
  function size(){const w=canvas.clientWidth;if(!w)return false;dpr=Math.min(2,devicePixelRatio||1);const W=Math.round(w*dpr),H=Math.round(w*VH/VW*dpr);if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}k=W/VW;return true}
  function render(){g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,canvas.width,canvas.height);g.setTransform(k,0,0,k,-VX*k,-VY*k);drawStar(time,k)}
  function frame(now){raf=0;if(!active||document.hidden)return;const dt=last?Math.min((now-last)/1000,.08):0;last=now;time=(time+dt)%D;render();raf=requestAnimationFrame(frame)}
  function start(){if(!raf&&active&&!document.hidden&&!reduce()){last=0;raf=requestAnimationFrame(frame)}}
  function stop(){cancelAnimationFrame(raf);raf=0}
  const onVis=()=>{document.hidden?stop():start()},onResize=()=>{if(active&&size())render()};
  document.addEventListener('visibilitychange',onVis);addEventListener('resize',onResize);
  return {
    activate(){active=true;time=0;if(!size())return;render();start()},   // reduced motion: drawStar(0) as a still
    deactivate(){active=false;stop()},
    _state:()=>({active,running:!!raf,time,w:canvas.width,h:canvas.height})};
}
