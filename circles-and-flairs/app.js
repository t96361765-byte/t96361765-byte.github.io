'use strict';
const $=id=>document.getElementById(id), all=q=>[...document.querySelectorAll(q)], tau=2*Math.PI;
let zh=localStorage.getItem('r1language')==='zh', tr=(e,c)=>zh?c:e;
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const loadJSON=async p=>{const r=await fetch(p);if(!r.ok) throw Error(p);return r.json()};
const icon=k=>'<svg aria-hidden="true"><use href="#'+k+'"/></svg>';
const inView=el=>{const b=el.getBoundingClientRect();return b.bottom>0&&b.top<innerHeight};
function initCanvas(c){
 const w=c.clientWidth,h=c.clientHeight,r=Math.min(2,devicePixelRatio||1);
 if(w===0||h===0)return;
 if(c.width!==Math.round(w*r)||c.height!==Math.round(h*r)){c.width=Math.round(w*r);c.height=Math.round(h*r)}
 const ctx=c.getContext('2d');ctx.setTransform(r,0,0,r,0,0);ctx.clearRect(0,0,w,h);return [ctx,w,h];
}
function line(ctx,a,b,col,l=1){ctx.strokeStyle=col;ctx.lineWidth=l;ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.stroke()}
function dot(ctx,x,y,r,col){ctx.fillStyle=col;ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fill()}
let index=42, speed=.25, moving=false, trails=true, lastTick, projected, cached=[], drag, drawTime=0;
for(let i=0;i<55;i++)$('meter').append(document.createElement('i'));
function url(i){return 'motion/f'+(817+i)+'.webp'}
function prepare(){
 if(cached.length)return;
 for(let j=1;j<=55;j++){
  const i=(index+j)%55,im=new Image();im.decoding='async';im.src=url(i);cached[i]=im;
 }
}
function seek(i){
 index=(i+55)%55;
 if($('pose').getAttribute('src')!==url(index))$('pose').src=url(index);
 $('frame').value=index;
 $('phase').innerHTML=String(index+1).padStart(2,'0')+' <span>/ 55</span>';
 for(const [j,el] of [...$('meter').children].entries())el.className=j===index?'now':j<index?'done':'';
 orbit();
}
function play(b){moving=b;if(b)prepare();lastTick=performance.now();$('animate').innerHTML=icon(b?'pause':'play');$('animate').setAttribute('aria-label',b?tr('Pause motion','暂停动作'):tr('Play motion','播放动作'))}
$('animate').onclick=()=>play(!moving);
$('frame').oninput=e=>{prepare();play(false);seek(+e.target.value)};
$('viewer').addEventListener('pointerenter',prepare,{once:true});
$('speed').onclick=()=>{speed=speed===.25?.5:speed===.5?1:.25;$('speed').textContent=speed+'×';play(true)};
$('path').onclick=()=>{trails=!trails;$('path').setAttribute('aria-pressed',String(trails));orbit()};
function full(){
 const b=$('viewer').classList.toggle('large');
 $('full').innerHTML=icon(b?'x':'expand');
 $('full').setAttribute('aria-label',b?tr('Exit full view','退出全屏'):tr('Expand motion viewer','放大查看'));
 if(b)$('full').focus({preventScroll:true});
 requestAnimationFrame(orbit)
}
$('full').onclick=full;
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('viewer').classList.contains('large'))full()});
$('stage').onpointerdown=e=>{prepare();drag={x:e.clientX,i:index};$('stage').setPointerCapture(e.pointerId)};
$('stage').onpointermove=e=>{if(!drag)return;let d=e.clientX-drag.x;if(Math.abs(d)>4){drag.moved=true;play(false);seek(drag.i+Math.round(d*62/$('stage').clientWidth))}};
$('stage').onpointerup=()=>{if(drag&&!drag.moved)play(!moving);drag=null};
$('stage').onpointercancel=()=>drag=null;
function orbit(){
 const a=initCanvas($('orbits'));if(!a)return;
 const [c,W,H]=a,w=W*.8,h=H*.8;
 c.translate(W*.1,H*.1);
 const mid=w*.5,ground=h*.91216;
 function ring(cx,cy,rx,ry,col,lineW=1,start=0,end=tau){c.beginPath();c.ellipse(cx,cy,rx,ry,0,start,end);c.lineWidth=lineW;c.strokeStyle=col;c.stroke()}
 c.save();c.translate(mid,ground);c.scale(1,.18);
 let light=c.createRadialGradient(0,0,1,0,0,w*.48);
 light.addColorStop(0,'#040507e6');light.addColorStop(.22,'#0304059c');light.addColorStop(.6,'#3640503b');light.addColorStop(1,'#34394200');
 c.fillStyle=light;c.fillRect(-w/2,-w/2,w,w);c.restore();
 for(let i=0;i<5;i++)ring(mid,ground,w*(.123+i*.059),w*(.024+i*.0113),['#e1b640aa','#ffdd484b','#a0b5d444','#9db2c42d','#9db2c414'][i]);
 for(let i=0;i<144;i++){
   let u=i*tau/144,d=i%12===0?.022:i%3===0?.012:.007;
   line(c,[mid+w*.241*Math.cos(u),ground+w*.046*Math.sin(u)],[mid+w*(.241+d)*Math.cos(u),ground+w*(.046+.19*d)*Math.sin(u)],i%12===0?'#fce18c88':'#bfcfe644');
 }
 ring(mid,ground,w*.182,w*.0353,'#f5c534cc',1.7,.28+index*tau/55,1.38+index*tau/55);
 if(!projected||!trails)return;
 c.save();c.lineCap='round';
 const path=(j,p)=>[projected[(j+550)%55][p*2]*w,projected[(j+550)%55][p*2+1]*h];
 function ribbon(p,offset,width,alpha){
  c.beginPath();
  for(let j=-55;j<=0;j++){
   const [x,y]=path(index+j,p),[u,v]=path(index+j+1,p);
   if(j===-55)c.moveTo((x+path(index+j-1,p)[0])/2,(y+path(index+j-1,p)[1])/2);
   c.quadraticCurveTo(x,y+offset,(x+u)/2,(y+v)/2+offset)
  }
  c.strokeStyle=p===0?'rgba(255,210,49,'+alpha+')':'rgba(180,210,237,'+alpha+')';c.lineWidth=width;c.stroke()
 }
 for(let k=0;k<2;k++){
  ribbon(k,0,1.1,.28);ribbon(k,3,.8,.14);
  for(let j=26;j>0;j--){
   const t=1-j/27,from=path(index-j,k),to=path(index-j+1,k);
   const col=k===0?'255,213,53':'206,227,255';
   line(c,from,to,'rgba('+col+','+(.92*t)+')',1.9*t+.3);
   line(c,from,to,'rgba('+col+','+(.09*t)+')',7*t+.6);
   for(let b=0;b<9;b++){
    const u=(b*.4495+j*.61)%1,z=Math.sin(27*j+34*b+k*17);
    const x=from[0]*(1-u)+to[0]*u,y=from[1]*(1-u)+to[1]*u;
    dot(c,x+z*j*.67,y+Math.sin(b*3.31+j*18.1)*j*.76,.55+u*.91,'rgba('+col+','+(.72*t*u)+')')
   }
  }
  for(let j=0;j<55;j+=5){let [x,y]=path(j,k);dot(c,x,y,1.65,k===0?'#ffe26ba0':'#ccdcf294')}
 }
 c.restore();
}
loadJSON('motion/points.json').then(d=>{projected=d;orbit()});
seek(index);
const movies=[
 ['tracking','Motion tracking','Reference tracking','The blue robot shows the target motion. The white R1 follows it in MuJoCo.','运动跟踪','参考动作跟踪','蓝色机器人展示参考动作，白色 R1 在 MuJoCo 中跟踪该动作。'],
 ['flair','Motion tracking','Flair tracking','R1 shifts its support between fists as its legs separate and pass the disk.','运动跟踪','托马斯全旋跟踪','双腿分开并绕过盘面时，R1 在左右拳之间转移支撑。'],
 ['style','Generation','Style commands','A sequence of style commands specifies the order of the movements.','动作生成','风格指令','按动作风格指令指定顺序，生成连续的全旋动作。'],
 ['speed','Generation','Style and speed','The command specifies both the style and the rotation speed of each segment.','动作生成','风格与转速','每个动作片段同时指定风格和旋转速度。']
];
const steps=[
 ['cam','Human reconstruction','ViTPose locates the joints in each frame. We align the leg sweep and hand exchanges to a template, then fit a 3D skeleton to the video timing and the GVHMR pose estimates.','ViTPose and the fitted human skeleton','人体重建','ViTPose 提取视频中的二维关节位置。我们将双腿摆动与换手时刻对齐到动作模板，结合 GVHMR 的初始姿态拟合三维骨架，保留原视频的节奏。','ViTPose 与拟合后的三维人体骨架'],
 ['bot','R1 retargeting','We transfer the sweep to a 26-joint robot, align each fist with the disk and refine its motion during support. The white and navy R1 here replays the reference in Viser.','R1 reference in Viser','R1 重定向','把人体绕盘摆动迁移到 26 自由度的 R1，调整落拳位置并减小支撑期的拳面移动。动画在 Viser 中回放重定向参考轨迹。','Viser 中的 R1 参考轨迹','reference'],
 ['target','Motion tracking','An MLP tracking policy combines upcoming reference poses, the robot’s own state and its position relative to the disk. It corrects the joint targets as R1 moves.','Tracking in MuJoCo','运动跟踪','MLP 跟踪策略结合未来参考姿态、本体感知和相对盘心位置，随运动状态调整各关节的控制目标。','MuJoCo 中的动作跟踪','tracking'],
 ['signal','Motion generation','We propose a diffusion Transformer that corrects base joint targets. The simulation illustrates style and speed commands with measured disk position.','Style and speed commands in simulation','动作生成','我们提出用扩散 Transformer 学习基础关节目标的修正量。仿真示例使用测得的相对盘心位置，展示由风格及各段转速指令驱动的动作。','仿真中的风格与分段转速指令','speed']
];
let step=0,methodOn=!reduced,paired,frameT=0;
function choose(i){
 step=i;methodOn=!reduced;
 for(const [j,e] of [...$('choices').children].entries()){
  e.firstChild.setAttribute('aria-expanded',String(i===j));e.lastChild.hidden=i!==j
 }
 const r=steps[i],v=$('stepfilm');v.pause();v.hidden=!i;$('human').hidden=!!i;
 if(i){v.src='media/'+r[7]+'.mp4';v.poster='media/'+r[7]+(i===1?'.png':'.jpg')}
 $('methodcaption').textContent=tr(r[3],r[6]);$('freq').textContent=i<2?'50 Hz':'10 fps';
 methodToggle(methodOn);if(!i)skeleton()
}
function methodToggle(on){
 methodOn=on;$('methodplay').innerHTML=icon(on?'pause':'play');$('methodplay').setAttribute('aria-label',on?tr('Pause example','暂停演示'):tr('Play example','播放演示'));
 if(step&&on)$('stepfilm').play().catch(()=>{});else $('stepfilm').pause()
}
$('methodplay').onclick=()=>methodToggle(!methodOn);
function skeleton(){
 if(!paired||step)return;const a=initCanvas($('human'));if(!a)return;
 const [c,w,h]=a,n=Math.floor(frameT/20)%paired.human.length;
 c.textAlign='center';c.font='500 '+(w<425?12:14)+'px Plex,monospace';c.fillStyle='#c9d0db';
 c.fillText(tr('2D keypoints','二维关键点'),w*.25,h*.14);c.fillText(tr('3D reconstruction','三维重建'),w*.75,h*.14);
 line(c,[w/2,h*.08],[w/2,h*.9],'#30353c');
 for(let dim=0;dim<2;dim++){
  const cx=w*(.25+.5*dim),z=Math.min(.226*w,.38*h),y=h*.52;
  const point=(f,j)=>{const p=paired[dim?'human':'camera'][f][j],s=z*.001;
   return dim?[cx+(p[0]*.76-p[1]*.65)*s,y+(464-p[2]+.19*(p[0]*.65+p[1]*.76))*s]:[cx+s*p[0],y+s*p[1]]};
  if(!dim){
   for(let i=-2;i<=2;i++){line(c,[cx-z*.87,y+z*i*.37],[cx+z*.87,y+z*i*.37],'#262c32');line(c,[cx+z*i*.37,y-z*.87],[cx+z*i*.37,y+z*.87],'#262c32')}
  }else{
   c.strokeStyle='#455059';c.lineWidth=1;
   for(let j=1;j<=4;j++){c.beginPath();c.ellipse(cx,y+z*.464,z*j*.2,z*j*.045,0,0,tau);c.stroke()}
   c.fillStyle='#434b53';c.fillRect(cx-z*.17,y+z*.064,z*.34,z*.4);c.beginPath();c.ellipse(cx,y+z*.064,z*.17,z*.041,0,0,tau);c.fillStyle='#ab8c46';c.fill()
  }
  for(let j=1;j<22&&j<=n;j++)line(c,point(n-j,10),point(n-j+1,10),'rgba(255,218,67,'+((22-j)*.032)+')',1.8);
  c.lineCap='round';
  for(const [u,v] of [[0,1],[0,2],[2,4],[1,3],[3,5],[0,6],[1,7],[6,7],[6,8],[7,9],[8,10],[9,11],[12,0],[12,1]]){
    line(c,point(n,u),point(n,v),u%2?'#8ebeea':'#ffda43',dim?Math.max(3,z*.042):2.2)
  }
  for(let j=0;j<=12;j++){const [x,y]=point(n,j);dot(c,x,y,j===12?z*.07:Math.max(2.4,z*.03),j===12?'#d8dce2':'#fffbf1')}
 }
}
loadJSON('joints.json').then(d=>{paired=d;skeleton()});

