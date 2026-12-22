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
 $('full').title=b?tr('Exit full view','退出全屏'):tr('Expand motion viewer','放大查看');
 $('full').setAttribute('aria-label',$('full').title);
 if(b)$('full').focus({preventScroll:true});
 requestAnimationFrame(orbit)
}
$('full').onclick=full;
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('viewer').classList.contains('large'))full()});
$('viewer').addEventListener('keydown',e=>{
 if(e.key!=='Tab'||!$('viewer').classList.contains('large'))return;
 if(e.shiftKey&&e.target===$('animate')){e.preventDefault();$('full').focus()}
 if(!e.shiftKey&&e.target===$('full')){e.preventDefault();$('animate').focus()}
});
$('stage').onpointerdown=e=>{prepare();drag={x:e.clientX,i:index};$('stage').setPointerCapture(e.pointerId)};
$('stage').onpointermove=e=>{if(!drag)return;let d=e.clientX-drag.x;if(Math.abs(d)>4){drag.moved=true;play(false);seek(drag.i+Math.round(d*62/$('stage').clientWidth))}};
$('stage').onpointerup=()=>{if(drag&&!drag.moved)play(!moving);drag=null};
$('stage').onpointercancel=()=>drag=null;
function orbit(){
 const a=initCanvas($('orbits'));if(!a)return;
 const [c,W,H]=a,w=W*.8,h=H*.8;
 c.translate(W*.1,H*.1);
 const mid=w*.5,ground=h*.91216;
 function ring(x,y,rx,ry,col,lw=1,start=0,end=tau){
   c.beginPath();c.ellipse(x,y,rx,ry,0,start,end);c.lineWidth=lw;c.strokeStyle=col;c.stroke()
 }
 // A drafting grid centered on the apparatus. The two coloured paths use actual joint projections.
 c.lineCap='round';
 for(const u of [.12,.88])for(const v of [.29,.8]){
   const x=u*w,y=v*h;line(c,[x-4,y],[x+4,y],'#7595c99c');line(c,[x,y-4],[x,y+4],'#7595c99c')
 }
 c.save();c.translate(mid,ground);c.scale(1,.18);
 const light=c.createRadialGradient(0,0,1,0,0,w*.38);
 light.addColorStop(0,'#1223459e');light.addColorStop(.22,'#172c5552');light.addColorStop(.53,'#4265ac1c');light.addColorStop(1,'#3461bd00');
 c.fillStyle=light;c.fillRect(-w/2,-w/2,w,w);c.restore();
 for(let i=0;i<5;i++)ring(mid,ground,w*(.123+i*.059),w*(.024+i*.0113),['#426bc8a3','#1653e2a1','#688ed077','#8ca7dd55','#91abd936'][i]);
 for(let i=0;i<144;i++){
   const u=i*tau/144,d=i%12===0?.022:i%3===0?.012:.007;
   line(c,[mid+w*.241*Math.cos(u),ground+w*.046*Math.sin(u)],[mid+w*(.241+d)*Math.cos(u),ground+w*(.046+.19*d)*Math.sin(u)],i%12===0?'#2e59b999':'#789ad172');
 }
 ring(mid,ground,w*.182,w*.0353,'#164fea',1.9,.28+index*tau/55,1.38+index*tau/55);
 if(!projected||!trails)return;
 const path=(j,p)=>[projected[(j+550)%55][p*2]*w,projected[(j+550)%55][p*2+1]*h];
 for(let k=0;k<2;k++){
   const col=k===0?'23,77,230':'248,92,33';
   c.beginPath();
   for(let j=-55;j<=0;j++){
    const [x,y]=path(index+j,k),[u,v]=path(index+j+1,k);
    if(j===-55)c.moveTo((x+path(index+j-1,k)[0])/2,(y+path(index+j-1,k)[1])/2);
    c.quadraticCurveTo(x,y,(x+u)/2,(y+v)/2)
   }
   c.strokeStyle='rgba('+col+',.41)';c.lineWidth=1.18;c.stroke();
   for(let j=28;j>0;j--){
     const t=1-j/29,from=path(index-j,k),to=path(index-j+1,k);
     line(c,from,to,'rgba('+col+','+(.97*t)+')',2.5*t+.3);
     line(c,from,to,'rgba('+col+','+(.1*t)+')',8*t+.6)
   }
   for(let j=0;j<55;j+=5){
     const [x,y]=path(j,k);dot(c,x,y,2.15,'white');dot(c,x,y,1.5,'rgba('+col+',.75)')
   }
 }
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
 ['A1','Human reconstruction','ViTPose finds 2D joints and GVHMR estimates 3D poses. We review hand exchanges, leg lifts and turn endpoints in the video, then align a human template to these events. Measuring the leg sweep relative to the torso separates a spindle from an ordinary circle. In 33 of 42 reviewed windows, the lower wrist agreed with the supporting side in the video.','Video keypoints and 3D reconstruction','人体动作重建','ViTPose 提取二维关节，GVHMR 估计三维姿态。我们人工复核换手、抬腿与转体终点，按这些时刻对齐人体模板。以躯干为参照计算摆腿相位，区分双腿绕盘和身体转向。42 个复核窗口中，有 33 个窗口的较低侧手腕与视频支撑侧一致。','视频关键点与三维人体重建'],
 ['A2','R1 retargeting','We sample a paired R1 template at the same phase. The robot can roll its fist even when the lowest point barely moves. We therefore limit both the travel of the lowest patch across the disk and the tangential motion of the fist surface through that patch.','R1 reference in Viser','R1 动作重定向','按同一相位采样配对的 R1 模板。即使最低点几乎不动，拳面仍可能滚动。为此，我们同时约束最低区域在盘面上的移动，以及经过该区域的拳面切向运动。','Viser 中的 R1 参考轨迹','reference'],
 ['B','Tracking teacher','An MLP encodes upcoming reference poses into a motion intent. The decoder combines that intent with proprioception and the measured disk offset to correct the current joint reference. In the proposed training interface, each corrected target is paired with the reference time that produced it.','Reference tracking in MuJoCo','运动跟踪教师','多层感知机将未来参考姿态编码为运动意图。解码器结合运动意图、本体感知和实测盘心偏移，修正当前参考关节角。教师给出的控制目标与参考时刻一一对应，可用于训练学生策略。','MuJoCo 参考轨迹跟踪','tracking'],
 ['C','Residual diffusion training','We propose training a diffusion Transformer to predict how the teacher would adjust a base action. The model receives the motion script, phase, recent robot state, support estimate and disk offset. Two classifiers would guide sampling toward the requested style and successful support.','Proposed student training objective','残差扩散训练','我们拟用扩散 Transformer 学习教师目标与基础目标之差。模型接收动作脚本、相位、本体状态历史、支撑估计与盘心偏移。风格与支撑分类器分别引导采样，使动作符合指定风格并保持支撑。','拟议的学生策略训练目标'],
 ['D','Closed-loop generation','The proposed controller reads a script such as three circles followed by three spindle revolutions. A frozen decoder supplies a base target at the matching phase. The controller would add a bounded correction, apply only the first target of an eight-step plan, and replan at 50 Hz.','Style and speed command example','闭环动作生成','脚本指定风格与圈数，例如先做三圈并腿全旋，再做三圈转体全旋。按照设计，冻结的解码器根据相位给出基础目标，生成策略叠加有界修正。控制器每次仅执行八步计划的首个目标，以 50 Hz 重新规划。','风格与转速指令示例','speed']
];
let step=0,methodOn=!reduced,paired,frameT=0;
function choose(i){
 step=i;methodOn=!reduced;
 for(const [j,e] of [...$('choices').children].entries()){
  e.firstChild.setAttribute('aria-expanded',String(i===j));e.firstChild.setAttribute('aria-disabled',String(i===j));e.lastChild.hidden=i!==j;e.querySelector('use').setAttribute('href',i===j?'#minus':'#plus')
 }
 const r=steps[i],v=$('stepfilm');v.pause();v.hidden=!r[7];$('human').hidden=!!i;
 $('residual').hidden=i!==3;$('methodplay').hidden=i===3;
 if(r[7]){v.src='media/'+r[7]+'.mp4';v.poster='media/'+r[7]+(i===1?'.png':'.jpg')}
 $('methodcaption').textContent=tr(r[3],r[6]);$('freq').textContent=i<2?'50 Hz':i===3?'A⁰ − B':'MuJoCo';
 methodToggle(methodOn);if(!i)skeleton()
}
function methodToggle(on){
 methodOn=on;$('methodplay').innerHTML=icon(on?'pause':'play');$('methodplay').setAttribute('aria-label',on?tr('Pause example','暂停演示'):tr('Play example','播放演示'));
 if(steps[step][7]&&on&&inView($('stepfilm')))$('stepfilm').play().catch(()=>{});else $('stepfilm').pause()
}
new IntersectionObserver(([entry])=>{
 if(!entry.isIntersecting)$('stepfilm').pause();
 else if(steps[step][7]&&methodOn&&!$('screen').open&&!$('figureView').open)$('stepfilm').play().catch(()=>{})
}).observe($('stepfilm'));
$('methodplay').onclick=()=>methodToggle(!methodOn);
function skeleton(){
 if(!paired||step)return;const a=initCanvas($('human'));if(!a)return;
 const [c,w,h]=a,n=Math.floor(frameT/20)%paired.human.length;
 c.textAlign='center';c.font='500 '+(w<425?12:14)+'px Plex,monospace';c.fillStyle='#465570';
 c.fillText(tr('2D keypoints','二维关键点'),w*.25,h*.14);c.fillText(tr('3D reconstruction','三维重建'),w*.75,h*.14);
 line(c,[w/2,h*.08],[w/2,h*.9],'#e0e7f1');
 for(let dim=0;dim<2;dim++){
  const cx=w*(.25+.5*dim),z=Math.min(.226*w,.38*h),y=h*.52;
  const point=(f,j)=>{const p=paired[dim?'human':'camera'][f][j],s=z*.001;
   return dim?[cx+(p[0]*.76-p[1]*.65)*s,y+(464-p[2]+.19*(p[0]*.65+p[1]*.76))*s]:[cx+s*p[0],y+s*p[1]]};
  if(!dim){
   for(let i=-2;i<=2;i++){line(c,[cx-z*.87,y+z*i*.37],[cx+z*.87,y+z*i*.37],'#e1ebfe');line(c,[cx+z*i*.37,y-z*.87],[cx+z*i*.37,y+z*.87],'#e1ebfe')}
  }else{
   c.strokeStyle='#c0cfe9';c.lineWidth=1;
   for(let j=1;j<=4;j++){c.beginPath();c.ellipse(cx,y+z*.464,z*j*.2,z*j*.045,0,0,tau);c.stroke()}
   c.fillStyle='#b3c4df';c.fillRect(cx-z*.17,y+z*.064,z*.34,z*.4);c.beginPath();c.ellipse(cx,y+z*.064,z*.17,z*.041,0,0,tau);c.fillStyle='#efad70';c.fill()
  }
  for(let j=1;j<22&&j<=n;j++)line(c,point(n-j,10),point(n-j+1,10),'rgba(42,96,220,'+((22-j)*.032)+')',1.8);
  c.lineCap='round';
  for(const [u,v] of [[0,1],[0,2],[2,4],[1,3],[3,5],[0,6],[1,7],[6,7],[6,8],[7,9],[8,10],[9,11],[12,0],[12,1]]){
    line(c,point(n,u),point(n,v),u%2?'#ed672f':'#174fe4',dim?Math.max(3,z*.042):2.2)
  }
  for(let j=0;j<=12;j++){const [x,y]=point(n,j);dot(c,x,y,j===12?z*.07:Math.max(2.4,z*.03),j===12?'#253954':'#293d67')}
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
 const [c,w,h]=a,start=55,base=h-21,top=10;
 const X=j=>start+(w-start-8)*j/(cols.length-1),Y=y=>base-y/200*(base-top);
 c.font='12px Plex,monospace';c.textAlign='right';
 for(const y of [0,20,50,100,150,200]){
   c.setLineDash(y===20?[4,4]:[]);
   line(c,[start-6,Y(y)],[w,Y(y)],y===20?'#e76129':'#d9e1ed');c.fillStyle=y===20?'#b44417':'#63748e';c.fillText(y===200?'200 mm':y,start-8,Y(y)+4)
 }
 c.setLineDash([]);
 cols.forEach(([b,r],i)=>{
  const x=X(i),y1=Y(b),y2=Y(r),sel=i===active;
  line(c,[x,y1],[x,y2],sel?'#284998':'#b2c3dd86',sel?2:1);
  const size=sel?5:Math.min(3,(w-start)/cols.length*.36);
  dot(c,x,y1,size,'#8da2bf');dot(c,x,y2,size,'#154ce2')
 });
 if(active>=0&&cols[active]){
  const [b,r,h]=cols[active],el=$('plotTip');el.hidden=false;
  el.textContent=h+' cm  ·  '+b.toFixed(2)+' → '+r.toFixed(2)+' mm';
  el.style.left=Math.max(0,Math.min(w-el.offsetWidth,X(active)-el.offsetWidth/2))+'px';el.style.top=Math.max(1,Y(b)-40)+'px'
 }else $('plotTip').hidden=true
}
all('#heights button').forEach(el=>el.onclick=()=>{height=+el.dataset.height;active=-1;all('#heights button').forEach(b=>b.setAttribute('aria-pressed',String(b===el)));plot()});
$('chart').onpointermove=e=>{active=Math.min(cols.length-1,Math.max(0,Math.round((e.offsetX-55)/($('chart').clientWidth-63)*(cols.length-1))));plot()};
$('chart').onpointerleave=()=>{active=-1;plot()};
loadJSON('displacement.json').then(d=>{stats=d;plot()});
const order='CCCSSSCTTTTTCC';
function waveform(){
 if(!sequence)return;const a=initCanvas($('sequence'));if(!a)return;
 const [c,w]=a,i=+$('time').value,{gap,support,boundaries:b}=sequence;
 const n=b.findIndex(j=>j>i)-1;
 const X=f=>w*f/gap.length, x=X(i),Y=v=>83-v/12;
 const tag={C:tr('Circle','并腿全旋'),T:tr('Flair','托马斯全旋'),S:tr('Spindle','转体全旋')};
 $('cycles').innerHTML=order.split('').map((s,j)=>'<span class="'+s+(j===n?' current':'')+'" style="flex:'+(b[j+1]-b[j])+'" title="'+tag[s]+'">'+s+'</span>').join('');
 for(const z of b)line(c,[X(z),0],[X(z),140],'#dde4ee');
 c.font='12px Plex,monospace';c.strokeStyle='#154ce2';c.lineWidth=1.7;c.beginPath();
 gap.forEach((g,j)=>c.lineTo(X(j),Y(g)));c.stroke();
 c.fillStyle='#435472';c.fillText(tr('Ankle separation','踝间距'),5,20);
 for(let j=0;j<2;j++){
  const y=98+j*17;c.fillStyle='#e6ebf4';c.fillRect(0,y,w,12);c.fillStyle=j?'#209d8c':'#6486d7';
  support.forEach((v,f)=>{if(v&(1<<j))c.fillRect(X(f),y,w/761+1,12)})
 }
 c.fillStyle='#536685';c.fillText(tr('Left / right fist near disk','上排左拳 · 下排右拳接近盘面'),4,147);
 line(c,[x,0],[x,132],'#254677cb',1.25);dot(c,x,Y(gap[i]),4,'#154ce2');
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
$('close').onclick=()=>$('screen').close();$('screen').onclose=()=>$('movie').pause();
$('screen').onclick=e=>{if(e.target===$('screen')){const r=e.target.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)e.target.close()}};
// Pop out the original high-resolution paper figures. Each zoom keeps the same center point.
const figDialog=$('figureView'),pane=$('viewport'),photo=$('fullFig');
let zoom=1,pan;
function zoomTo(scale,reset=false){
 const x=(pane.scrollLeft+pane.clientWidth/2)/photo.offsetWidth;
 const y=(pane.scrollTop+pane.clientHeight/2)/photo.offsetHeight;
 zoom=Math.min(5,Math.max(1,scale));
 const fitWidth=Math.min(pane.clientWidth,innerHeight*.774*photo.naturalWidth/photo.naturalHeight);
 photo.style.width=Math.round(fitWidth*zoom)+'px';
 $('fit').textContent=Math.round(zoom*100)+'%';
 $('out').disabled=zoom<=1;$('in').disabled=zoom>=5;
 pane.style.cursor=zoom>1?'grab':'default';
 pane.scrollLeft=reset?0:x*photo.offsetWidth-pane.clientWidth/2;
 pane.scrollTop=reset?0:y*photo.offsetHeight-pane.clientHeight/2;
}
all('.figure').forEach(btn=>btn.onclick=async()=>{
 const thumb=btn.querySelector('img');
 $('figName').textContent=tr(btn.dataset.caption,btn.dataset.captionCn);
 photo.alt=thumb.alt; photo.src=thumb.src;
 await photo.decode();
 figDialog.showModal();zoomTo(pane.clientWidth<720?2:1,true);$('figClose').focus({preventScroll:true})
});
$('out').onclick=()=>zoomTo(zoom-.5);$('in').onclick=()=>zoomTo(zoom+.5);
$('fit').onclick=()=>zoomTo(1,true);$('figClose').onclick=()=>figDialog.close();
figDialog.onclick=e=>{if(e.target===figDialog&&e.clientY!==0){
 const r=figDialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)figDialog.close()
}};
pane.onpointerdown=e=>{
 if(e.pointerType!=='mouse'||zoom===1||e.button!==0)return;
 pan=[e.clientX+pane.scrollLeft,e.clientY+pane.scrollTop];pane.setPointerCapture(e.pointerId);pane.style.cursor='grabbing'
};
pane.onpointermove=e=>{if(pan){pane.scrollLeft=pan[0]-e.clientX;pane.scrollTop=pan[1]-e.clientY}};
pane.onpointercancel=pane.onpointerup=()=>{pan=null;pane.style.cursor=zoom>1?'grab':'default'};
figDialog.addEventListener('keydown',e=>{
 if(e.key==='+'||e.key==='=')zoomTo(zoom+.5);
 if(e.key==='-')zoomTo(zoom-.5);
 if(e.key==='0')zoomTo(1,true)
});
window.addEventListener('resize',()=>{if(figDialog.open)zoomTo(zoom)});

