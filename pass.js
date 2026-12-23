'use strict';
const work=[
 ['AutoPilot Reports','Databases','JusDB · Reporting','How do you get database reports to the people who need them?','I built the configuration interface and backend for scheduled PDF reports. Teams can choose daily or weekly delivery and select a destination.','The delivery step supports Slack bots, Slack and Microsoft Teams webhooks, and email. Failed deliveries can be retried.','Configuration → Schedule → PDF → Delivery'],
 ['NeuralStream','Applied AI','FastAPI · Qwen3-VL · Qdrant','Find a moment in hours of footage without knowing its timestamp.','I indexed descriptions of short clips with Sentence Transformers. A query such as “someone with a bag near the entrance” retrieves matching descriptions. Camera and time filters narrow the search.','The vision model samples frames from the matching clips for follow-up questions. Indexing a completed ten-second clip took about three seconds on an RTX 5090. Stored timestamps let interrupted jobs skip finished clips.','Video → Captions → Vector search → Frame review'],
 ['CampusSentinel','Computer vision','DeepStream · TensorRT · Redis','How many people entered a zone, and when did it get crowded?','I separated RTSP capture from GPU inference with ZeroMQ. Tracking compares successive positions against virtual lines and counts people in polygonal zones.','Two live 4 MP streams ran at 25–30 FPS each on an RTX 5090. Operators can update zones and review events in the dashboard. Campus footage stays private.','Camera → Detection → Tracking → Zone alerts'],
 ['DroneX','Computer vision','YOLOv11 · DeepSORT · Flask','Locate moving targets from the air while keeping alerts off the video processing thread.','A Jetson Nano streams frames over ZeroMQ to an RTX 4050. DeepSORT tracks detections, and a background queue handles WhatsApp alerts.','The models trained on VisDrone ran at 16–24 FPS on 640 × 640 frames. The project reached the Cyberthon 2025 finals.','Jetson Nano → GPU → Tracks → Map and alerts','Cyberthon_Project.mp4'],
 ['Schema change review','Databases','MySQL · Flask · Temporal','Could a new index delay a replica or keep queries waiting?','I built checks for metadata locks, transaction age and replica lag before a schema change. The workflow can warn the operator, require approval or block the operation.','I tested index builds under replication load in a lab and tied workflow status to audit records so engineers could trace each request.','DDL → Database checks → Decision → Audit'],
 ['Robot navigation','Robotics','ROS 2 · LiDAR · Nav2','Plan a route through an unfamiliar space.','I used LiDAR scans and SLAM Toolbox to construct an occupancy grid. Nav2 computes a route, then a DWB controller adapts local motion around obstacles.','The navigation stack ran on a Jetson AGX Orin aboard a skid-steer robot.','Scan → Map → Plan → Motion','AMR.mp4']
];
const dlg=$('dialog'),body=$('#body'),stopBox=$('.stop'),nav=$('nav'),menu=$('#menu');
let index=0,page='',historyStack=[],timer,step=0,previous=0,swipe=null;
const num=i=>('0'+(i+1)).slice(-2);
const link=(go,name)=>'<button data-go="'+go+'">'+name+'</button>';
const resume='<a href="assets/resume.pdf" target="_blank" rel="noopener">Résumé ↗</a>';
function stopAt(n){
 index=(n+work.length)%work.length;
 const m=work[index];stopBox.innerHTML='<div class="entry" style="border:0"><div class="type">'+num(index)+' / 06 &nbsp; · &nbsp; '+m[1]+'</div><h2>'+m[0]+'</h2>'+link(index,'Open project ↗')+'</div>';
 [...$('#markers').children].forEach((b,i)=>b.setAttribute('aria-current',index===i));
 moveToStop(index);chime(196+index*32)
}
work.forEach((m,i)=>{let b=document.createElement('button');b.setAttribute('aria-label',m[0]);b.onclick=()=>stopAt(i);$('#markers').append(b)});
$('#next').onclick=()=>stopAt(index+1);$('#prev').onclick=()=>stopAt(index-1);
function menuOpen(yes){nav.classList.toggle('open',yes);menu.setAttribute('aria-expanded',yes);menu.textContent=yes?'×':'☰'}
menu.onclick=()=>menuOpen(!nav.classList.contains('open'));
function scene(yes,n=index){
 travel=yes;document.body.classList.toggle('travel',yes);$('#home').hidden=yes;$('#world').hidden=!yes;
 if(yes)stopAt(n);else paint()
}
function title(a,b){return '<div class="type">'+a+'</div><h2 id="title">'+b+'</h2>'}
function entry(a,b,c){return '<div class="entry"><div class="type">'+a+'</div><h3>'+b+'</h3><p>'+c+'</p></div>'}
function go(id,remember=true){
 menuOpen(false);clearInterval(timer);
 if(id==='home'||id==='world'||id.startsWith('jump')){
  if(dlg.open)dlg.close();scene(id!=='home',id.startsWith('jump')?Number(id.slice(4)):index);return
 }
 if(remember&&dlg.open&&id!==page)historyStack.push(page);
 page=id;$('#back').textContent=historyStack.length?'← Back':travel?'← World':'← Home';
 let html='';
 if(id==='work'){
 html=title('Project index','Selected work')+work.map((m,i)=>'<button class="row" data-go="'+i+'"><span>↗</span>'+num(i)+' &nbsp; '+m[0]+'<small>'+m[2]+'</small></button>').join('')
 }else if(id==='experience'){
 html=title('Timeline','Experience')+entry('Oct 2026 — Present','Software Engineer · JusDB Technologies','I own AutoPilot Reports and build MySQL schema checks, workflow tracking and read-only database diagnostics.')+entry('Apr — Sep 2026','Backend Engineering Intern · JusDB Technologies','I connected Flask APIs to Temporal for database provisioning and built PostgreSQL views to investigate slow queries, blocking and idle transactions.')+entry('May — Jun 2024','Computer Vision Intern · Nextbrain Technologies','I built an OpenCV motion detector for retail footage and tuned filters to distinguish movement from changes in lighting.')+'<div class="links">'+resume+link('work','Projects')+'</div>'
 }else if(id==='about'){
 html=title('Coimbatore · India','Jegan Pranav P')+'<p>I’m a software engineer at JusDB. I started with cameras and robots. Today I build database tools that help engineers decide when a schema change can proceed safely.</p>'+entry('Education · 2022 – 2026','Karunya Institute of Technology and Sciences','B.Tech. in Computer Science and Engineering, specialising in AI and machine learning.')+entry('First author · IEEE ICCPCT 2023','Smart Fleet','A web-based system for fleet management and security.')+'<div class="links"><a href="https://ieeexplore.ieee.org/document/10245993">Read paper ↗</a>'+resume+link('contact','Contact')+'</div>'
 }else if(id==='contact'){
 html=title('Contact','Get in touch')+'<a class="underline" href="mailto:pjegan@karunya.edu.in">pjegan@karunya.edu.in ↗</a><div class="links"><a href="https://github.com/Jegan-Pranav">GitHub ↗</a><a href="https://www.linkedin.com/in/jegan-pranav-p/">LinkedIn ↗</a>'+resume+'</div>'
 }else if(id==='terminal'){
 html=title('Local commands · /','Terminal')+'<div id="log" aria-live="polite">jegan@pass ~ $ whoami\nSoftware Engineer · JusDB · Coimbatore\n\nType help, or ask about a project.</div><form><label for="cmd">~ $</label><input id="cmd" aria-label="Command" autocomplete="off" autocapitalize="off" spellcheck="false"><button>Run ↵</button></form><div class="quick">'+['ls','open 2','experience','show database work','world','help'].map(c=>'<button>'+c+'</button>').join('')+'</div>'
 }else{
 const i=Number(id),m=work[i];
 html=title(num(i)+' / '+m[2],m[0])+'<h3>'+m[3]+'</h3><p>'+m[4]+'</p><div class="tools">'+m[6]+'</div><p>'+m[5]+'</p>'+(m[7]?'<video controls preload="none" playsinline aria-label="'+m[0]+' demo" src="assets/'+m[7]+'"></video>':'')+'<div id="guide"></div><div class="links"><button id="tour">▷ Guided walkthrough</button>'+link('jump'+i,'Locate in world')+(i===3?'<a href="https://github.com/Jegan-Pranav/DroneX-Surveillance-System">GitHub ↗</a>':'')+link('work','All work')+'</div>'
 }
 body.innerHTML=html;if(!dlg.open)dlg.showModal();dlg.scrollTop=0;$('#close').focus({preventScroll:true});
 if(id==='terminal')initTerminal();
 if($('#tour'))$('#tour').onclick=()=>guide(work[+id]);
}
function guide(m){
const notes=[
 ['Choose a report, the recipients and a daily or weekly cadence.','A scheduled run starts without someone opening the dashboard.','The backend generates a PDF for that run.','Slack bots, webhooks and email handle delivery. A failed send can be retried.'],
 ['Divide incoming video into ten-second clips and keep each start time.','Qwen3-VL describes the visual events in each clip.','Sentence Transformers encodes text so Qdrant can retrieve related clips, narrowed by camera and time.','The model examines frames from the retrieved clips to answer follow-up questions.'],
 ['Two 4 MP cameras send RTSP streams to the ingestion layer.','ZeroMQ passes frames into GPU inference for person and vehicle detection.','Track positions across consecutive frames to tell which direction an object crossed a line.','Count tracks inside each polygon and surface threshold events on the dashboard.'],
 ['Capture frames on the Jetson Nano attached to the drone.','Stream frames over ZeroMQ to an RTX 4050 for YOLO inference.','DeepSORT associates new detections with existing tracks.','Display detections on a live map and queue notifications off the processing thread.'],
 ['Start with the proposed MySQL schema change.','Inspect transaction age, metadata locks and replica lag.','Choose a warning, approval or block based on the findings.','Link workflow state and audit records to make the request traceable.'],
 ['Collect LiDAR distances from the robot.','SLAM Toolbox turns sensor observations into an occupancy grid.','Nav2 finds a route to the destination.','DWB selects local motion to steer around obstacles.']
];
 clearInterval(timer);const list=m[6].split(' → ');step=0;
 const draw=()=>{
 const final=step===list.length-1;
 $('#guide').innerHTML='<div class="guide"><div class="type">Walkthrough · '+num(step)+'</div><h3>'+list[step]+'</h3><p>'+notes[work.indexOf(m)][step]+'</p><button id="advance">'+(final?'Finish':'Next step →')+'</button></div>';
 $('#advance').onclick=()=>{if(final){$('#guide').replaceChildren();$('#tour').focus()}else{step++;draw()}};
 $('#guide').scrollIntoView({block:'nearest'});$('#advance').focus({preventScroll:true})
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
 if(['work','experience','contact','about','world','home'].includes(s))return go(s);
 if(/^open [1-6]$/.test(s))return go(String(+s.slice(-1)-1));
 if(s==='help')answer='ls · open 1–6 · work · world · about · experience · contact · whoami · clear · exit\nSearch by project, technology or topic. ↑ ↓ recall commands.';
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
dlg.onclose=()=>{body.replaceChildren();historyStack=[];paint()};
dlg.onclick=e=>{const r=dlg.getBoundingClientRect();if(e.target===dlg&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))dlg.close()};
addEventListener('keydown',e=>{
 if(dlg.open)return;
 if(e.key==='/'){e.preventDefault();go('terminal')}
 if(e.key==='Escape'){if(nav.classList.contains('open'))menuOpen(false);else scene(false)}
 if(e.key.startsWith('Arrow')){e.preventDefault();if(!travel)scene(true);else stopAt(index+(['ArrowRight','ArrowDown'].includes(e.key)?1:-1))}
});
function scrollByStop(d){
 if(dlg.open||nav.classList.contains('open')||performance.now()-previous<650)return;
 previous=performance.now();
 if(!travel){if(d>0)scene(true,0)}else if(index===0&&d<0)scene(false);else stopAt(index+Math.sign(d))
}
addEventListener('wheel',e=>{if(Math.abs(e.deltaY)>18&&!e.ctrlKey)scrollByStop(e.deltaY)},{passive:true});
$('main').onpointerdown=e=>{swipe=[e.clientX,e.clientY]};
$('main').onpointerup=e=>{if(!swipe)return;const a=swipe[0]-e.clientX,b=swipe[1]-e.clientY;swipe=null;if(Math.max(Math.abs(a),Math.abs(b))>40)scrollByStop(Math.abs(a)>Math.abs(b)?a:b)};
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
 $('#sound span').textContent=music?'Sound on':'Sound off'
}
