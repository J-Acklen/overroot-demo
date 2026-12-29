// A small stand-in for the game: the class's attacks against a few targets.
// CLASS comes from the page, with the numbers of the game's classes.gd.
{
// --- Firing range -------------------------------------------------------
const c=CLASS,FOE=[[20,0],[-14,-12],[-14,12]],$=i=>document.getElementById(i),cv=$('range'),g=cv.getContext('2d'),R=Math.random,TAU=Math.PI*2,still=matchMedia('(prefers-reduced-motion: reduce)').matches;
const BLUE='#6aa8ff',RED='#ff7a5c',CY='#26d9ff',MINT='#4dffad';
let W=900,H=340,t=0,last=0,auto=!still,idle=0,P,E,B,F,Z,held={},mouse={x:600,y:170},say='';
const fit=()=>{const r=cv.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);W=Math.max(r.width/1.35,350);H=r.height*W/r.width;cv.width=r.width*d;cv.height=r.height*d;g.setTransform(cv.width/W,0,0,cv.height/H,0,0)};
function reset(){P={x:W*.14,y:H/2,a:0,ammo:c.m1.mag,fire:0,rel:0,m2:0,sig:0,spin:0,swing:0,still:0,over:0,block:0,brace:0,scope:0,dash:0,shield:0,hurt:0,kick:0,bat:c.m2.bat||0,brel:0,pulse:0};
 E=[.5,.7,.86].map((f,i)=>({x:W*f,y:H*(.5+[0,-.27,.25][i]),x0:W*f,y0:H*(.5+[0,-.27,.25][i]),hp:100,dead:0,jam:0,slow:0,flash:0,vx:0,vy:0,touch:0,cd:1+i}));
 if(c.id=='medic')for(const [f,h,hp] of [[.3,.76,35],[.33,.24,70]])E.push({x:W*f,y:H*h,x0:W*f,y0:H*h,hp,ally:1,dead:0,jam:0,slow:0,flash:0,vx:0,vy:0,touch:0,tmp:0,cd:hp/50});
 B=[];F=[];Z=[];say=''}
const foe=()=>E.filter(e=>!e.dead&&!e.ally).sort((a,b)=>dist(a,P)-dist(b,P))[0],dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const px=(x,y,n,col,v=90)=>{for(let i=0;i<n;i++){const a=R()*TAU,s=R()*v;F.push({k:'px',x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,l:.45,m:.45,s:2+R()*3|0,col})}};
const txt=(x,y,s,col='#fff')=>F.push({k:'t',x:x+(typeof s=='number'?R()*30-15:0),y:y-(typeof s=='number'?R()*14:0),s,vx:0,vy:-28,l:.8,m:.8,col});
function hurt(e,d,push=0,ang=0){if(e.dead||e.ally)return;e.hp-=d;e.flash=.1;e.vx+=Math.cos(ang)*push*6;e.vy+=Math.sin(ang)*push*6;if(d>=1)txt(e.x,e.y-24,Math.round(d));px(e.x,e.y,4,RED);if(e.hp<=0){e.dead=1.6;px(e.x,e.y,22,RED,190);if(c.id=='heavy'||1)say=''}}
const boom=(x,y,r,d)=>{F.push({k:'ring',x,y,r,l:.35,m:.35,col:'#fff'});px(x,y,16,BLUE,200);for(const e of E)if(Math.hypot(e.x-x,e.y-y)<r+12)hurt(e,d,14,Math.atan2(e.y-y,e.x-x))};
const shot=(a,o={})=>B.push(Object.assign({x:P.x+Math.cos(a)*24,y:P.y+Math.sin(a)*24,a,v:c.m1.v,d:c.m1.dmg,go:c.m1.range,n:0},o));
const ready=()=>P.fire<=0&&P.rel<=0;
function spend(n=1){if(P.over>0||!c.m1.mag)return;P.ammo-=n;if(P.ammo<=0){P.ammo=0;P.rel=c.m1.rel}}
function m1(){const m=c.m1,k=m.kind;
 if(!ready())return;
 if(k=='spin'){P.spin=Math.min(1,P.spin);P.fire=m.cd0-(m.cd0-m.cd)*P.spin}else P.fire=m.cd/(P.over>0?2:1);
 if(k=='sword'){P.swing=.24;P.side=-(P.side||1);for(const e of E){const q=Math.atan2(e.y-P.y,e.x-P.x);if(dist(e,P)<m.range+16&&Math.cos(q-P.a)>.55)hurt(e,m.dmg,50,q)}return}
 if(k=='lob'){const d=Math.min(m.range,P.aimd||200);B.push({lob:1,x:P.x,y:P.y,sx:P.x,sy:P.y,tx:P.x+Math.cos(P.a)*d,ty:P.y+Math.sin(P.a)*d,f:0,T:Math.max(.3,d/m.v),fuse:.6});spend();return}
 for(let i=0;i<m.num;i++)shot(P.a+(R()*2-1)*(P.brace>0?c.m2.spread:m.spread)*Math.PI/180,{bit:c.id=='hacker'?(R()<.5?'0':'1'):0});P.kick=.08;spend()}
