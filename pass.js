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
function stamp(){entered=clock}
function showPanel(html){
 stopBox.style.cssText='';
 stopBox.innerHTML='<div class="copy">'+html+'</div>';reveal(stopBox)
}
// Keep the previous frame behind a narrow reflection, then open the cut.
let wipe;
function bladeReveal(){
 if(wipe)wipe.cancel();
 if(still||!travel||clock-entered<.02&&phase!=='choose')return;
 const lastView=canvas.cloneNode(false);
 lastView.getContext('2d').drawImage(canvas,0,0);
 canvas.before(lastView);
 const slit=(d)=>'polygon(0 '+(81-d)+'%,100% '+(18-d)+'%,100% '+(18+d)+'%,0 '+(81+d)+'%)';
 wipe=canvas.animate([
 {clipPath:slit(0),transform:'scale(1.35)',filter:'brightness(2.5)'},
 {clipPath:slit(4),transform:'scale(1.17)',filter:'brightness(1.25)',offset:.27},
 {clipPath:slit(86),transform:'scale(1)',filter:'brightness(1)'}
 ],{duration:790,easing:'cubic-bezier(.34,0,.18,1)'});
 wipe.oncancel=wipe.onfinish=()=>lastView.remove()
}
function selectHorse(){
 phase='choose';changeZone(0);stamp();document.body.dataset.mode=phase;
 showPanel('<div class="type">Daybreak · The stables</div><h2>'+coats[coat]+'</h2><div class="picks">'+coats.map((name,i)=>'<button aria-pressed="'+(coat===i)+'" data-horse="'+i+'">'+name+'</button>').join('')+'</div><button class="ride" id="mount">Ride out →</button>');
 $('#mount').onclick=()=>{cut();phase='ride';stopAt(0)};if(still)requestAnimationFrame(()=>paint())
}
function stopAt(n,fromFrame=false){
 if(phase==='choose'){coat=(n+3)%3;selectHorse();paint();return}
 bladeReveal();
 index=(n+work.length)%work.length;
 phase='ride';stamp();document.body.dataset.mode=phase;
 changeZone(route[index]);step=-1;waypointTime=clock;placeWords();
 [...$('#markers').children].forEach((b,i)=>b.setAttribute('aria-current',index===i));
 chime(196+index*32);if(!fromFrame)paint()
}
function advance(d){
 if(phase==='choose'){stopAt(coat+d);paint();return}
 if(phase!=='ride')return;
 cut();stopAt(index+d)
}
work.forEach((m,i)=>{let b=document.createElement('button');b.setAttribute('aria-label',m[0]);b.onclick=()=>{cut();stopAt(i)};$('#markers').append(b)});
$('#next').onclick=()=>advance(1);$('#prev').onclick=()=>advance(-1);
function menuOpen(yes){nav.classList.toggle('open',yes);menu.setAttribute('aria-expanded',yes);menu.textContent=yes?'×':'☰'}
menu.onclick=()=>menuOpen(!nav.classList.contains('open'));
function scene(yes,n){
 wipe?.cancel();travel=yes;document.body.classList.toggle('travel',yes);$('#home').hidden=yes;$('#world').hidden=!yes;
 phase=yes?'rise':'home';stamp();autoReset();zone=prior=0;shiftAt=clock-2;heading=drift=0;document.body.dataset.mode=phase;
 if(yes&&Number.isInteger(n)){phase='ride';stopAt(n);return}
 if(yes){stopBox.replaceChildren();cut()}else reveal($('#home'));paint()
}
function strike(){
 if(phase!=='ride')return;
 attack=clock;cut(weapon);paint()
}
function equip(i){
 weapon=i;[...$('#arms').children].slice(0,3).forEach((b,j)=>b.setAttribute('aria-pressed',j===weapon));strike()
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-horse],[data-weapon]');
 if(!b)return;
 if(b.hasAttribute('data-horse')){coat=Number(b.dataset.horse);selectHorse();paint();$('[data-horse="'+coat+'"]').focus()}
 else equip(Number(b.dataset.weapon))
});
$('#strike').onclick=strike;
function cut(style=0){
 if(still)return;
 let fx=$('#slash');
 if(fx.showPopover){if(fx.matches(':popover-open'))fx.hidePopover();fx.showPopover()}
 else (dlg.open?dlg:document.body).append(fx);
 fx.onanimationend=e=>{if(e.animationName==='fadeCut'&&fx.matches(':popover-open'))fx.hidePopover()};
 fx.className='';void fx.offsetWidth;fx.className='slice w'+style;
 const target=dlg.open?body:$('main');
 target.animate([{transform:'translate(0)'},{transform:'translate(-5px,2px)'},{transform:'translate(4px,-2px)'},{transform:'translate(0)'}],{duration:185,delay:95});
 if(audio?.state==='running'){
 const length=Math.round(.27*audio.sampleRate),s=audio.createBuffer(1,length,audio.sampleRate),a=s.getChannelData(0);
 for(let i=0;i<length;i++)a[i]=(Math.random()-.5)*.23*Math.sin(Math.PI*i/length);
 const src=audio.createBufferSource(),filter=audio.createBiquadFilter();filter.type='bandpass';filter.frequency.value=4100;filter.frequency.exponentialRampToValueAtTime(300,audio.currentTime+.26);src.buffer=s;src.connect(filter);filter.connect(audio.destination);src.start()
 }
}
function reveal(el){
 if(still)return;
 el.querySelectorAll('h1,h2,h3,p,.type,.tag,button,a,.tools,#log,time,.location').forEach((node,i)=>{
 node.animate([{opacity:0,clipPath:'inset(0 100% 0 0)',translate:'0 7px'},{opacity:1,clipPath:'inset(0 0 0 0)',translate:'0 0'}],{duration:310,delay:Math.min(265,i*32),easing:'ease-out',fill:'backwards'})
 })
}
reveal(document.body)
function autoReset(){automatic=!still;updatePace()}
function updatePace(){$('#pace').textContent=automatic&&!still?'Ⅱ   Hold chapter':'▷   Auto ride';$('#pace').setAttribute('aria-pressed',automatic&&!still)}
function toggleAuto(){
 if(still){still=false;setMotion();automatic=true}else automatic=!automatic;
 if(step===-2&&automatic){stopAt(0);return}
 waypointTime=clock;updatePace()
}
$('#pace').onclick=toggleAuto;
$('#motion').addEventListener('click',updatePace);
const outcomes=[
 'I built scheduled PDF delivery by email, Slack bot and Slack or Teams webhooks.',
 'On an RTX 5090, indexing ten seconds of footage took about three seconds.',
 'Two live 4 MP feeds ran at 25–30 FPS each on an RTX 5090.',
 'I moved alerts to a queue. The tracker ran at 16–24 FPS on 640 × 640 frames.',
 'I checked locks, old transactions and replica lag before allowing a change.',
 'LiDAR maps the space. Nav2 plans a path and the robot steers around obstacles.'
];
function placeWords(){
 const m=work[index],parts=m[6].split(' → '),detail=step>=0;
 const tag=num(index)+' / 06 &nbsp; · &nbsp; '+places[index];
 const words=detail?parts[step]:m[0];
 const sub=detail?notes[index][step]:m[3];
 const action=detail?(step===3?'Overview':'Next step →'):'Trace system ↗';
 showPanel('<div class="type">'+tag+'</div><h2>'+words+'</h2><p class="line">'+sub+'</p>'+
 (detail?'<div class="constellation">'+parts.map((v,i)=>'<button class="'+(i===step?'current':'')+'" data-node="'+i+'" aria-label="'+v+'">'+num(i)+'</button>').join('')+'</div>':'')+
 '<div class="picks"><button id="trace">'+action+'</button><button id="nextPoint">'+(index===5?'Finish journey':'Ride on →')+'</button></div>');
 $('#trace').onclick=()=>{step=step===3?-1:step+1;waypointTime=clock;placeWords()};
 [...document.querySelectorAll('[data-node]')].forEach(b=>b.onclick=()=>{step=Number(b.dataset.node);waypointTime=clock;placeWords()});
 $('#nextPoint').onclick=()=>index===5?finishRide():advance(1);
 const p=$('.line');if(!still){
 const chunks=p.textContent.split(' ');p.replaceChildren();
 chunks.forEach((v,i)=>{const el=document.createElement('span');el.textContent=v+' ';el.style.animationDelay=(180+i*27)+'ms';p.append(el)})
 }
 updatePace()
}
function finishRide(){
 automatic=false;updatePace();step=-2;waypointTime=clock;
 showPanel('<div class="type">The keep · End of the trail</div><h2>Jegan Pranav</h2><p class="line">Software engineer at JusDB. Based in Coimbatore, India.</p><div class="picks">'+link('experience','Experience ↗')+link('contact','Contact ↗')+link('home','Return home')+'</div>')
}
function trailText(t){
 const age=t-waypointTime;
 if(!still){
 const k=ease(age/.78),wide=w>h;
 if(k<1||Number(stopBox.style.opacity)<1||!stopBox.matches(':has(button:hover),:has(button:focus-visible)')){
 const dx=(1-k)*(wide?innerWidth*.29:0)+sin(t*.92)*5+look*16;
 stopBox.style.translate=dx+'px '+((1-k)*innerHeight*.17+sin(t*1.26)*5)+'px';
 stopBox.style.scale=String(.54+k*.46);
 stopBox.style.opacity=String(.15+k*.85);
 }
 if(automatic&&step===-1&&age>4.1){
 const line=stopBox.matches(':has(button:hover),:has(button:focus-visible)')?null:stopBox.querySelector('.line');
 if(line&&!line.dataset.second){
 line.dataset.second='yes';line.textContent=outcomes[index];
 line.animate([{opacity:0,translate:'0 8px'},{opacity:1,translate:'0 0'}],{duration:330,easing:'ease-out'})
 }
 }
 if(automatic&&!stopBox.matches(':has(button:hover),:has(button:focus-visible)')&&age>(step<0?9:7.5)&&!nav.classList.contains('open')&&!dlg.open){
 if(step>=0&&step<3){step++;waypointTime=t;placeWords()}
 else if(index===5)finishRide();
 else{step=-1;stopAt(index+1,true)}
 }
 }else{stopBox.style.translate='';stopBox.style.scale='';stopBox.style.opacity='1'}
}

