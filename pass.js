'use strict';
const work=[
 ['AutoPilot Reports','Databases','JusDB · Reporting','How do you get database reports to the people who need them?','I built the configuration interface and backend for scheduled PDF reports. Teams can choose daily or weekly delivery and select a destination.','The delivery step supports Slack bots, Slack and Microsoft Teams webhooks, and email. Failed deliveries can be retried.','Configuration → Schedule → PDF → Delivery'],
 ['NeuralStream','Applied AI','FastAPI · Qwen3-VL · Qdrant','Find a moment in hours of footage without knowing its timestamp.','I indexed descriptions of short clips with Sentence Transformers. A query such as “someone with a bag near the entrance” retrieves matching descriptions. Camera and time filters narrow the search.','The vision model samples frames from the matching clips for follow-up questions. Indexing a completed ten-second clip took about three seconds on an RTX 5090. Stored timestamps let interrupted jobs skip finished clips.','Video → Captions → Vector search → Frame review'],
 ['CampusSentinel','Computer vision','DeepStream · TensorRT · Redis','How many people entered a zone, and when did it get crowded?','I separated RTSP capture from GPU inference with ZeroMQ. Tracking compares successive positions against virtual lines and counts people in polygonal zones.','Two live 4 MP streams ran at 25–30 FPS each on an RTX 5090. Operators can update zones and review events in the dashboard. Campus footage stays private.','Camera → Detection → Tracking → Zone alerts'],
 ['DroneX','Computer vision','YOLOv11 · DeepSORT · Flask','Locate moving targets from the air while keeping alerts off the video processing thread.','A Jetson Nano streams frames over ZeroMQ to an RTX 4050. DeepSORT tracks detections, and a background queue handles WhatsApp alerts.','The models trained on VisDrone ran at 16–24 FPS on 640 × 640 frames. The project reached the Cyberthon 2025 finals.','Jetson Nano → GPU → Tracks → Map and alerts','Cyberthon_Project.mp4'],
 ['Schema change review','Databases','MySQL · Flask · Temporal','Could a new index delay a replica or keep queries waiting?','I built checks for metadata locks, transaction age and replica lag before a schema change. The workflow can warn the operator, require approval or block the operation.','I tested index builds under replication load in a lab and tied workflow status to audit records so engineers could trace each request.','DDL → Database checks → Decision → Audit'],
 ['Robot navigation','Robotics','ROS 2 · LiDAR · Nav2','Plan a route through an unfamiliar space.','I used LiDAR scans and SLAM Toolbox to construct an occupancy grid. Nav2 computes a route, then a DWB controller adapts local motion around obstacles.','The navigation stack ran on a Jetson AGX Orin aboard a skid-steer robot.','Scan → Map → Plan → Motion','AMR.mp4']
];
const $=s=>document.querySelector(s);
const dlg=$('dialog'),body=$('#body'),nav=$('nav'),home=$('#home'),stage=$('.stage');
let page='',historyStack=[],still=matchMedia('(prefers-reduced-motion: reduce)').matches;
const num=i=>String(i+1).padStart(2,'0');
const link=(go,name)=>'<button data-go="'+go+'">'+name+'</button>';
const resume='<a href="assets/resume.pdf" target="_blank" rel="noopener">Résumé ↗</a>';
const curve='cubic-bezier(.17,.8,.26,1)';
function enter(el,delay=0){
 if(still)return;
 el.animate([{opacity:0,translate:'0 24px',clipPath:'inset(0 0 100%)'},{opacity:1,translate:'0 0',clipPath:'inset(0)'}],{duration:500,delay,easing:curve,fill:'backwards'})
}
function reveal(el){el.querySelectorAll('h2,h3,p,.type,.tools,.links,form,#log,.row').forEach((e,i)=>enter(e,i*36))}
function menuOpen(on){
 nav.classList.toggle('open',on);$('.toggle').setAttribute('aria-expanded',on);
 if(on)[...nav.children].forEach((el,i)=>enter(el,35*i))
}
$('.toggle').onclick=()=>menuOpen(!nav.classList.contains('open'));
function moveToSection(id){
 if(!$('#journey').hidden)$('#leave').click();
 menuOpen(false);
 if(dlg.open)dlg.close();
 const el=id==='home'?$('.runway'):document.getElementById(id);
 if(!el)return;
 clearTimeout(jumpTimer);
 if(id==="work"&&!still&&scrollY<heroH*.5){el.scrollIntoView({behavior:"smooth"});return}
 if(!still&&Math.abs(el.getBoundingClientRect().top)>innerHeight*1.3){
  const curtain=document.createElement('div');
  curtain.style.cssText='position:fixed;inset:0;z-index:11;background:linear-gradient(108deg,#260e0d,#ac2011 92%,#ee4d2f);pointer-events:none';
  document.body.append(curtain);
  const shape=x=>'polygon('+(x-18)+'% 0,'+x+'% 0,'+(x-20)+'% 100%,'+(x-38)+'% 100%)';
  curtain.animate([{clipPath:shape(0)},{clipPath:'polygon(-30% 0,125% 0,105% 100%,-50% 100%)',offset:.44},{clipPath:shape(145)}],{duration:460,easing:'ease-in-out'}).onfinish=()=>curtain.remove();
  jumpTimer=setTimeout(()=>el.scrollIntoView(),190)
 }else el.scrollIntoView({behavior:still?'instant':'smooth'})
}
document.addEventListener('click',e=>{
 const anchor=e.target.closest('a[href^="#"]');
 if(!anchor||e.ctrlKey||e.metaKey)return;
 e.preventDefault();moveToSection(anchor.hash.slice(1));
});
const facts=[
 'I built scheduled PDF reports delivered through Slack bots, Slack and Teams webhooks, or email.',
 'A ten-second video clip took about three seconds to index on an RTX 5090.',
 'Two live 4 MP cameras ran at 25–30 frames per second each.',
 'The drone pipeline tracked objects at 16–24 FPS while alerts ran in a separate queue.',
 'I built checks for metadata locks, open transactions and replica lag before schema changes.',
 'A skid-steer robot mapped its surroundings with LiDAR and planned routes around obstacles.'
];
const landscapes=['castle','forest','field','peaks','village','stable'];
let selected=-1,scene;
function preview(i){
 if(i===selected)return;
 const forward=i>selected;
 selected=i;
 document.querySelectorAll('.project').forEach((b,j)=>b.classList.toggle('selected',i===j));
 const last=scene;
 scene=new Image();scene.alt='';scene.src=landscapes[i]+'.webp';
 const next=scene;
 const present=()=>{
  if(next!==scene)return;
  const box=$('.scenes');box.append(next);
  if(still||!box.firstElementChild||box.children.length===1)box.replaceChildren(next);
  else{
   const cut=forward?'polygon(115% 0,115% 0,100% 100%,100% 100%)':'polygon(0 0,0 0,-15% 100%,-15% 100%)';
   next.animate([{clipPath:cut,transform:'scale(1.14)'},{clipPath:'polygon(0 0,115% 0,100% 100%,-15% 100%)',transform:'scale(1)'}],{duration:510,easing:curve}).onfinish=()=>{if(next===scene)box.replaceChildren(next)};
  }
 };
 next.decode().then(present).catch(()=>{if(last&&next===scene)scene=last});
 $('.preview p').textContent=facts[i];$('.preview small').textContent=work[i][2];enter($('.preview'))
}
work.forEach((m,i)=>{
 const b=document.createElement('button');b.className='project';b.dataset.go=i;
 b.innerHTML='<small>'+num(i)+'</small><strong>'+m[0]+'</strong><b>↗</b>';
 b.onpointerenter=e=>{if(e.pointerType==='mouse')preview(i)};
 b.onfocus=()=>preview(i);$('#list').append(b)
});
preview(0);