function m2(down){const m=c.m2,k=m.kind;if(k=='block'){if(P.m2<=0&&P.block<=0){P.block=1.5;P.m2=m.cd+1.5}return}if(k=='scope'){P.scope=.15;return}if(k=='stance'){P.brace=.15;return}if(k=='heal'){heal(P.dt);return}
 if(k=='sticky'){if(!down)return;const s=Z.find(z=>z.k=='sticky');if(s){if(s.age<.25)return;Z.splice(Z.indexOf(s),1);boom(s.x,s.y,90,m.dmg);P.m2=m.cd;return}}
 if(P.m2>0)return;
 if(k=='slug'){if(!ready())return;P.fire=m.cd;shot(P.a,{go:m.range,d:m.dmg,big:1});spend();return}
 if(k=='burst'){if(P.rel>0||P.ammo<3)return;P.q=3;P.qt=0;spend(3)}
 if(k=='jam'){const e=foe();if(!e||dist(e,P)>m.range)return;e.jam=3;txt(e.x,e.y-34,'JAMMED',CY);F.push({k:'bolt',x:P.x,y:P.y,e,l:.35,m:.35})}
 if(k=='wall')Z=Z.filter(z=>z.k!='wall'),Z.push({k:'wall',x:P.x+Math.cos(P.a)*60,y:P.y+Math.sin(P.a)*60,a:P.a,age:0,life:20,hp:100});
 if(k=='sticky')Z.push({k:'sticky',sx:P.x,sy:P.y,x:P.x+Math.cos(P.a)*120,y:P.y+Math.sin(P.a)*120,age:0,life:99});
 if(k=='mine'){const l=Z.filter(z=>z.k=='mine');if(l.length>=3)Z.splice(Z.indexOf(l[0]),1);Z.push({k:'mine',x:P.x+Math.cos(P.a)*(auto?Math.min(150,P.aimd-10):40),y:P.y+Math.sin(P.a)*(auto?Math.min(150,P.aimd-10):40),age:0,life:99})}
 if(k!='sticky')P.m2=m.cd}
// The beam picks the most hurt teammate, and only switches to someone clearly worse off.
function heal(dt){if(P.brel>0)return;const l=E.filter(e=>e.ally&&!e.dead&&dist(e,P)<c.m2.range&&(e.hp<99.5||e==P.beam)).sort((a,b)=>a.hp-b.hp);let b=l[0];if(P.old&&l.includes(P.old)&&P.old.hp<b.hp+10&&P.old.hp<100)b=P.old;if(!b)return;
 P.beam=P.old=b;b.hp=Math.min(100,b.hp+c.m2.heal*dt);P.bat-=dt;if(P.bat<=0){P.bat=0;P.brel=c.m2.rel}}
