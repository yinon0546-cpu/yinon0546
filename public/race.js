// מרוץ מכשולים על קנבס. onEnd מקבל זמן, עונשין ועצמות
const TRACKS=[{id:'garden',name:'גינה שכונתית',v:235,n:12,hit:.42},{id:'park',name:'פארק העיר',v:275,n:17,hit:.3},{id:'champ',name:'מסלול אלופים',v:320,n:23,hit:.18}];
function makeCourse(t){
  const K=['hurdle','tunnel','water','ring','hurdle','cone'],o=[],b=[];let x=650;
  for(let i=0;i<t.n;i++){const k=i<4?K[i]:K[Math.floor(Math.random()*6)],w={hurdle:18,tunnel:150,water:92,ring:12,cone:26}[k];o.push({k,x,w});
    b.push({x:x+w+t.v*.75,y:Math.random()<.5?18:72});x+=w+t.v*(1.45+Math.random()*.5)}
  return{o,b,L:x+150};
}
function raceSim(t){
  const c=makeCourse(t);let hits=0,bb=0;c.o.forEach(()=>{if(Math.random()<t.hit)hits++});c.b.forEach(()=>{if(Math.random()<.4)bb++});
  const raw=c.L/t.v*1.02+hits*.36;
  return{t,c,x:0,y:0,vy:0,duck:false,time:0,pen:0,bones:0,slow:0,done:false,flash:0,bot:{raw,total:raw+hits-bb*.2,hits},
    jump(){if(this.y<=0&&!this.done){this.vy=440;return true}},
    step(d){if(this.done)return;this.time+=d;if(this.slow>0)this.slow-=d;if(this.flash>0)this.flash-=d;
      this.x+=t.v*(this.slow>0?.4:1)*d;
      if(this.vy||this.y>0){this.y+=this.vy*d;this.vy-=1180*d;if(this.y<=0){this.y=0;this.vy=0}}
      for(const o of c.o){if(o.hit||this.x+22<o.x||this.x-22>o.x+o.w)continue;
        const bad=o.k==='tunnel'?(!this.duck||this.y>4):o.k==='water'?(this.x>o.x+4&&this.x<o.x+o.w-4&&this.y<=0):o.k==='ring'?this.y<20:this.y<(o.k==='cone'?12:20);
        if(bad&&Math.abs(this.x-(o.x+o.w/2))<o.w/2+(o.k==='tunnel'?0:6)){o.hit=1;this.pen++;this.slow=.6;this.flash=.8;this.onHit&&this.onHit()}}
      for(const b of c.b)if(!b.got&&Math.abs(b.x-this.x)<26&&Math.abs(b.y-this.y-14)<40){b.got=1;this.bones++;this.onBone&&this.onBone()}
      if(this.x>=c.L)this.done=true;},
    total(){return Math.max(0,this.time+this.pen-this.bones*.2)}};
}
const LOOK=()=>document.documentElement.dataset.look==='green';
// ---------- ציור: שכבות נוף מרונדרות בעומק, כלבים רצים, חלקיקים
const RI={};function rimg(n){if(!RI[n]){RI[n]=new Image;RI[n].src=n}return RI[n]}
const ok=i=>i.complete&&i.naturalWidth;
const RS={get sky(){return LOOK()?'premium/race-sky.webp':'scene/sky.webp'},trees:'scene/trees.webp',fence:'scene/fence.webp',track:'scene/track.webp',fore:'scene/fore.webp',hurdle:'scene/hurdle.webp',cone:'scene/cone.webp',ring:'scene/ring.webp',tunnel:'scene/tunnel.webp',bone:'scene/bone.webp'};
const raceLoad=(...d)=>{Object.values(RS).forEach(rimg);d.forEach(x=>rimg(`runs/${BI[x.breed]??4}-${CI[x.coat]??2}.webp`))};
function drawRaceDog(g,x,y,co,fr,w){const i=rimg(`runs/${BI[co.breed]??4}-${CI[co.coat]??2}.webp`);if(!ok(i))return;const h=w*.8;const X0=x-w*.52,Y0=y-h*.872;g.drawImage(i,fr*300,0,300,240,X0,Y0,w,h);
  // הפנים מהתמונה של הלקוח, על הגוף הרץ
  if(co.photo&&!co.cartoon){const p=rimg(co.photo);if(ok(p)){const r=w*.2,hx=X0+w*(fr===8?.84:.8),hy=Y0+h*(fr>8?.44:fr===8?.2:.24)+Math.sin(fr*1.6)*1.2;g.save();g.beginPath();g.arc(hx,hy,r+2.6,0,7);g.fillStyle='#f3d487';g.fill();g.lineWidth=1;g.strokeStyle='#7a5518';g.stroke();g.beginPath();g.arc(hx,hy,r,0,7);g.clip();g.drawImage(p,hx-r,hy-r,r*2,r*2);g.restore()}}}