$('#jobs').innerHTML=entry('Oct 2026 — Present','Software Engineer · JusDB Technologies','I own AutoPilot Reports and build MySQL schema checks, workflow tracking and read-only database diagnostics.')+entry('Apr — Sep 2026','Backend Engineering Intern · JusDB Technologies','I connected Flask APIs to Temporal for database provisioning and built PostgreSQL views to investigate slow queries, blocking and idle transactions.')+entry('May — Jun 2024','Computer Vision Intern · Nextbrain Technologies','I built an OpenCV motion detector for retail footage and tuned filters to distinguish movement from changes in lighting.');
function title(a,b){return '<div class="type">'+a+'</div><h2 id="title">'+b+'</h2>'}
function entry(a,b,c){return '<div class="entry"><div class="type">'+a+'</div><h3>'+b+'</h3><p>'+c+'</p></div>'}
function go(id,remember=true){
 menuOpen(false);
 if(['home','world','work','kit','experience','contact','about'].includes(id)){
  moveToSection(id==='world'?'work':id);return
 }
 if(remember&&dlg.open&&id!==page)historyStack.push(page);
 page=id;$('#back').textContent=historyStack.length?'← Back':'← Portfolio';
 let html='';
 if(id==='terminal'){
 html=title('Local commands · /','Terminal')+'<div id="log" aria-live="polite">jegan@pass ~ $ whoami\nSoftware Engineer · JusDB · Coimbatore\n\nType help, or ask about a project.</div><form><label for="cmd">~ $</label><input id="cmd" aria-label="Command" autocomplete="off" autocapitalize="off" spellcheck="false"><button>Run ↵</button></form><div class="quick">'+['ls','open 2','experience','show database work','kit','help'].map(c=>'<button>'+c+'</button>').join('')+'</div>'
 }else{
 const i=Number(id),m=work[i];
 html=title(num(i)+' / '+m[2],m[0])+'<h3>'+m[3]+'</h3><p>'+m[4]+'</p><div class="tools">'+m[6]+'</div><p>'+m[5]+'</p>'+(m[7]?'<video controls preload="none" playsinline aria-label="'+m[0]+' demo" src="assets/'+m[7]+'"></video>':'')+'<div id="guide"></div><div class="links"><button id="tour">▷ Guided walkthrough</button>'+(i===3?'<a href="https://github.com/Jegan-Pranav/DroneX-Surveillance-System">GitHub ↗</a>':'')+link('work','All work')+'</div>'
 }
 body.innerHTML=html;if(!dlg.open)dlg.showModal();dlg.scrollTop=0;$('#close').focus({preventScroll:true});
 reveal(body);if(id==='terminal')initTerminal();
 if($('#tour'))$('#tour').onclick=()=>guide(work[+id]);
}
const notes=[
 ['Choose a report, the recipients and a daily or weekly cadence.','A scheduled run starts without someone opening the dashboard.','The backend generates a PDF for that run.','Slack bots, webhooks and email handle delivery. A failed send can be retried.'],
 ['Divide incoming video into ten-second clips and keep each start time.','Qwen3-VL describes the visual events in each clip.','Sentence Transformers encodes text so Qdrant can retrieve related clips, narrowed by camera and time.','The model examines frames from the retrieved clips to answer follow-up questions.'],
 ['Two 4 MP cameras send RTSP streams to the ingestion layer.','ZeroMQ passes frames into GPU inference for person and vehicle detection.','Track positions across consecutive frames to tell which direction an object crossed a line.','Count tracks inside each polygon and surface threshold events on the dashboard.'],
 ['Capture frames on the Jetson Nano attached to the drone.','Stream frames over ZeroMQ to an RTX 4050 for YOLO inference.','DeepSORT associates new detections with existing tracks.','Display detections on a live map and queue notifications off the processing thread.'],
 ['Start with the proposed MySQL schema change.','Inspect transaction age, metadata locks and replica lag.','Choose a warning, approval or block based on the findings.','Link workflow state and audit records to make the request traceable.'],
 ['Collect LiDAR distances from the robot.','SLAM Toolbox turns sensor observations into an occupancy grid.','Nav2 finds a route to the destination.','DWB selects local motion to steer around obstacles.']
];
function guide(m){
 const list=m[6].split(' → ');let step=0;
 const draw=()=>{
 const final=step===list.length-1;
 $('.tools').innerHTML=list.map((label,i)=>'<span class="node '+(i===step?'lit':'')+'">'+label+'</span>').join(' → ');$('#guide').innerHTML='<div class="guide"><div class="type">Walkthrough · '+num(step)+'</div><h3>'+list[step]+'</h3><p>'+notes[work.indexOf(m)][step]+'</p><button id="advance">'+(final?'Finish':'Next step →')+'</button></div>';
 $('#advance').onclick=()=>{if(final){$('#guide').replaceChildren();$('#tour').focus()}else{step++;draw()}};
 reveal($('#guide'));$('#guide').scrollIntoView({block:'nearest'});$('#advance').focus({preventScroll:true})
 };draw()
}
const commands=[];
function initTerminal(){
 const cmd=$('#cmd'),log=$('#log');let ptr=commands.length;cmd.focus();
 function run(v){
 const s=v.trim().toLowerCase();if(!s)return;commands.push(v);ptr=commands.length;cmd.value='';
 let answer='Try help, ls or open 1.';
 if(s==='clear'){log.textContent='';return}
 if(s==='exit'){dlg.close();return}
 if(['work','experience','contact','about','kit','world','home'].includes(s))return go(s);
 if(/^open [1-6]$/.test(s))return go(String(+s.slice(-1)-1));
 if(s==='help')answer='ls · open 1–6 · work · kit · about · experience · contact · whoami · clear · exit\nSearch by project, technology or topic. ↑ ↓ recall commands.';
 else if(s==='whoami')answer='Jegan Pranav P · Software Engineer at JusDB';
 else{
 const words=s.replace(/databases?/g,'mysql reports').split(/[^a-z0-9]+/).filter(w=>w.length>2&&!['show','work','about','what','the','with','where','does','for','has','can','you','his','project','projects','tell','jegan','how','and','did'].includes(w));
 const hits=work.map((m,i)=>({i,m})).filter(({m})=>s==='ls'||s==='projects'||words.some(w=>m.join(' ').toLowerCase().includes(w)));
 if(hits.length)answer=hits.map(({i,m})=>num(i)+' '+m[0]+(s==='ls'?'':' — '+m[3])).join('\n')+'\nType open followed by a number, e.g. open '+(hits[0].i+1)+'.'
 }
 log.textContent+='\n~ $ '+v+'\n'+answer;cmd.focus();dlg.scrollTop=dlg.scrollHeight
 }
 $('form').onsubmit=e=>{e.preventDefault();run(cmd.value)};
 $('.quick').onclick=e=>{if(e.target.matches('button'))run(e.target.textContent)};
 cmd.onkeydown=e=>{if(['ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();ptr=Math.max(0,Math.min(commands.length,ptr+(e.key==='ArrowUp'?-1:1)));cmd.value=commands[ptr]||''}}
}
document.addEventListener('click',e=>{const a=e.target.closest('[data-go]');if(a)go(a.dataset.go)});
$('#close').onclick=()=>dlg.close();$('#back').onclick=()=>historyStack.length?go(historyStack.pop(),false):dlg.close();
dlg.onclose=()=>{body.replaceChildren();historyStack=[]};
addEventListener('keydown',e=>{
 if(dlg.open)return;
 if(e.key==='Escape')menuOpen(false);
 if(e.key==='/'&&!e.ctrlKey&&!e.metaKey){e.preventDefault();go('terminal')}
});
function time(){$('time').textContent=new Date().toLocaleTimeString('en-GB',{timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit'})+' IST'}
time();setInterval(time,15000);
let audio,music;
function chime(hz){
 if(!audio||audio.state!=='running'||document.hidden)return;
 const o=audio.createOscillator(),v=audio.createGain(),t=audio.currentTime;
 o.frequency.value=hz;v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(.045,t+.045);v.gain.exponentialRampToValueAtTime(.0001,t+3.8);o.connect(v);v.connect(audio.destination);o.start();o.stop(t+4)
}
$('#sound').onclick=async()=>{
 audio??=new AudioContext();
 if(music){clearInterval(music);music=null;await audio.suspend()}
 else{await audio.resume();let n=0;const tune=()=>{chime([146.83,220,293.66,329.63,440,349.23,220,196][n++%8]);if(n%4===1)chime(73.42)};tune();music=setInterval(tune,1650)}
 $('#sound').classList.toggle('on',!!music);$('#sound span').textContent=music?'Sound on':'Sound off'
}

// Each object leads to a project using the corresponding tools.
const kit=[
 ['Katana','Databases','MySQL · PostgreSQL · Flask · Temporal',4,
 'M23 94L41 76Q87 39 104 10Q99 36 46 81L28 99ZM34 71L52 89M41 76L46 81M28 90L33 94M32 86L37 90M36 82L41 86M47 76Q85 43 98 23'],
 ['Scroll','Backend','Python · Flask · Webhooks · Slack API',0,
 'M24 23H87Q98 23 98 33V86Q98 94 90 94H26Q34 91 34 82V34Q34 23 24 23ZM24 23Q14 23 14 33V37H34M26 94Q16 94 16 84H80Q80 94 90 94M80 84V80H34M46 38H82M46 46H75M46 54H80M46 62H63M72 61H84V73H72Z'],
 ['Lens','Computer vision','DeepStream · TensorRT · YOLO · ZeroMQ',2,
 'M60 14A46 46 0 1 0 60 106A46 46 0 1 0 60 14M60 20A40 40 0 1 0 60 100A40 40 0 1 0 60 20M20 60L48 41H95M40 25L68 41L91 85M80 25L80 61L55 100M100 60L70 79H25M80 95L49 79L28 36M40 95L40 60L65 20'],
 ['Compass','Robotics','ROS 2 · LiDAR · SLAM Toolbox · Nav2',5,
 'M60 17A43 43 0 1 0 60 103A43 43 0 1 0 60 17M60 22A38 38 0 1 0 60 98A38 38 0 1 0 60 22M60 11V30M60 90V109M11 60H30M90 60H109M37 84L51 51L84 36L69 69ZM51 51L69 69M37 84L84 36']
];

function unpack(i){

 const [,,stack,id]=kit[i];
 [...$('.gear').children].forEach((el,j)=>el.setAttribute('aria-pressed',i===j));
 $('#loadout').innerHTML='<p>'+stack+'</p>'+link(id,'See '+work[id][0]+' ↗');
 enter($('#loadout'));drawLand();
}
kit.forEach(([item,name,,,path],i)=>{
 const button=document.createElement('button');
 button.innerHTML='<svg viewBox="0 0 120 120" aria-hidden="true"><path d="'+path+'"/></svg><small>'+item+'</small>'+name;
 button.onclick=()=>{unpack(i);slash()};
 $('.gear').append(button)
});

// Ink stroke sweeps diagonally across the artwork and throws off sparks.
function slash(){
 if(still)return;
 const brush=document.createElement('div');
 brush.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:22;background:linear-gradient(155deg,#fff1ba,#ff4a23 57%,#921605);clip-path:polygon(0 82%,41% 52%,100% 15%,54% 46%,100% 13%,48% 51%,0 84%,23% 66%)';
 document.body.append(brush);
 brush.animate([{transform:'translate(-105%,70%)'},{transform:'none',offset:.45},{transform:'translate(104%,-70%)',opacity:0}],{duration:390,easing:'ease-out'}).onfinish=()=>brush.remove();
}
document.addEventListener('click',e=>{if(e.target.closest('.primary,.project,#tour,#advance'))slash()},true);
const ring=$('.pointer'),wind=$('#wind'),hair=$('#strands'),land=$('#terrain');
const day=$('#day'),silver=$('#silver'),grass=silver.getContext('2d'),chapter=$('.chapter');
let jumpTimer,scrollDepth=0,workDepth=0,sunny=false,themeAt=-10,themeFrom=0;
try{sunny=localStorage.getItem('jp-light')==='day'}catch{}
function themeUI(){
 document.body.classList.toggle('sunny',sunny);
 $('#theme').setAttribute('aria-checked',sunny);
 $('#theme').title=sunny?'Switch to moonlight':'Switch to daylight';
 document.querySelector('meta[name="theme-color"]').content=sunny?'#eedfc9':'#100f0e'
}
function themeLevel(){
 const u=still?1:min(1,(clock-themeAt)/.46);
 return themeFrom+(Number(sunny)-themeFrom)*u*u*(3-2*u)
}
$('#theme').onclick=()=>{
 themeFrom=themeLevel();themeAt=clock;sunny=!sunny;
 try{localStorage.setItem('jp-light',sunny?'day':'moon')}catch{}
 themeUI();menuOpen(false);
 if(scrollDepth>.15&&scrollDepth<1.8)scrollTo(0,0);
 if(!still){slash();enter($('.intro'),85)}
 render()
};
themeUI();
const tufts=Array.from({length:430},()=>[Math.random(),Math.random(),Math.random()]);
const ctx=wind.getContext('2d'),pen=hair.getContext('2d'),ink=land.getContext('2d');
const {sin,cos,PI,min,max,abs}=Math;
let x=0,y=0,tx=0,ty=0,mouseX=-500,mouseY=-500,rx=mouseX,ry=mouseY,near=false,heroH=0,W=0,H=0,L=0,progress=0,landVisible=false,frame,clock=0,lastTime=0;
const leaves=Array.from({length:39},()=>[Math.random(),Math.random(),Math.random(),Math.random()]);
const leaf=new Path2D('M0 4L-6 5L-5 2L-11 -1L-6 -2L-8 -7L-3 -4L0 -13L2 -5L8 -8L6 -2L11 -1L5 2L6 4L1 4L0 10Z');
function resize(){
 W=home.clientWidth;H=heroH=home.clientHeight;L=$('#kit').clientHeight;
 const d=min(devicePixelRatio,2);
 for(const [c,w,h] of [[silver,W,H],[wind,W,H],[land,W,L],[hair,$('.figure').clientWidth,$('.figure').clientWidth]]){
  c.width=w*d;c.height=h*d;c.getContext('2d').scale(d,d);
 }
 sync();render()
}
function drawLand(){
 if(!landVisible&&!still)return;
 const t=still?0:clock;
 ink.clearRect(0,0,W,L);
 // Project successive contour lines through a moving pinhole camera.
 const horizon=L*.28,focal=max(W*.65,L*.86),travel=still?8:progress*14+sin(t*.28)*1.3;
 const eye=x*2.4+sin(t*.24)*.45;
 for(let row=116;row>=4;row--){
  const z=row-(travel-Math.floor(travel)),worldZ=row+Math.floor(travel);
  const depth=focal/z;
  const fog=Math.exp(-z*.025);
  const brightness=12+Math.round(75*(1-fog)+sin(worldZ*.75)*4);
  ink.fillStyle='rgb('+brightness+','+Math.round(brightness*.88)+','+Math.round(brightness*.8)+')';
  ink.beginPath();ink.moveTo(-5,L);
  for(let u=-5;u<=W+6;u+=5){
   const wx=(u-W/2)/depth+eye;
   const rough=sin(wx*.42+worldZ*.35)+.4*cos(wx*1.5-worldZ*.36)+.23*sin(wx*3.4+worldZ)+.1*sin(wx*8.7);
   const valley=abs(wx+3.5*sin(worldZ*.13));
   const elevation=min(10,valley*.43)*(1+rough*.31)+2.2*sin(worldZ*.28+wx*.11);
   ink.lineTo(u,horizon+depth*(8.7-elevation))
  }
  ink.lineTo(W+5,L);ink.fill()
 }
 const shade=ink.createLinearGradient(0,0,0,L);
 shade.addColorStop(0,'#110f0dd6');shade.addColorStop(.42,'#0c09084f');shade.addColorStop(1,'#100f0e');
 ink.fillStyle=shade;ink.fillRect(0,0,W,L)
}
function drawWind(t){
 ctx.clearRect(0,0,W,H);
 for(const [a,b,c,d] of leaves){
  const z=.3+1.4*d;
  const u=((a+t*(.023+c*.035)*z)%1)*(W+140)-70+30*x*z;
  const v=((b+t*.023*z)%1)*(H+110)-55+24*sin(t*1.7+12*a)+y*25;
  const r=(.16+d*d*.91)*min(1.2,W/940+.34);
  ctx.save();ctx.translate(u,v);ctx.rotate(t*(1+c)+b*9);ctx.scale(r*cos(t*2+a*12),r);
  ctx.globalAlpha=(.25+.65*c)*(u<W*.46?.49:1);ctx.fillStyle=d>.8?'#cf300d':'#ff642e';ctx.fill(leaf);ctx.restore()
 }
 // Thin gusts catch light in the lower half of the scene.
 for(let j=1;j<=7;j++){
  const phase=(t*.32+j*.301)%1,px=W*(phase*1.75-.6),py=H*(.49+.19*sin(j*7.26)+.23*phase);
  ctx.strokeStyle='rgba(255,205,164,'+.16*sin(PI*phase)+')';ctx.lineWidth=.7;
  ctx.beginPath();ctx.moveTo(px,py);ctx.bezierCurveTo(px+W*.16,py-32,px+W*.23,py+26*sin(t+j),px+W*.45,py-47);ctx.stroke()
 }
}
function strands(t){
 const scale=hair.width/640;
 pen.setTransform(scale,0,0,scale,0,0);pen.clearRect(0,0,640,640);
 for(let j=0;j<33;j++){
  const side=j<9,ax=side?197+j*.8:397+sin(j)*17,ay=side?145+j*3:130+(j-13)*4.05;
  const reach=side?25+sin(j)*14:65+cos(j*7)*29;
  const gust=sin(t*3.3+ay*.041)*14+cos(t*5.7+j*.18)*5;
  pen.beginPath();pen.moveTo(ax,ay);
  pen.bezierCurveTo(ax+21,ay+29,ax+reach*.65,ay+(side?54:25)+gust,ax+reach+gust*.47,ay+(side?64:7)+gust);
  pen.lineWidth=j%4===0?.45:.84;pen.strokeStyle=j%6?'#170f0d9c':'#9c472d9e';pen.stroke()
 }
 for(let n=0;n<9;n++){
  const u=sin(3.8*t+n*.17)*13;
  pen.beginPath();pen.moveTo(426,299+n*.69);
  pen.bezierCurveTo(536,251+u,532,330-u,654,201+u+n*2);
  pen.strokeStyle=n%4?'#700b08':'#e44424';pen.lineWidth=n===2?5:.8;pen.stroke()
 }
}
function sync(){
 scrollDepth=scrollY/heroH;
 const workBox=$('#work').getBoundingClientRect();
 workDepth=workBox.top/innerHeight;
 const hidden=scrollDepth>.59&&!still;
 for(const el of [$('.intro'),$('.foot')])if(el.inert!==hidden)el.inert=hidden;

 const r=$('#kit').getBoundingClientRect();
 progress=(innerHeight-r.top)/(innerHeight+r.height);landVisible=progress>=0&&progress<=1;
 $('header').classList.toggle('solid',scrollY>48);
 for(const a of nav.querySelectorAll('a')){
  const box=$(a.hash).getBoundingClientRect();
  a.classList.toggle('active',box.top<innerHeight*.4&&box.bottom>innerHeight*.4)
 }
 if(still&&scrollDepth<2.3)render()
}
function render(){
 if(!$("#journey").hidden)return;
 if(workDepth<1.1&&workDepth>-1.2){
  $('.scenes').style.transform=still?'':'scale(1.12) translate3d('+(-x*2)+'%,'+(workDepth*4+y*2+sin(clock*.7)*.5)+'%,0)';
 }
 if(scrollDepth<2.3){
  daylight();
 }
 if(scrollY<heroH||still){
  const s=still?0:scrollY/heroH,t=still?0:clock;
  const values={sx:-x*14,sy:-y*10+s*H*.06,mx:-x*38+sin(t*.6)*6,my:-y*18+s*H*.18+sin(t*.8)*6,px:x*48+sin(t*.49)*5,py:y*27+s*H*.21,lift:-s*H*.16};
  for(const [key,v] of Object.entries(values))home.style.setProperty('--'+key,v+'px');
  home.style.setProperty('--zoom',1+s*.38);home.style.setProperty('--fade',max(0,1-s*2.5));
  if(!sunny||themeLevel()<1){strands(t);drawWind(t)}
 }
 drawLand()
}
function tick(now){
 frame=0;
 if(still||document.hidden||dlg.open)return;
 const dt=max(0,min(.08,(now-lastTime)/1000));lastTime=now;clock+=dt;
 const speed=1-Math.exp(-dt*7);
 x+=(tx-x)*speed;y+=(ty-y)*speed;
 rx+=(mouseX-rx)*min(1,2*speed);ry+=(mouseY-ry)*min(1,2*speed);
 ring.style.transform='translate3d('+rx+'px,'+ry+'px,0) scale('+(near?1.62:1)+') translate(-50%,-50%)';
 render();frame=requestAnimationFrame(tick)
}
function start(){if(!frame&&!still)frame=requestAnimationFrame(tick)}
function motion(){
 document.body.classList.toggle('still',still);document.body.classList.toggle('allow',!still);
 $('#motion').textContent=still?'▷':'Ⅱ';$('#motion').setAttribute('aria-label',still?'Resume motion':'Pause motion');
 if(still){x=y=0;render()}else start()
}
$('#motion').onclick=()=>{still=!still;motion();resize()};
addEventListener('pointermove',e=>{
 if(still||e.pointerType!=='mouse')return;
 mouseX=e.clientX;mouseY=e.clientY;
 tx=mouseX/W-.5;ty=mouseY/innerHeight-.5;
 near=!!e.target.closest('a,button');ring.style.opacity=1;ring.classList.toggle('near',near)
});
document.documentElement.onpointerleave=()=>{ring.style.opacity=0;tx=ty=0};
for(const el of document.querySelectorAll('.primary,.talk,.mark')){
 el.onpointermove=e=>{
  if(still||e.pointerType!=='mouse')return;
  const r=el.getBoundingClientRect();
  el.style.translate=(e.clientX-r.left-r.width/2)*.12+'px '+(e.clientY-r.top-r.height/2)*.21+'px'
 };
 el.onpointerleave=()=>el.style.translate=''
}
const observer=new IntersectionObserver(entries=>{
 for(const event of entries)if(event.isIntersecting){
  const el=event.target;enter(el,el.classList.contains('project')?Number(el.dataset.go)*34:0);observer.unobserve(el)
 }
},{threshold:.13});
document.querySelectorAll('.project,.gear button,.entry,.inner>h2,#about p,.inner>.label').forEach(el=>observer.observe(el));
['header','.intro .label','.intro p','.actions','.foot'].forEach((s,i)=>enter($(s),[0,90,340,415,510][i]));
addEventListener('scroll',sync,{passive:true});addEventListener('resize',resize);
document.addEventListener('visibilitychange',start);dlg.addEventListener('close',start);
resize();unpack(0);motion();
function daylight(){
 const reveal=still?0:min(1,max(0,(scrollDepth-.04)/.58));
 const p=max(reveal,themeLevel());
 day.style.zIndex=scrollDepth>.56&&!still?'2':'-1';
 day.style.setProperty('--veil',1-reveal);
 const spread=p*96;
 day.style.clipPath=p===1?'none':'polygon(0 '+(62-spread)+'%,100% '+(93-spread)+'%,100% '+(93+spread)+'%,0 '+(62+spread)+'%)';
 if(p===0)return;
 const t=still?0:clock,burst=Math.pow(1-p,3);
 const zoom=1.04+burst*.48+.025*sin(t*.55);
 day.firstElementChild.style.transform='translate3d('+(x*3)+'%,'+(y*2)+'%,0) scale('+zoom+')';
 chapter.style.opacity=max(0,(reveal-.52)*2.1);
 chapter.style.transform='translate3d(0,'+((1-p)*100)+'px,0)';
 grass.clearRect(0,0,W,H);
 const f=min(W,H)*1.3;
 // Wind bends each grass stem in world space before perspective projection.
 for(const [a,b,c] of tufts){
  const z=1.4+((b*8+8-((scrollDepth*3+t*.21)%8))%8);
  const k=f/z,u=W*(a*1.45-.24)+k*x*.37,v=H*.88+k*.99;
  if(u>W+5||v>H+k*1.15)continue;
  const bend=k*(.17+.1*sin(t*3+u*.008)+.065*sin(4*z+t*2));
  const top=v-k*(.41+c*.58);
  grass.lineWidth=max(.6,k*.003);grass.strokeStyle='rgba(233,207,127,.69)';
  grass.beginPath();grass.moveTo(u,v);grass.quadraticCurveTo(u,top+k*.19,u+bend,top);grass.stroke();
  grass.lineWidth=max(1,k*.009);grass.strokeStyle='rgba(255,251,226,.54)';
  grass.beginPath();grass.moveTo(u+bend,top);grass.quadraticCurveTo(u+bend*1.28,top-.12*k,u+bend*1.86,top-.155*k);grass.stroke()
 }
 for(const [a,b,c,d] of leaves){
  const u=((a+t*(.09+c*.08))%1)*(W+100)-50;
  const v=H*(.14+b*.91)+38*sin(t*2+d*13);
  grass.save();grass.globalAlpha=.58*min(1,max(0,(abs(u/W-.62)+abs(v/H-.23)-.22)*6));grass.translate(u,v);grass.rotate(c*8+t*2);grass.scale((.38+d*.68)*cos(t*3+b*7),.25+d*.67);
  grass.fillStyle=c>.46?'#d5350b':'#ffedbb';grass.fill(leaf);grass.restore()
 }
 if(p<.9){
  grass.save();grass.translate(W*.63,H*.4);
  for(let i=0;i<60;i++){
   grass.rotate(2.4);grass.fillStyle='rgba(255,244,210,'+((.9-p)*.76)+')';
   grass.fillRect(W*(.1+(i%11)*.043+p*.26),0,W*(.1+burst*.7),1+i%3);
  }
  grass.restore()
 }
}