function sig(){const s=c.sig;if(!s)return;const k=s.kind;
 if(k=='turret'){const z=Z.find(z=>z.k=='turret');if(z){if(z.age>.4){z.life=0;P.sig=s.cd}return}if(P.sig>0)return;Z.push({k:'turret',x:P.x+Math.cos(P.a+.7)*55,y:P.y+Math.sin(P.a+.7)*55,age:0,life:1e9,cd:.6,a:0,hp:s.hp});return}if(P.sig>0||s.passive){if(s.passive)say=k=='phase'?'Phase: stand still and hold fire':'Firewall: charges while you use the terminal';if(k=='firewall'&&P.sig<=0){P.shield=60;P.sig=s.cd}return}P.sig=s.cd;
 if(k=='medoc'){const m=auto?P:mouse,b=E.filter(e=>e.ally&&dist(e,P)<s.range).sort((a,b)=>dist(a,m)-dist(b,m))[0];if(!b){P.sig=0;say='Overclock: no teammate in range';return}say='';P.oc={e:b,t:8};b.tmp=40;txt(b.x,b.y-34,'OVERCLOCKED','#fff')}
 if(k=='dash'){P.dash=.2;P.da=P.a;P.hit=new Set()}
 if(k=='jump'){const w=P.mx||P.my;P.jx=(w?P.mx:-Math.cos(P.a))*800;P.jy=(w?P.my:-Math.sin(P.a))*800;P.j=.2;F.push({k:'ring',x:P.x,y:P.y,r:90,l:.35,m:.35,col:'#fff'});px(P.x,P.y,20,'#fff',200);for(const e of E)if(dist(e,P)<90)hurt(e,0,70,Math.atan2(e.y-P.y,e.x-P.x))}
 if(k=='bulwark')P.bul=6;
 if(k=='strike')for(let i=0;i<5;i++)Z.push({k:'bomb',x:P.x+Math.cos(P.a)*(90+i*72),y:P.y+Math.sin(P.a)*(90+i*72),age:-i*.16,life:.7});
 if(k=='field'){const d=Math.min(P.aimd||200,320);Z.push({k:'field',x:P.x+Math.cos(P.a)*d,y:P.y+Math.sin(P.a)*d,age:0,life:8})}}
