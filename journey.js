'use strict';
(()=>{
 const panel=$('#journey'),story=$('#story'),backdrop=$('#landscape');
 const surface=$('#passGL'),paper=$('#passInk'),ctx=paper.getContext('2d');
 const names=['Silver grass','Wind pass','Cedar shrine','Lantern village','The outer gate','Castle road'];
 const regions=['seated','stable','field','field','forest','village','village','castle','castle'];
 const colors=['Obsidian','Ivory','Chestnut'];
 const marks=[0,45,88,143,200,254,302];
 let place=-2,coat=2,paused=false,age=0,time=0,distance=0,cycle=0,attack=-10,last=0,look=0,offset=0;
 let animation,draw,loading,scene='',gesture,scrollTime=0,previousFocus;
 const sprites=[],landmarks={},dots=[],clamp=n=>Math.max(0,Math.min(n,1));
 function script(src){
  return new Promise((resolve,reject)=>{
   const tag=document.createElement('script');tag.src=src;
   tag.onload=resolve;tag.onerror=reject;document.head.append(tag)
  })
 }
 function image(src){
  const im=new Image();im.onload=()=>{if(!panel.hidden)paint()};im.src=src+'.webp';return im
 }
 function prepare(){
  if(loading)return;
  for(const key of new Set(regions)){
   const im=image(key);im.alt='';landmarks[key]=im;backdrop.append(im)
  }
  for(let i=0;i<3;i++)sprites.push(image('stride'+i));
  landmarks.maple=image('maple');
  if(location.protocol==='file:'||!window.WebGL2RenderingContext){loading=true;return}
  loading=Promise.all([script('horse.js'),script('pass3d.js')]).then(()=>{
   draw=createPass(surface);
   if(!panel.hidden)paint()
  }).catch(err=>{console.warn('Using illustrated route',err);draw=null})
 }
 surface.addEventListener('webglcontextlost',e=>{e.preventDefault();draw=null;surface.style.visibility='hidden';paint()});
 surface.addEventListener('webglcontextrestored',()=>{
  draw=createPass(surface);surface.style.visibility='';paint()
 });
 function leave(){
  cancelAnimationFrame(animation);panel.hidden=true;document.body.classList.remove('travelling');
  $('main').inert=false;menuOpen(false);previousFocus?.focus({preventScroll:true});start()
 }
 $('#leave').onclick=leave;
 $('#ride').onclick=()=>{
  previousFocus=document.activeElement;prepare();menuOpen(false);
  panel.hidden=false;$('main').inert=true;document.body.classList.add('travelling');
  paused=still;time=0;last=performance.now();jump(-2);
  panel.focus({preventScroll:true});animation=requestAnimationFrame(loop)
 };
 function button(name,fn){
  const b=document.createElement('button');b.textContent=name;b.onclick=fn;return b
 }
 function pace(){
  $('#playRide').textContent=paused?'Resume ride':'Pause ride';
  $('#playRide').setAttribute('aria-pressed',String(paused))
 }
 $('#playRide').onclick=()=>{paused=!paused;pace()};
 work.forEach((m,i)=>{
  const dot=button(num(i),()=>jump(i));
  dot.setAttribute('aria-label','Ride to '+m[0]);dots.push(dot);$('#stops').append(dot)
 });
 function select(i){
  coat=i;panel.dataset.coat=String(i);
  story.querySelectorAll('[aria-pressed]').forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));
  if(!still)$('#horseArt').animate([{opacity:.38,translate:'25px 0'},{opacity:1,translate:'0 0'}],{duration:390,easing:curve});
  chime(231+i*44)
 }
 function jump(next,natural=false){
  if(next< -2||next>6)return;
  const focused=story.contains(document.activeElement);
  place=next;age=0;panel.dataset.place=String(place);
  const moving=place>=0&&place<6;
  if(!moving)backdrop.style.transform='';
  panel.classList.toggle('moving',moving);
  if(!natural){slash();attack=time}
  if(place===-1&&!still){
   const flash=new Image();flash.src='draw.webp';flash.alt='';flash.className='awakening';panel.append(flash);
   flash.animate([{opacity:0,transform:'scale(1.32)'},{opacity:1,offset:.21},{opacity:1,offset:.61},{opacity:0,transform:'scale(1)'}],{duration:820,easing:curve}).onfinish=()=>flash.remove()
  }
  if(place>=0)distance=marks[place];
  if(place===0)cycle=0;
  const key=regions[place+2];
  if(key!==scene){
   landmarks[scene]?.classList.remove('on');scene=key;landmarks[key].classList.add('on')
  }
  const text=place===-2?['Prologue · Red moon','The mountain pass','Six projects on the road to the castle.']:
   place===-1?['Daybreak · The stables','Choose a horse','']:
   moving?[num(place)+' / 06   ·   '+names[place],work[place][0],facts[place]]:
   ['Epilogue · The keep','Jegan Pranav','Software engineer at JusDB. Based in Coimbatore, India.'];
  story.innerHTML='<div class="label"><i></i>'+text[0]+'</div><h2 class="'+(text[1].length>13?'long':'')+'">'+text[1]+'</h2><p>'+text[2]+'</p><div class="links"></div>';
  const actions=story.lastElementChild;
  if(place===-2)actions.append(button('Rise at dawn →',()=>jump(-1)),button('Project index',()=>moveToSection('work')));
  if(place===-1){
   colors.forEach((c,i)=>{const b=button(c,()=>select(i));b.setAttribute('aria-pressed',String(i===coat));actions.append(b)});
   select(coat);
   const mount=button('Ride out →',()=>jump(0));mount.className='mount';story.append(mount)
  }
  if(moving){
   actions.append(button('View project ↗',()=>go(String(place))),button(place===5?'Reach the castle →':'Ride on →',()=>jump(place+1)));
   pace()
  }
  if(place===6)actions.append(button('Field kit',()=>moveToSection('kit')),button('Experience',()=>moveToSection('experience')),button('Contact ↗',()=>moveToSection('contact')),button('Replay',()=>jump(-2)));
  dots.forEach((b,i)=>b.setAttribute('aria-current',String(place===i)));
  if(focused)panel.focus({preventScroll:true});
  if(!still){
   story.querySelectorAll('.label,h2,p,.links,.mount').forEach((el,i)=>{
    el.animate([{opacity:0,transform:'translate3d(12vw,4vh,0) scale(.73)',filter:'blur(6px)'},{opacity:1,transform:'none',filter:'none'}],{duration:560,delay:i*61,fill:'backwards',easing:curve})
   });
   if(!natural)panel.animate([{transform:'scale(1.06)'},{transform:'scale(1)'}],{duration:460,easing:curve})
  }
  chime(196+32*(place+2));paint()
 }
 function move(d){
  if(place===-1){select((coat+d+3)%3);return}
  jump(place+d)
 }
 $('#prior').onclick=()=>move(-1);$('#onward').onclick=()=>move(1);
 panel.addEventListener('wheel',e=>{
  if(e.ctrlKey||Math.abs(e.deltaY)<15||performance.now()-scrollTime<680)return;
  scrollTime=performance.now();move(Math.sign(e.deltaY))
 },{passive:true});
 panel.onpointerdown=e=>{if(!e.target.closest('a,button'))gesture=[e.clientX,e.clientY]};
 panel.onpointercancel=()=>gesture=null;
 panel.onpointerup=e=>{
  if(!gesture)return;
  const a=gesture[0]-e.clientX,b=gesture[1]-e.clientY;gesture=null;
  if(Math.max(Math.abs(a),Math.abs(b))>44)move(Math.sign(Math.abs(a)>Math.abs(b)?a:b));
  else if(place>=0&&place<6){attack=time;slash()}
 };
 addEventListener('keydown',e=>{
  if(panel.hidden||dlg.open||e.ctrlKey||e.metaKey)return;
  if(e.key==='Escape'){leave();return}
  if(e.key.startsWith('Arrow')){e.preventDefault();move(['ArrowDown','ArrowRight'].includes(e.key)?1:-1)}
  if(e.key.toLowerCase()==='f'){attack=time;slash()}
  if(e.key===' '&&!e.target.closest('button,a')&&place>=0&&place<6){e.preventDefault();$('#playRide').click()}
 });
 function loop(now){
  if(panel.hidden)return;
  const dt=Math.min(.105,Math.max(0,(now-last)/1000));last=now;
  if(!dlg.open&&!nav.classList.contains('open')&&!document.hidden){
   if(!paused&&place>=0&&place<6){
    age+=dt;time+=dt;
    look+=(tx-look)*(1-Math.exp(-dt*5));offset+=(tx*1.16-offset)*(1-Math.exp(-dt*2));
    if(place>=0&&place<6){
     const duration=9.5;
     distance=marks[place]+(marks[place+1]-marks[place])*clamp(age/duration);
     cycle+=dt*19.8;
     if(age>=duration)jump(place+1,true)
    }
    paint()
   }
  }
  animation=requestAnimationFrame(loop)
 }
 const motes=Array.from({length:53},()=>[Math.random(),Math.random(),Math.random()]);
 function paint(){
  if(panel.hidden||place<0||place>5)return;
  const w=panel.clientWidth,h=panel.clientHeight,k=Math.min(1.5,devicePixelRatio,1700/w);
  if(paper.width!==Math.round(w*k)||paper.height!==Math.round(h*k)){
   paper.width=Math.round(w*k);paper.height=Math.round(h*k)
  }
  ctx.setTransform(k,0,0,k,0,0);ctx.clearRect(0,0,w,h);
  const turn=.19+.16*Math.sin(time*.53)+.29*(1-clamp(age/1.4));
  const stroke=Math.sin(Math.PI*clamp((time-attack)/.65));
  backdrop.style.transform='scale(1.13) translate('+(-look*4+Math.sin(distance*.073)*2)+'%,0)';
  if(draw){
   try{draw({distance,time,cycle,coat,look,turn,offset,attack:stroke,mount:place===0?1-clamp(age/.55):0})}
   catch(err){console.warn(err);draw=null;surface.style.visibility='hidden'}
  }
  if(!draw)illustrate(w,h);
  for(const [a,b,c] of motes){
   const x=(a+time*(.046+c*.07))%1*w,y=(b+time*.035)%1*h;
   ctx.save();ctx.translate(x,y);ctx.rotate(a+time*2);ctx.scale(.16+.62*c,.5*Math.cos(time+a*6));
   ctx.fillStyle=c>.46?'#af2410cc':'#ffe5afbd';ctx.fill(leaf);ctx.restore()
  }
 }
 addEventListener('resize',paint);
 // Pre-rendered poses use the same mesh, gait and camera as the live rig.
 function illustrate(w,h){
  const wide=w/h>1.02,size=Math.min(w*.96,h*.76),cx=w*(wide?.67:.5)+offset*w*.067,cy=h*(wide?.56:.61);
  const horizon=h*.508;
  for(let i=7;i>=0;i--){
   const z=4+i*8-distance%8;if(z<2)continue;
   const s=Math.min(w,h)*1.46/z;
   const u=cx+(w*.52-cx)*Math.min(1,z/40)+s*Math.sin((distance+z)*.11)*1.3;
   for(const side of [-1,1]){
    const a=u+side*s*5,b=horizon+s*1.29;
    const id=i+Math.floor(distance/8);
    if(landmarks.maple.naturalWidth&&(place===2||((id+(side>0?1:0))%3===0))){
     ctx.save();ctx.globalAlpha=Math.min(1,(61-z)/32);ctx.translate(a+side*s*Math.sin(id*7+side)*1.17,b);
     const scale=.93+.21*Math.sin(5*id+side);
     ctx.scale(-side*scale,scale);
     ctx.drawImage(landmarks.maple,-3.2*s,-7.8*s,7.8*s,7.8*s);ctx.restore()
    }
    if(place>=2){
     const x=u+side*2.47*s;
     ctx.fillStyle='#3b2519';ctx.fillRect(x-.075*s,b-1.88*s,.15*s,1.88*s);
     ctx.fillStyle='#ffcc77';ctx.fillRect(x-.17*s,b-1.79*s,.34*s,.45*s);
     ctx.fillStyle='#241c19';ctx.fillRect(x-.28*s,b-1.84*s,.56*s,.08*s)
    }
   }
  }
  if(place===2||place===5){
   for(let j=3;j>=0;j--){
    const z=7+17*j-distance%17;if(z<2)continue;
    const k=Math.min(w,h)*1.5/z,u=cx+(w*.52-cx)*Math.min(1,z/40)+k*Math.sin((distance+z)*.11)*1.3;
    const y=horizon+k*1.29;
    ctx.fillStyle='#922f19';
    for(const side of [-1,1])ctx.fillRect(u+(side*3-.16)*k,y-5.2*k,.32*k,5.2*k);
    ctx.fillRect(u-4.1*k,y-5.26*k,8.2*k,.28*k);ctx.fillRect(u-3.92*k,y-4.4*k,7.84*k,.18*k);
    ctx.fillStyle='#271817';ctx.fillRect(u-4.25*k,y-5.41*k,8.5*k,.15*k);
    ctx.fillRect(u-.23*k,y-5*k,.46*k,.66*k)
   }
  }
  const sprite=sprites[coat],i=Math.floor(cycle)%15;
  ctx.save();ctx.translate(cx,cy+size*.37);ctx.scale(1,.18);
  const shadow=ctx.createRadialGradient(0,0,0,0,0,size*.29);
  shadow.addColorStop(0,'#160d08a0');shadow.addColorStop(1,'#160d0800');
  ctx.fillStyle=shadow;ctx.fillRect(-size*.3,-size*.3,size*.6,size*.6);ctx.restore();
  if(sprite.naturalWidth)ctx.drawImage(sprite,i%5*560,Math.floor(i/5)*560,560,560,cx-size/2,cy-size/2,size,size);
  else if($('#horseArt').naturalWidth)ctx.drawImage($('#horseArt'),cx-size*.37,cy-size*.34,size*.74,size*.69);
  if(place<=1){
   for(const [a,b,c] of tufts){
    const z=1+(b*14+14-distance%14)%14,k=Math.min(h,w)*1.05/z;
    const u=cx+(a-.5)*w*1.8,v=horizon+k*1.68;
    if(Math.abs(u-cx)<size*.22||v>h+k||u>w)continue;
    const end=v-k*(.35+c*.66),bend=k*(.2+.125*Math.sin(u*.015+time*3.2+z));
    ctx.strokeStyle='#88763aab';ctx.lineWidth=Math.max(.6,k*.005);
    ctx.beginPath();ctx.moveTo(u,v);ctx.quadraticCurveTo(u,end+k*.2,u+bend,end);ctx.stroke();
    ctx.strokeStyle='#fff6dbe0';ctx.lineWidth=Math.max(1,k*.014);
    ctx.beginPath();ctx.moveTo(u+bend,end);ctx.quadraticCurveTo(u+bend*1.24,end-.09*k,u+bend*1.7,end-.14*k);ctx.stroke()
   }
  }
 }
})();