function language(){
 document.documentElement.lang=zh?'zh':'en';
 all('[data-cn]').forEach(el=>{if(!('en'in el.dataset))el.dataset.en=el.textContent;el.textContent=tr(el.dataset.en,el.dataset.cn)});
 $('movie').setAttribute('aria-label',tr('Simulation playback','仿真回放'));
 $('speed').title=tr('Playback speed','切换播放速度');
 $('full').title=tr('Expand motion viewer','放大查看');
 $('animate').title=tr('Play or pause','播放或暂停');
 $('lang').title=tr('切换到中文','Switch to English');
 $('path').title=tr('Ankle paths','脚踝轨迹');
 $('path').setAttribute('aria-label',$('path').title);
 $('fit').title=tr('Fit to window','适应窗口');
 $('in').title=tr('Zoom in','放大');$('out').title=tr('Zoom out','缩小');
 $('choices').innerHTML=steps.map((r,i)=>'<div class="choice"><button aria-controls="step'+i+'">'+'<span>'+r[0]+'</span>'+tr(r[1],r[4])+icon('plus')+'</button><p id="step'+i+'">'+tr(r[2],r[5])+'</p></div>').join('');
 all('.choice button').forEach((b,i)=>b.onclick=()=>{if(i!==step)choose(i)});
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
 if(!$('screen').open&&!figDialog.open&&!document.hidden){
  if(moving&&t-lastTick>=20/speed&&inView($('viewer'))){
   const stepTime=20/speed;lastTick+=stepTime;if(t-lastTick>stepTime*2)lastTick=t;
   const next=(index+1)%55;if(cached[next]?.complete&&cached[next]?.naturalWidth)seek(next)
  }
  if(methodOn&&!step&&inView($('human'))){frameT+=dt;if(t-drawTime>24){skeleton();drawTime=t}}
 }
 requestAnimationFrame(tick)
}
requestAnimationFrame(tick);