function step(dt){t+=dt;
 const e=foe();let mvx=0,mvy=0,f1=held.m1,f2=held.m2;P.dt=dt;
 if(auto&&e){const d=dist(e,P),want=c.m1.kind=='sword'?46:Math.min(c.m1.range*.62,W*.42);P.a+=Math.atan2(Math.sin(Math.atan2(e.y-P.y,e.x-P.x)-P.a),Math.cos(Math.atan2(e.y-P.y,e.x-P.x)-P.a))*Math.min(1,dt*9);P.aimd=d;
  const hide=c.sig&&c.sig.kind=='phase'&&t%11>7;if(!hide){if(Math.abs(d-want)>16){const s=Math.sign(d-want);mvx=(e.x-P.x)/d*s;mvy=(e.y-P.y)/d*s}f1=d<c.m1.range+(c.m1.kind=='sword'?10:0)}
  if(c.id=='medic'){const a=E.filter(q=>q.ally).sort((a,b)=>a.hp-b.hp)[0];if(dist(a,P)>150){const q=Math.atan2(a.y-P.y,a.x-P.x);mvx=Math.cos(q);mvy=Math.sin(q)}else mvx=mvy=0}
  f2=c.m2.kind=='scope'?t%7<1.6:c.m2.kind=='stance'?t%8<4:c.m2.kind=='heal'?t%9<5.5:t%6<.1;if(c.m2.kind=='sticky')f2=t%6<.05||(t%6>1.2&&t%6<1.25);const p=Math.floor((t+6)/9);if(p!=P.pulse){P.pulse=p;if(c.sig&&c.sig.kind!='phase'&&!Z.some(z=>z.k=='turret'))sig()}}
 else if(!auto){P.a=Math.atan2(mouse.y-P.y,mouse.x-P.x);P.aimd=Math.hypot(mouse.x-P.x,mouse.y-P.y);mvx=(held.d?1:0)-(held.a?1:0);mvy=(held.s?1:0)-(held.w?1:0);const l=Math.hypot(mvx,mvy)||1;mvx/=l;mvy/=l;idle+=dt;if(idle>9&&!still){auto=true}}
 for(const k of['fire','rel','m2','sig','brel','swing','over','block','scope','brace','dash','hurt','kick','j','bul'])if(P[k]>0){P[k]-=dt;if(k=='rel'&&P.rel<=0)P.ammo=c.m1.mag;if(k=='brel'&&P.brel<=0)P.bat=c.m2.bat}
 P.beam=null;P.spin=Math.max(0,Math.min(1,P.spin+(f1?dt/2:-dt/1.2)));
 if(f2){m2(!P.f2);if(!P.beam&&c.m2.kind=='heal')P.old=null}P.f2=f2;if(c.m2.kind=='heal'&&!f2&&P.brel<=0)P.bat=Math.min(c.m2.bat,P.bat+dt*c.m2.bat/c.m2.rel);
 if(f1&&!(P.block>0)){m1();P.still=0}
 if(P.oc){P.oc.t-=dt;if(P.oc.t<=0||dist(P.oc.e,P)>c.sig.range){P.oc.e.tmp=0;P.oc=null}}
 if(P.q>0){P.qt-=dt;if(P.qt<=0){shot(P.a,{d:c.m2.dmg});P.qt=.1;P.q--}}
 const sp=c.spd*(P.block>0?.5:P.scope>0?.4:P.brace>0?.5:1);P.mx=mvx;P.my=mvy;if(mvx||mvy)P.still=0;else P.still+=dt;
 P.x+=mvx*sp*dt;P.y+=mvy*sp*dt;if(P.j>0){P.x+=P.jx*dt;P.y+=P.jy*dt}
 if(P.dash>0){P.x+=Math.cos(P.da)*c.sig.dash*5*dt;P.y+=Math.sin(P.da)*c.sig.dash*5*dt;F.push({k:'ghost',x:P.x,y:P.y,a:P.da,l:.25,m:.25});for(const q of E)if(dist(q,P)<34&&!P.hit.has(q)){P.hit.add(q);hurt(q,c.sig.dmg,10,P.da)}}
 P.x=Math.max(24,Math.min(W-24,P.x));P.y=Math.max(24,Math.min(H-24,P.y));P.ph=c.sig&&c.sig.kind=='phase'&&P.still>2;
 for(const q of E){if(q.dead>0){q.dead-=dt;if(q.dead<=0){q.dead=0;q.hp=q.ally?40:100;q.x=q.x0;q.y=q.y0}continue}
  q.flash-=dt;q.jam-=dt;q.touch-=dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.vx*=Math.exp(-dt*7);q.vy*=Math.exp(-dt*7);const s=Z.some(z=>z.k=='field'&&Math.hypot(z.x-q.x,z.y-q.y)<c.sig.r)?.6:1;q.slow=s<1;
  q.x+=(q.x0+Math.sin(t*.7+q.y0)*22-q.x)*dt*1.1*s;q.y+=(q.y0+Math.cos(t*.9+q.x0)*26-q.y)*dt*1.1*s;q.x=Math.max(20,Math.min(W-20,q.x));q.y=Math.max(20,Math.min(H-20,q.y));
  if(q.ally){const o=P.oc&&P.oc.e==q;if(o&&q.tmp>0)q.tmp-=2.5*dt;else q.hp=Math.max(25,q.hp-2.5*dt);q.cd-=dt;if(q.cd<=0){q.cd=1.5/(o?1.4:1);const w=E.filter(z=>!z.ally&&!z.dead).sort((a,b)=>dist(a,q)-dist(b,q))[0];if(w)B.push({x:q.x,y:q.y,a:Math.atan2(w.y-q.y,w.x-q.x),v:260,go:520,d:10})}continue}
  if(c.id=='melee'&&dist(q,P)<32&&q.touch<=0){q.touch=1;hurt(q,c.contact,20,Math.atan2(q.y-P.y,q.x-P.x))}
  q.cd-=dt;if(['melee','heavy','hacker','engineer'].includes(c.id)&&q.cd<=0&&q.jam<=0){q.cd=2.6;const T=[P,...Z.filter(z=>z.k=='turret')].sort((a,b)=>dist(a,q)-dist(b,q))[0],a=Math.atan2(T.y-q.y,T.x-q.x);B.push({x:q.x,y:q.y,a,v:260,go:520,foe:1,d:15})}}
 for(const b of B){if(b.lob){b.f+=dt/b.T;if(b.f>=1){b.f=1;b.fuse-=dt;if(b.fuse<=0){b.x=b.tx;b.y=b.ty;boom(b.tx,b.ty,72,c.m1.dmg);b.go=0}}b.x=b.sx+(b.tx-b.sx)*b.f;b.y=b.sy+(b.ty-b.sy)*b.f;continue}
  const s=b.v*dt;b.x+=Math.cos(b.a)*s;b.y+=Math.sin(b.a)*s;b.go-=s;if(b.go<=0)px(b.x,b.y,2,b.foe?RED:BLUE,30);
  if(b.foe){for(const z of Z)if(z.k=='wall'&&Math.hypot(z.x-b.x,z.y-b.y)<44){b.go=0;px(b.x,b.y,5,CY);z.hp-=15}
   for(const z of Z)if(z.k=='turret'&&b.go>0&&Math.hypot(z.x-b.x,z.y-b.y)<18){b.go=0;z.hp-=15;px(b.x,b.y,6,BLUE);if(z.hp<=0){z.life=0;P.sig=c.sig.cd;px(z.x,z.y,26,BLUE,200);txt(z.x,z.y-26,'TURRET LOST')}}
   if(b.go>0&&Math.hypot(b.x-P.x,b.y-P.y)<(P.block>0||P.bul>0?36:18)){b.go=0;const front=Math.cos(b.a-P.a)<0;if((P.block>0||P.bul>0)&&front){px(b.x,b.y,9,'#fff',160);txt(P.x,P.y-30,'BLOCKED',CY)}else if(P.shield>0){P.shield-=15;px(b.x,b.y,8,MINT)}else{P.hurt=.1;P.still=0}}}
  else for(const q of E)if(!q.dead&&!q.ally&&b.go>0&&Math.hypot(q.x-b.x,q.y-b.y)<17){hurt(q,b.d,b.big&&c.id=='shotgun'?10:3,b.a);b.go=0}}
 B=B.filter(b=>b.go!==0&&!(b.go<0));
 for(const z of Z){z.age+=dt;if(z.k=='mine'){for(const q of E)if(!q.dead&&z.age>.5&&Math.hypot(q.x-z.x,q.y-z.y)<38){z.life=0;boom(z.x,z.y,60,c.m2.dmg);break}}
  if(z.k=='bomb'&&z.age>.6&&!z.done){z.done=1;z.life=0;boom(z.x,z.y,60,c.sig.dmg)}if(z.k=='wall'&&z.hp<=0)z.life=0;
  if(z.k=='turret'){z.cd-=dt;const q=E.filter(q=>!q.dead).sort((a,b)=>dist(a,z)-dist(b,z))[0];if(q){z.a=Math.atan2(q.y-z.y,q.x-z.x);if(z.cd<=0&&dist(q,z)<230){z.cd=.5;B.push({x:z.x,y:z.y,a:z.a,v:300,go:230,d:10,n:0})}}}}
 Z=Z.filter(z=>z.age<z.life);
 for(const f of F){f.l-=dt;if(f.vx!=null){f.x+=f.vx*dt;f.y+=f.vy*dt}}F=F.filter(f=>f.l>0)}