function strip(g,i,off,y,w,h,W){if(!ok(i))return;let x=-(((off%w)+w)%w);for(;x<W;x+=w)g.drawImage(i,x,y,w+.6,h)}
function drawRace(cv,R,me,opp){
  const g=cv.getContext('2d'),W=cv.width/cv._r,H=cv.height/cv._r,G=H-86,cx=W*.27,off=R.x-cx,X=q=>q-off,I=k=>rimg(RS[k]),dt=Math.min(.05,Math.max(0,R.time-(R._t??R.time)));R._t=R.time;
  const P=R._p||(R._p=[]),air=R.y>0,sh=R.flash>.45?(R.flash-.45)*14:0;
  g.setTransform(cv._r,0,0,cv._r,0,0);g.save();if(sh)g.translate(Math.sin(R.time*90)*sh,Math.cos(R.time*70)*sh*.6);
  const zy=Math.min(18,R.y*.16);
  if(ok(I('sky'))){const sw=(H+30)*1100/620;g.drawImage(I('sky'),-Math.min(sw-W,R.x/R.c.L*(sw-W)),-14+zy*.25,sw,H+30)}else{g.fillStyle='#d9a566';g.fillRect(0,0,W,H)}
  strip(g,I('trees'),off*.28,G-196+zy*.45,900,210,W);
  strip(g,I('fence'),off*.72,G-66+zy*.8,600,95,W);
  strip(g,I('track'),off,G+4+zy,600,H-G,W);
  const gy=G+zy;
  // Decorative agility-lane markings, projected onto the track; no collision data.
  g.save();
  g.lineWidth=1.4;g.strokeStyle='rgba(255,239,194,.46)';g.setLineDash([25,26]);g.lineDashOffset=-off;
  g.beginPath();g.moveTo(-30,gy+62);g.lineTo(W+30,gy+62);g.stroke();
  g.setLineDash([]);g.lineWidth=1;g.strokeStyle='rgba(92,54,19,.38)';
  g.beginPath();g.moveTo(0,gy+65);g.lineTo(W,gy+65);g.stroke();g.restore();
  const bp=Math.min(R.c.L+60,R.time/R.bot.raw*R.c.L),shadow=(x,y,w,a)=>{const q=g.createRadialGradient(x,0,2,x,0,w);q.addColorStop(0,`rgba(40,18,5,${a})`);q.addColorStop(1,'rgba(40,18,5,0)');g.save();g.translate(0,y);g.scale(1,.2);g.fillStyle=q;g.fillRect(x-w,-w,w*2,w*2);g.restore()};
  const run=t=>Math.floor(t*17)%8,bx=X(bp);if(bx>-120&&bx<W+120){shadow(bx,gy+12,46,.5);drawRaceDog(g,bx,gy+13,opp,R.done?0:run(R.time+.2),108)}
  const front=[];
  for(const o of R.c.o){const x=X(o.x);if(x>W+60||x+o.w<-90)continue;const m=x+o.w/2,D=(k,w,h,dy=0)=>{const i=I(k);if(!ok(i))return;g.save();if(o.hit){o._a=Math.min(1,(o._a||0)+dt*5);g.translate(m,gy+30);g.rotate(o._a*(k==='tunnel'?0:.9));g.translate(-m,-gy-30)}g.drawImage(i,m-w/2,gy+34+dy-h,w,h);g.restore()};
    if(o.k==='hurdle')D('hurdle',74,74,4);
    if(o.k==='cone')D('cone',58,58,4);
    if(o.k==='ring')D('ring',104,135,6);
    if(o.k==='water'){g.save();const q=g.createLinearGradient(0,gy+12,0,gy+38);q.addColorStop(0,'#e9b27a');q.addColorStop(.4,'#7fa6c9');q.addColorStop(1,'#2c5a86');g.beginPath();g.ellipse(m,gy+25,o.w/2+8,13,0,0,7);g.fillStyle='#5b3517';g.fill();g.beginPath();g.ellipse(m,gy+26,o.w/2+3,10.5,0,0,7);g.fillStyle=q;g.fill();g.clip();g.lineWidth=1.2;for(let i=0;i<5;i++){const t=(R.time*.7+i*.37)%1;g.strokeStyle=`rgba(255,240,215,${.55*(1-t)})`;g.beginPath();g.ellipse(m+(i-2)*17,gy+25+(i%2)*3,4+t*18,1.5+t*4,0,0,7);g.stroke()}g.restore()}
    if(o.k==='tunnel')front.push(()=>D('tunnel',o.w*1.22,o.w*1.22*200/460,10))}
  for(const b of R.c.b){const x=X(b.x);if(b.got){if(!b._s){b._s=1;for(let i=0;i<14;i++){const a=i*.45;P.push({x:R.x+10,y:-b.y-6,vx:Math.cos(a)*120,vy:Math.sin(a)*120,l:.55,L:.55,r:3,c:'255,220,120',g:60})}}continue}if(x<-30||x>W+30)continue;const i=I('bone'),y=gy-b.y+2+Math.sin(R.time*4+b.x)*4,s=Math.cos(R.time*3+b.x);g.save();g.translate(x,y);const q=g.createRadialGradient(0,0,2,0,0,28);q.addColorStop(0,'rgba(255,225,130,.75)');q.addColorStop(1,'rgba(255,225,130,0)');g.fillStyle=q;g.fillRect(-28,-28,56,56);g.scale(.45+.55*Math.abs(s),1);if(ok(i))g.drawImage(i,-23,-23,46,46);g.restore()}
  // Finish arch is painted at the exact existing finish position.
  const fx=X(R.c.L);if(fx<W+80){
    g.save();const metal=g.createLinearGradient(fx-5,0,fx+8,0);metal.addColorStop(0,'#9a642a');metal.addColorStop(.42,'#fff0ac');metal.addColorStop(1,'#b78335');
    g.fillStyle=metal;g.fillRect(fx-5,gy-126,8,156);g.fillRect(fx+54,gy-126,8,156);
    g.fillStyle=LOOK()?'#183a28':'#2a1c0c';g.beginPath();g.roundRect(fx-10,gy-137,77,30,6);g.fill();
    g.strokeStyle='#f6d38a';g.lineWidth=1.4;g.stroke();g.fillStyle='#ffedbd';g.textAlign='center';g.font='bold 12px Arial';g.fillText('סיום',fx+28,gy-125);
    for(let i=0;i<10;i++)for(let j=0;j<2;j++){g.fillStyle=(i+j)%2?'#fff9e8':'#17271b';g.fillRect(fx-1+i*6,gy-119+j*6,6,6)}
    g.restore()
  }
  // כלב השחקן
  const low=R.duck&&!air,fr=low?9+Math.floor(R.time*11)%3:air?8:run(R.time);
  if(!R.done&&dt){if(!air&&Math.random()<.6)P.push({x:R.x-30,y:20,vx:-30-Math.random()*50,vy:-20-Math.random()*45,l:.5,L:.5,r:4+Math.random()*5,c:'214,170,115',g:40});if(R._a&&!air)for(let i=0;i<12;i++)P.push({x:R.x+(Math.random()-.5)*50,y:24,vx:(Math.random()-.5)*170,vy:-30-Math.random()*60,l:.55,L:.55,r:5+Math.random()*5,c:'220,178,122',g:60});for(const o of R.c.o)if(o.hit&&!o._b){o._b=1;for(let i=0;i<16;i++)P.push({x:R.x+20,y:-10,vx:(Math.random()-.3)*220,vy:-Math.random()*200,l:.6,L:.6,r:3,c:o.k==='water'?'170,215,245':'255,190,120',g:420})}}R._a=air;
  shadow(cx,gy+25,58-R.y*.25,.62-R.y*.004);
  g.save();g.translate(cx,gy+27-R.y);if(air)g.rotate(-Math.max(-.32,Math.min(.32,R.vy/1250)));if(R.flash>0&&Math.floor(R.flash*12)%2)g.globalAlpha=.45;drawRaceDog(g,0,0,me,fr,142);g.restore();
  front.forEach(f=>f());
  for(let i=P.length;i--;){const p=P[i];p.l-=dt;if(p.l<=0){P.splice(i,1);continue}p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=p.g*dt;const a=p.l/p.L;g.fillStyle=`rgba(${p.c},${a*.7})`;g.beginPath();g.arc(X(p.x),gy+p.y,p.r*(1.6-a*.6),0,7);g.fill()}
  strip(g,I('fore'),off*1.55,H-58+zy*1.4,700,95,W);
  g.restore();
  // אור שמש, הצללה בקצוות וקווי מהירות
  let q=g.createRadialGradient(W*.72,H*.3,10,W*.72,H*.3,W*.8);q.addColorStop(0,'rgba(255,205,120,.38)');q.addColorStop(1,'rgba(255,170,80,0)');g.fillStyle=q;g.fillRect(0,0,W,H);
  q=g.createRadialGradient(W/2,H/2,H*.45,W/2,H/2,W*.85);q.addColorStop(0,'rgba(20,8,0,0)');q.addColorStop(1,'rgba(20,8,0,.55)');g.fillStyle=q;g.fillRect(0,0,W,H);
  if(R.slow<=0&&R.time>1&&!R.done){g.strokeStyle='rgba(255,245,220,.22)';g.lineWidth=1.5;g.beginPath();for(let i=0;i<6;i++){const x=W-((R.x*2.6+i*197)%(W+160)),y=40+(i*71)%(H-150);g.moveTo(x,y);g.lineTo(x+60,y)}g.stroke()}
  // HUD: two readable progress tracks, based on the same existing positions.
  g.save();
  if(R.flash>0){const edge=g.createRadialGradient(W/2,H/2,H*.25,W/2,H/2,W*.7);
    edge.addColorStop(0,'rgba(255,92,58,0)');edge.addColorStop(1,'rgba(178,37,18,'+Math.min(.38,R.flash*.45)+')');
    g.fillStyle=edge;g.fillRect(0,0,W,H);
  }
  g.fillStyle=LOOK()?'#142b21ed':'#1b130aed';g.strokeStyle='#f1d09b9c';g.lineWidth=1;g.beginPath();g.roundRect(11,10,W-22,47,10);g.fill();g.stroke();
  const xa=28,xb=W-87,L=v=>xa+Math.max(0,xb-xa)*Math.max(0,Math.min(1,v/R.c.L));
  const lane=(y,value,label,col)=>{
    g.textAlign='right';g.direction='rtl';g.font='bold 12px Arial';g.fillStyle='#fff2d5';g.fillText(label,W-22,y+4,52);
    g.lineCap='round';g.lineWidth=7;g.strokeStyle='#050e0ac9';g.beginPath();g.moveTo(xa,y);g.lineTo(xb,y);g.stroke();
    const grad=g.createLinearGradient(xa,0,xb,0);grad.addColorStop(0,col);grad.addColorStop(1,'#fff3cb');
    g.strokeStyle=grad;g.lineWidth=5;g.beginPath();g.moveTo(xa,y);g.lineTo(L(value),y);g.stroke();
    g.fillStyle=col;g.strokeStyle='#fff3d4';g.lineWidth=1.3;g.beginPath();g.arc(L(value),y,5.3,0,Math.PI*2);g.fill();g.stroke();
  };
  lane(25,R.x,me.name||'אתם','#e3b661');
  lane(43,bp,'רקס','#b3d7ca');
  g.restore();
}