let stats,height=0,cols=[],active=-1,sequence,curFilm=0;
function plot(){
 if(!stats)return;
 const sets=height?[height]:[32,36,40];
 cols=sets.flatMap(k=>stats[k].map(r=>[...r,k])).sort((a,b)=>a[0]-b[0]);
 let count=cols.filter(r=>r[1]<=20).length;
 const before=['61.24','56.95','52.77','61.41'],after=['16.45','16.85','15.85','16.45'],ix=[0,32,36,40].indexOf(height);
 $('after').textContent=after[ix];
 $('desc').textContent=tr('The initial median was '+before[ix]+' mm. '+count+' of '+cols.length+' references meet the 20 mm limit.'+(count<cols.length?' The remaining reference retains its original 53.44 mm displacement.':''),'初始中位数为 '+before[ix]+' mm。'+cols.length+' 条参考轨迹中有 '+count+' 条达到 20 mm 以内的要求。'+(count<cols.length?'其余 1 条保留了原始的 53.44 mm 位移。':''));
 const a=initCanvas($('chart'));if(!a)return;
 const [c,w,h]=a,start=50,base=h-21,top=10;
 const X=j=>start+(w-start-8)*j/(cols.length-1),Y=y=>base-y/200*(base-top);
 c.font='12px Plex,monospace';c.textAlign='right';
 for(const y of [0,20,50,100,150,200]){
   c.setLineDash(y===20?[4,4]:[]);
   line(c,[start-6,Y(y)],[w,Y(y)],y===20?'#e1e5eb9e':'#2d353e');c.fillStyle=y===20?'#f8f8f8':'#a2aebc';c.fillText(y===200?'mm':y,start-13,Y(y)+4)
 }
 c.setLineDash([]);
 cols.forEach(([b,r],i)=>{
  const x=X(i),y1=Y(b),y2=Y(r),sel=i===active;
  line(c,[x,y1],[x,y2],sel?'#ffffff':'#91a6ba50',sel?2:1);
  const size=sel?5:Math.min(3,(w-start)/cols.length*.36);
  dot(c,x,y1,size,'#99b8d8');dot(c,x,y2,size,'#ffda43')
 });
 if(active>=0&&cols[active]){
  const [b,r,h]=cols[active],el=$('plotTip');el.hidden=false;
  el.textContent=h+' cm  ·  '+b.toFixed(2)+' → '+r.toFixed(2)+' mm';
  el.style.left=Math.max(0,Math.min(w-el.offsetWidth,X(active)-el.offsetWidth/2))+'px';el.style.top=Math.max(1,Y(b)-40)+'px'
 }else $('plotTip').hidden=true
}
all('#heights button').forEach(el=>el.onclick=()=>{height=+el.dataset.height;active=-1;all('#heights button').forEach(b=>b.setAttribute('aria-pressed',String(b===el)));plot()});
$('chart').onpointermove=e=>{active=Math.min(cols.length-1,Math.max(0,Math.round((e.offsetX-50)/($('chart').clientWidth-58)*(cols.length-1))));plot()};
$('chart').onpointerleave=()=>{active=-1;plot()};
loadJSON('displacement.json').then(d=>{stats=d;plot()});
const order='CCCSSSCTTTTTCC';
function waveform(){
 if(!sequence)return;const a=initCanvas($('sequence'));if(!a)return;
 const [c,w]=a,i=+$('time').value,{gap,support,boundaries:b}=sequence;
 const n=b.findIndex(j=>j>i)-1;
 const X=f=>w*f/gap.length, x=X(i),Y=v=>83-v/12;
 const tag={C:tr('Circle','并腿全旋'),T:tr('Flair','托马斯全旋'),S:tr('Spindle','转体全旋')};
 $('cycles').innerHTML=order.split('').map((s,j)=>'<span class="'+s+'" style="flex:'+(b[j+1]-b[j])+';'+(j===n?'filter:brightness(1.55)':'')+'" title="'+tag[s]+'">'+s+'</span>').join('');
 for(const z of b)line(c,[X(z),0],[X(z),140],'#39404a');
 c.font='12px Plex,monospace';c.strokeStyle='#ffda43';c.lineWidth=1.7;c.beginPath();
 gap.forEach((g,j)=>c.lineTo(X(j),Y(g)));c.stroke();
 c.fillStyle='#c0c8d1';c.fillText(tr('Ankle separation','踝间距'),5,20);
 for(let j=0;j<2;j++){
  const y=98+j*17;c.fillStyle='#252b32';c.fillRect(0,y,w,12);c.fillStyle=j?'#55bda7':'#87aacc';
  support.forEach((v,f)=>{if(v&(1<<j))c.fillRect(X(f),y,w/761+1,12)})
 }
 c.fillStyle='#a4b9cf';c.fillText(tr('Left / right fist near disk','上排左拳 · 下排右拳接近盘面'),4,147);
 line(c,[x,0],[x,132],'#ffffffcb',1.25);dot(c,x,Y(gap[i]),4,'#ffda43');
 $('seqInfo').textContent=tr('Cycle '+(n+1)+' of 14','第 '+(n+1)+' 圈，共 14 圈')+'   ·   '+tag[order[n]]+'   ·   '+(gap[i]/1000).toFixed(2)+' m   ·   '+(i/50).toFixed(2)+' s'
}
$('time').oninput=waveform;
loadJSON('sequence.json').then(d=>{sequence=d;waveform()});
function film(i){
 curFilm=i;const r=movies[i],video=$('movie');$('movieTitle').textContent=tr(r[2],r[5]);$('reelText').textContent=tr(r[3],r[6]);
 if(!$('screen').open)$('screen').showModal();
 video.poster='media/'+r[0]+'.jpg';video.src='media/'+r[0]+'.mp4';video.play().catch(()=>{});
 for(const [j,b] of [...$('reelTabs').children].entries())b.setAttribute('aria-pressed',String(i===j));
}
$('watch').onclick=()=>film(0);$('close').onclick=()=>$('screen').close();$('screen').onclose=()=>$('movie').pause();
$('screen').onclick=e=>{if(e.target===$('screen')){const r=e.target.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)e.target.close()}};
function language(){
 document.documentElement.lang=zh?'zh':'en';
 all('[data-cn]').forEach(el=>{if(!('en'in el.dataset))el.dataset.en=el.textContent;el.textContent=tr(el.dataset.en,el.dataset.cn)});
 $('choices').innerHTML=steps.map((r,i)=>'<div class="choice"><button aria-controls="step'+i+'">'+icon(r[0])+tr(r[1],r[4])+'</button><p id="step'+i+'">'+tr(r[2],r[5])+'</p></div>').join('');
 all('.choice button').forEach((b,i)=>b.onclick=()=>choose(i));
 choose(step);
 $('films').innerHTML=movies.map(r=>'<article class="filmcard"><button class="cover" aria-label="'+tr('Play ','播放')+tr(r[2],r[5])+'"><img loading="lazy" alt="" src="media/'+r[0]+'.jpg"><video muted playsinline loop preload="none" hidden src="media/'+r[0]+'.mp4"></video>'+icon('play')+'</button><span class="mono">'+tr(r[1],r[4]).toUpperCase()+'</span><h3>'+tr(r[2],r[5])+'</h3><p>'+tr(r[3],r[6])+'</p></article>').join('');
 all('.cover').forEach((btn,i)=>{btn.onclick=()=>film(i);const v=btn.querySelector('video');
   btn.onpointerenter=e=>{if(!reduced&&e.pointerType==='mouse'){v.hidden=false;v.play().catch(()=>{v.hidden=true})}};
   btn.onpointerleave=()=>{v.pause();v.hidden=true}
 });
 $('reelTabs').innerHTML=movies.map((r,i)=>'<button>'+tr(['Tracking','Flair','Style','Speed'][i],['跟踪','托马斯','风格','转速'][i])+'</button>').join('');
 all('#reelTabs button').forEach((b,i)=>b.onclick=()=>film(i));
 plot();waveform();skeleton();play(moving)
}
$('lang').onclick=()=>{zh=!zh;localStorage.setItem('r1language',zh?'zh':'en');language()};
function nav(){
 const nodes=all('nav a');let current=nodes[0];
 for(const a of nodes)if($(a.hash.slice(1)).getBoundingClientRect().top<innerHeight*.34)current=a;
 if(innerHeight+scrollY>=document.body.scrollHeight-2)current=nodes.at(-1);
 for(const a of nodes)a.classList.toggle('active',a===current)
}
window.addEventListener('scroll',nav,{passive:true});
function redraw(){orbit();skeleton();plot();waveform();nav()}
window.addEventListener('resize',redraw);document.fonts.ready.then(redraw);
language();nav();
let prev=performance.now();
function tick(t){
 const dt=Math.min(t-prev,50);prev=t;
 if(!$('screen').open&&!document.hidden){
  if(moving&&t-lastTick>=20/speed&&inView($('viewer'))){
   const stepTime=20/speed;lastTick+=stepTime;if(t-lastTick>stepTime*2)lastTick=t;
   const next=(index+1)%55;if(cached[next]?.complete&&cached[next]?.naturalWidth)seek(next)
  }
  if(methodOn&&!step&&inView($('human'))){frameT+=dt;if(t-drawTime>24){skeleton();drawTime=t}}
 }
 requestAnimationFrame(tick)
}
requestAnimationFrame(tick);