function body(sh,ex,x,y,a,col,al=1,mark,scale=1){g.save();g.translate(x,y);g.rotate(a);g.scale(scale,scale);g.globalAlpha=al;g.strokeStyle=col;g.fillStyle=col+'38';g.lineWidth=2.4;g.shadowColor=col;g.shadowBlur=still?0:16;g.lineJoin=g.lineCap='round';g.beginPath();sh.forEach((p,i)=>g[i?'lineTo':'moveTo'](p[0],p[1]));g.closePath();g.fill();g.stroke();
 for(const e of ex){g.beginPath();if(e[0]=='sword')continue;if(e[0]=='dot'){g.arc(e[1],e[2],3,0,TAU);g.fillStyle=col;g.fill()}else if(e[0]=='box')g.strokeRect(e[1],e[2],e[3],e[4]);else{g.moveTo(e[1],e[2]);g.lineTo(e[3],e[4]);g.stroke()}}
 g.fillStyle=col;if(mark==1){g.beginPath();g.arc(-2,0,4,0,TAU);g.fill()}if(mark==2){g.beginPath();g.moveTo(-7,-5);g.lineTo(3,5);g.moveTo(3,-5);g.lineTo(-7,5);g.stroke()}g.restore()}
const circ=(x,y,r,col,d=[],w=1.5)=>{g.beginPath();g.arc(x,y,r,0,TAU);g.setLineDash(d);g.strokeStyle=col;g.lineWidth=w;g.stroke();g.setLineDash([])};
function draw(){g.clearRect(0,0,W,H);g.save();if(P.scope>0){g.translate(-Math.max(0,Math.min(W*.12,P.x-60))*Math.cos(P.a),0)}
 g.strokeStyle='#0c2430';g.lineWidth=1;g.beginPath();for(let x=-200;x<W+200;x+=40){g.moveTo(x,0);g.lineTo(x,H)}for(let y=0;y<H;y+=40){g.moveTo(-200,y);g.lineTo(W+200,y)}g.stroke();
 circ(P.x,P.y,c.m1.range,'#2c7d95',[5,8]);if(c.m2.kind=='heal')circ(P.x,P.y,c.m2.range,'#2f8f6a',[2,7]);if(c.m2.kind=='slug')circ(P.x,P.y,c.m2.range,'#1c5364',[2,7]);
 g.font='600 13px "Open Sans",sans-serif';g.textAlign='center';
 for(const z of Z){if(z.k=='field'){circ(z.x,z.y,c.sig.r,BLUE,[10,6],2);circ(z.x,z.y,30+(t*30%50),'#6aa8ff66')}if(z.k=='mine'){g.globalAlpha=.55+.35*Math.sin(t*5+z.x);circ(z.x,z.y,8,BLUE,[3,3],2);circ(z.x,z.y,2,BLUE);g.globalAlpha=1}if(z.k=='sticky'){const f=Math.min(1,z.age*4);circ(z.sx+(z.x-z.sx)*f,z.sy+(z.y-z.sy)*f,7+2*Math.sin(t*12),'#fff',[],2);if(f==1)circ(z.x,z.y,90,'#6aa8ff66',[4,6])}
  if(z.k=='bomb'&&z.age>0)circ(z.x,z.y,60*(1-z.age/.7)+4,'#fff',[],2);if(z.k=='turret'){g.save();g.translate(z.x,z.y);g.strokeStyle=BLUE;g.lineWidth=2;g.strokeRect(-10,-10,20,20);g.rotate(z.a);g.beginPath();g.moveTo(0,0);g.lineTo(20,0);g.stroke();g.restore();circ(z.x,z.y,230,'#6aa8ff55',[3,8]);g.fillStyle='#1b2b33';g.fillRect(z.x-20,z.y+18,40,4);g.fillStyle=BLUE;g.fillRect(z.x-20,z.y+18,40*z.hp/c.sig.hp,4)}
  if(z.k=='wall'){g.save();g.translate(z.x,z.y);g.rotate(z.a);g.strokeStyle=CY;g.lineWidth=2.5;const h=90*Math.min(1,z.age*4);g.strokeRect(-6,-h/2,12,h);g.restore()}}
 for(const e of E){if(e.dead)continue;body(FOE,[],e.x,e.y,Math.atan2(P.y-e.y,P.x-e.x),e.flash>0?'#ffffff':e.ally?BLUE:RED,1,e.ally?1:2);g.fillStyle='#1b2b33';g.fillRect(e.x-20,e.y+24,40,4);g.fillStyle=e.ally?BLUE:RED;g.fillRect(e.x-20,e.y+24,40*Math.max(0,e.hp)/100,4);if(e.jam>0){g.fillStyle='#fff';g.fillText('? / ?',e.x,e.y+44)}if(e.slow){g.fillStyle='#fff';g.fillText('slowed',e.x,e.y+44)}if(e.ally){if(e.tmp>0){g.strokeStyle='#fff';g.lineWidth=1.5;g.strokeRect(e.x-20,e.y+30,40*e.tmp/40,4)}g.fillStyle=BLUE;g.fillText(P.oc&&P.oc.e==e?'overclocked':'teammate',e.x,e.y+48)}}
 if(P.oc){const b=P.oc.e;for(const [w,col] of [[9,'#6aa8ff66'],[4,'#a9ccff'],[1.5,'#fff']]){g.strokeStyle=col;g.lineWidth=w;g.lineJoin='miter';g.beginPath();const n=11,a=Math.atan2(b.y-P.y,b.x-P.x),z=Math.floor(t*14);for(let i=0;i<=n;i++){const o=i%n?((i%2?1:-1)*(6+5*Math.abs(Math.sin(i*7.3+z*2.1)))):0;g.lineTo(P.x+(b.x-P.x)*i/n-Math.sin(a)*o,P.y+(b.y-P.y)*i/n+Math.cos(a)*o)}g.stroke()}}
 if(P.beam){const b=P.beam,d=dist(b,P),dir=1;g.strokeStyle=MINT;g.lineWidth=3;g.beginPath();for(let i=0;i<=30;i++){const q=i/30,o=Math.sin(q*18-dir*t*16)*7*Math.sin(q*Math.PI),a=Math.atan2(b.y-P.y,b.x-P.x);const x=P.x+Math.cos(a)*d*q-Math.sin(a)*o,y=P.y+Math.sin(a)*d*q+Math.cos(a)*o;g[i?'lineTo':'moveTo'](x,y)}g.stroke()}
 for(const b of B){const col=b.foe?RED:BLUE;if(b.lob){const h=Math.sin(Math.min(1,b.f)*Math.PI);circ(b.tx,b.ty,72,'#6aa8ff66',[5,6]);if(b.f>=1)circ(b.tx,b.ty,72*b.fuse/.6+6,'#fff',[],2);g.fillStyle='#fff';g.beginPath();g.arc(b.x,b.y-h*34,5+h*5,0,TAU);g.fill();continue}
  if(b.bit){g.fillStyle='#fff';g.fillText(b.bit,b.x,b.y+4);continue}g.strokeStyle=col;g.lineWidth=b.big?6:3.5;g.lineCap='round';g.globalAlpha=b.go<50?Math.max(.15,b.go/50):1;g.beginPath();g.moveTo(b.x,b.y);const L=Math.min(26,b.v*.06);g.lineTo(b.x-Math.cos(b.a)*L,b.y-Math.sin(b.a)*L);g.stroke();g.globalAlpha=1}
 const sc=1,k=P.kick>0?-4:0,bx=P.x+Math.cos(P.a)*k,by=P.y+Math.sin(P.a)*k;
 if(P.ph){g.setLineDash([2,4])}body(c.shape,c.extra,bx,by,P.a,P.hurt>0?'#ffffff':BLUE,P.ph?.35:1,1,sc);g.setLineDash([]);
 if(c.id=='melee'){const pr=P.swing>0?1-P.swing/.24:null,s=P.side||1,a=pr==null?P.a+(P.block>0?1.35:.35):P.a+s*(-.96+1.92*pr);g.save();const hx=P.block>0?P.x+Math.cos(P.a)*24:P.x+Math.cos(P.a+.9)*13,hy=P.block>0?P.y+Math.sin(P.a)*24:P.y+Math.sin(P.a+.9)*13;const ox=pr==null?hx:P.x,oy=pr==null?hy:P.y,r0=pr==null?(P.block>0?-22:4):18,r1=pr==null?(P.block>0?22:40):62;
  g.strokeStyle=BLUE;g.lineWidth=7;g.globalAlpha=.45;g.beginPath();g.moveTo(ox+Math.cos(a)*r0,oy+Math.sin(a)*r0);g.lineTo(ox+Math.cos(a)*r1,oy+Math.sin(a)*r1);g.stroke();g.globalAlpha=1;g.strokeStyle='#fff';g.lineWidth=2.5;g.stroke();g.restore();
  if(pr!=null)for(let i=0;i<5;i++){const r=26+R()*38;F.push({k:'px',x:P.x+Math.cos(a)*r,y:P.y+Math.sin(a)*r,vx:-Math.sin(a)*s*30,vy:Math.cos(a)*s*30+12,l:.32,m:.32,s:3+R()*3|0,col:BLUE})}}
 if(c.id=='heavy'){for(let i=0;i<3;i++){const o=Math.sin(t*30*P.spin+i*2.1)*6;g.strokeStyle=P.spin>.7?'#fff':BLUE;g.lineWidth=2;g.beginPath();g.moveTo(P.x+Math.cos(P.a)*18-Math.sin(P.a)*o,P.y+Math.sin(P.a)*18+Math.cos(P.a)*o);g.lineTo(P.x+Math.cos(P.a)*36-Math.sin(P.a)*o,P.y+Math.sin(P.a)*36+Math.cos(P.a)*o);g.stroke()}if(P.brace>0)circ(P.x,P.y,30,BLUE,[],4)}
 if(P.bul>0){g.strokeStyle='#fff';g.lineWidth=4;g.beginPath();g.arc(P.x,P.y,42,P.a-.9,P.a+.9);g.stroke()}if(P.shield>0)circ(P.x,P.y,30,MINT,[6,4],2.5);if(P.ph){g.fillStyle=CY;g.fillText('invisible to enemies',P.x,P.y-28)}
 for(const f of F){const q=f.l/f.m;g.globalAlpha=q;if(f.k=='px'){g.fillStyle=q>.75?'#fff':f.col;g.fillRect(Math.round(f.x/3)*3,Math.round(f.y/3)*3,f.s,f.s)}if(f.k=='t'){g.fillStyle=f.col;g.font='700 14px "Open Sans",sans-serif';g.fillText(f.s,f.x,f.y)}if(f.k=='ring')circ(f.x,f.y,f.r*(1-q*.6),f.col,[],3);if(f.k=='ghost')body(c.shape,[],f.x,f.y,f.a,BLUE,q*.5);if(f.k=='bolt'){g.strokeStyle='#fff';g.lineWidth=2;g.beginPath();for(let i=0;i<=9;i++)g.lineTo(P.x+(f.e.x-P.x)*i/9+(i%9?R()*16-8:0),P.y+(f.e.y-P.y)*i/9+(i%9?R()*16-8:0));g.stroke()}g.globalAlpha=1}
 g.restore();g.textAlign='left';
 // Ammo: pips and a filling bar, as proposed for the game.
 const m=c.m1;g.font='600 14px "Open Sans",sans-serif';g.fillStyle='#e4f6fb';const y=H-20;
 if(m.mag){if(P.rel>0){g.fillText('Reloading',14,y+5);g.strokeStyle=BLUE;g.lineWidth=1.5;g.strokeRect(100,y-6,120,11);g.fillStyle=BLUE;g.fillRect(100,y-6,120*(1-P.rel/m.rel),11)}
  else if(m.mag>14){g.fillText('Ammo '+P.ammo,14,y+5);g.fillStyle=BLUE;g.fillRect(100,y-6,120*P.ammo/m.mag,11)}else{g.fillText('Ammo',14,y+5);for(let i=0;i<m.mag;i++){g.strokeStyle=BLUE;g.lineWidth=1.5;g.strokeRect(62+i*13,y-6,8,12);if(i<P.ammo){g.fillStyle=BLUE;g.fillRect(62+i*13,y-6,8,12)}}}}
 else g.fillText('No reload',14,y+5);
 g.textAlign='right';g.fillStyle='#e4f6fb';const wt=v=>v>0?v.toFixed(1)+' s':'ready',cds=[];if(c.m2.cd>1)cds.push(c.m2.n+' '+(Z.some(z=>z.k=='sticky')?'armed':wt(P.m2)));if(c.m2.kind=='heal')cds.push('Beam '+(P.brel>0?'recharging':Math.ceil(P.bat*20)+'%'));if(c.sig&&c.sig.cd)cds.push(c.sig.n+' '+(Z.some(z=>z.k=='turret')?'standing':P.oc?'active':wt(P.sig)));g.textAlign='left';cds.forEach((v,i)=>g.fillText(v,14,y-17-18*(cds.length-1-i)));
 if(say){g.textAlign='right';g.fillStyle='#e4f6fb';g.fillText(say,W-14,24)}}