function title(a,b){return '<div class="type">'+a+'</div><h2 id="title">'+b+'</h2>'}
function entry(a,b,c){return '<div class="entry"><div class="type">'+a+'</div><h3>'+b+'</h3><p>'+c+'</p></div>'}
function go(id,remember=true){
 menuOpen(false);clearInterval(timer);
 if(id==='home'||id==='world'||id.startsWith('jump')){
  if(dlg.open)dlg.close();scene(id!=='home',id.startsWith('jump')?Number(id.slice(4)):undefined);return
 }
 if(remember&&dlg.open&&id!==page)historyStack.push(page);
 page=id;$('#back').textContent=historyStack.length?'← Back':travel?'← World':'← Home';
 let html='';
 if(id==='quick'){
 html=title('Direct route','Quick access')+[['work','Projects'],['experience','Experience'],['about','About & research'],['terminal','Terminal'],['contact','Contact & résumé']].map(([id,name])=>'<button class="row" data-go="'+id+'"><span>↗</span>'+name+'</button>').join('')
 }else if(id==='work'){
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
 cut();reveal(body);if(id==='terminal')initTerminal();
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
 clearInterval(timer);const list=m[6].split(' → ');let step=0;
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
 if(phase==='ride'&&e.key.toLowerCase()==='a')changeLane(-1);
 if(phase==='ride'&&e.key.toLowerCase()==='d')changeLane(1);
 if(phase==='ride'&&e.code==='Space'&&e.target.tagName!=='BUTTON'){e.preventDefault();toggleAuto()}
 if(e.key==='Escape'){if(nav.classList.contains('open'))menuOpen(false);else scene(false)}
 if(phase==='ride'&&['1','2','3'].includes(e.key))equip(Number(e.key)-1);if(phase==='ride'&&e.key.toLowerCase()==='f')strike();if(e.key.startsWith('Arrow')){e.preventDefault();if(!travel)scene(true);else advance(['ArrowRight','ArrowDown'].includes(e.key)?1:-1)}
});
function scrollByStop(d){
 if(dlg.open||nav.classList.contains('open')||performance.now()-previous<650)return;
 previous=performance.now();
 if(!travel){if(d>0)scene(true)}else if(phase==="ride"&&index===0&&d<0)selectHorse();else advance(Math.sign(d))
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