let seen=true;function loop(n){if(!seen){last=n;requestAnimationFrame(loop);return}const dt=Math.min(.033,(n-last)/1000||0);last=n;step(dt);draw();requestAnimationFrame(loop)}
const take=()=>{auto=false;idle=0},at=e=>{const r=cv.getBoundingClientRect();mouse={x:(e.clientX-r.left)*W/r.width,y:(e.clientY-r.top)*H/r.height}};
cv.onpointerdown=e=>{take();at(e);cv.focus({preventScroll:true});cv.setPointerCapture(e.pointerId);held[e.button==2?'m2':'m1']=1};cv.onpointermove=e=>{if(!auto||e.movementX||e.movementY){at(e);if(!auto)idle=0}};
const up=()=>{held.m1=held.m2=0};cv.onpointerup=cv.onpointercancel=up;cv.oncontextmenu=e=>e.preventDefault();
cv.onkeydown=e=>{const k=e.key.toLowerCase();if('wasd'.includes(k)&&k.length==1){take();held[k]=1;e.preventDefault()}if(e.code=='Space'){take();sig();e.preventDefault()}if(k=='r'&&P.rel<=0&&P.ammo<c.m1.mag){take();P.rel=c.m1.rel}};addEventListener('keyup',e=>{held[e.key.toLowerCase()]=0});addEventListener('blur',()=>{held={}});
const press=(id,k)=>{const b=$(id);b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);const w=auto;take();if(w){const f=foe();if(f)mouse={x:f.x,y:f.y}}if(k=='sig')sig();else held[k]=1};b.onpointerup=b.onpointercancel=()=>{if(k!='sig')held[k]=0};b.onkeydown=e=>{if((e.key=='Enter'||e.key==' ')&&!e.repeat){take();if(k=='sig')sig();else held[k]=1;e.preventDefault()}};b.onkeyup=()=>{if(k!='sig')held[k]=0}};
press('b1','m1');press('b2','m2');if(c.sig)press('b3','sig');
const ro=new ResizeObserver(()=>{const w=W;fit();if(Math.abs(w-W)>30)reset();draw()}),io=new IntersectionObserver(l=>{seen=l[0].isIntersecting});fit();reset();ro.observe(cv);io.observe(cv);requestAnimationFrame(loop);
}
