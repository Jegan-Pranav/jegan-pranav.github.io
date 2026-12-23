'use strict';
const $=s=>document.querySelector(s),canvas=$('canvas'),g=canvas.getContext('2d'),sky=new Image();
sky.src='peaks.webp';
let w,h,f,travel=false,still=matchMedia('(prefers-reduced-motion: reduce)').matches;
let camera=0,from=0,to=0,started=0,look=0,aim=0,frame=0;
const motes=Array.from({length:95},()=>[Math.random(),Math.random(),Math.random()]);
function resize(){
 const ratio=Math.min(1.65,devicePixelRatio,2150/innerWidth);
 w=canvas.width=Math.round(innerWidth*ratio);h=canvas.height=Math.round(innerHeight*ratio);
 f=Math.min(w*.91,h*1.04);paint()
}
function moveToStop(n){
 from=camera;to=n*25;started=performance.now();
 if(still)camera=to;
 paint()
}
function light(x,y,r,color){
 const grad=g.createRadialGradient(x,y,0,x,y,r);grad.addColorStop(0,color);grad.addColorStop(1,'#ff861000');
 g.fillStyle=grad;g.fillRect(x-r,y-r,r*2,r*2)
}
// Perspective projection. Distances are in metres from the start of the bridge.
function bridge(t){
 const eye=1.7,van=h*.515,drift=.27*Math.sin(camera*.125)+look*.48;
 function p(x,y,z){return [w/2+(x-drift)*f/(z-camera),van+(eye-y)*f/(z-camera)]}
 function poly(pts,c){g.fillStyle=c;g.beginPath();pts.forEach((xyz,i)=>i?g.lineTo(...p(...xyz)):g.moveTo(...p(...xyz)));g.closePath();g.fill()}
 function beam(x,y,z,a,b,d,col,side='#160f0c',top='#735039'){
 const r=x+a,u=y+b,l=z+d;
 poly([[x,y,z],[r,y,z],[r,u,z],[x,u,z]],col);
 const q=x<drift?r:x;
 poly([[q,y,z],[q,u,z],[q,u,l],[q,y,l]],side);
 const k=u<eye?u:y;
 poly([[x,k,z],[r,k,z],[r,k,l],[x,k,l]],u<eye?top:side)
 }
 const s=Math.max(w/sky.width,h/sky.height)*1.08;
 g.fillStyle='#191410';g.fillRect(0,0,w,h);
 if(sky.naturalWidth)g.drawImage(sky,(w-s*sky.width)/2-look*w*.025,(h-s*sky.height)/2,s*sky.width,s*sky.height);
 const fog=g.createLinearGradient(0,h*.46,0,h);fog.addColorStop(0,'#17130c00');fog.addColorStop(.35,'#24201ccc');fog.addColorStop(1,'#070707');g.fillStyle=fog;g.fillRect(0,0,w,h);
 function gate(z){
  for(const sign of [-1,1]){
   const x=sign*3.4;
   beam(x-.25,-2,z,.5,8.5,.5,'#722815','#361910');
   beam(x-.32,-1,z-.04,.64,1.75,.58,'#211f1d');
   beam(x-.31,5.8,z-.05,.62,.12,.6,'#b37d41')
  }
  beam(-4.5,5.34,z-.13,9,.25,.53,'#943b20');
  beam(-.32,5.49,z-.21,.64,.9,.4,'#3c261e');
  beam(-5,6.22,z-.19,10,.38,.75,'#7f311c');
  for(const sign of [-1,1]){
   poly([[0,6.58,z-.3],[sign*3.3,6.58,z-.3],[sign*5.5,6.95,z-.3],[sign*5.72,7.36,z-.3],[sign*3.25,6.99,z-.3],[0,6.99,z-.3]],'#120f0d')
  }
 }
 function lantern(x,z){
  beam(x-.11,.7,z,.22,.8,.22,'#211610');
  beam(x-.25,1.42,z-.11,.5,.09,.45,'#0d0b0a');
  beam(x-.19,1.51,z-.08,.38,.56,.38,'#ffdd94','#f78c38');
  for(let i=-1;i<=1;i++)beam(x+i*.17-.012,1.51,z-.095,.024,.56,.04,'#321c11');
  beam(x-.28,2.06,z-.13,.56,.08,.48,'#100e0c');
  poly([[x-.33,2.14,z-.14],[x,2.45,z],[x+.33,2.14,z-.14]],'#17130f');
  const [a,b]=p(x,1.77,z);light(a,b,f*(1.55+.08*Math.sin(t*.007+z))/(z-camera),'#ff922f99')
 }
 const start=Math.floor(camera);
 for(let z=start+86;z>start;z--){
  const near=Math.max(camera+.12,z-1);
  g.globalAlpha=Math.min(1,(87-(z-camera))/38);
  poly([[-2.5,0,near],[2.5,0,near],[2.5,0,z],[-2.5,0,z]],'#100e0d');
  for(let k=0;k<3;k++){
   const q=z-1+k/3;if(q<camera+.12)continue;
   poly([[-2.5,0,q],[2.5,0,q],[2.5,0,q+.32],[-2.5,0,q+.32]],['#342b24','#31261f','#3b2d23','#302722'][(z*3+k)%4])
  }
  if(z%25===12)gate(z);
  for(const sign of [-1,1]){
   const x=sign*2.32;
   if(z%5===0)beam(x-.1,-.4,z,.2,1.63,.23,'#432018');
   if(z%5===0)lantern(x,z);
   for(const y of [.21,.97])beam(x-.08,y,near,.16,.12,z-near,'#4e2419','#341710','#894528');
  }
 }
 g.globalAlpha=1;
 const v=g.createRadialGradient(w/2,h/2,0,w/2,h/2,Math.hypot(w,h)*.55);
 v.addColorStop(0,'#0000');v.addColorStop(1,'#050403ad');g.fillStyle=v;g.fillRect(0,0,w,h)
}
function paint(t=performance.now()){
 cancelAnimationFrame(frame);
 if(still){camera=to;look=0;t=0}
 else{look+=(aim-look)*.09;const u=Math.max(0,Math.min(1,(t-started)/850));camera=from+(to-from)*u*u*(3-2*u)}
 g.clearRect(0,0,w,h);
 if(travel)bridge(t);
 for(const [u,v,a] of motes){
 const x=((u+t*.00003*(.3+a))%1)*w+18*Math.sin(t*.001+v*18),y=((v+1-(t*.000045*(.32+a))%1)%1)*h;
 g.globalAlpha=(.5+.4*Math.sin(a*67+t*.003))*(travel?1:.78);
 const r=.6+2.4*a;light(x,y,r*4,'#f68c384f');g.fillStyle=travel?'#ffd999':'#ed4b27';g.fillRect(x,y,r,r*.62)
 }
 g.globalAlpha=1;
 if(!still&&!document.hidden&&!$('dialog').open)frame=requestAnimationFrame(paint)
}
sky.onload=()=>paint();
addEventListener('pointermove',e=>{if(e.pointerType==='mouse')aim=e.clientX/innerWidth-.5});
addEventListener('resize',resize);document.addEventListener('visibilitychange',()=>paint());
function setMotion(){document.body.classList.toggle('still',still);$('#motion').textContent=still?'▷':'Ⅱ';$('#motion').title=still?'Resume motion':'Pause motion';$('#motion').setAttribute('aria-label',$('#motion').title);paint()}
$('#motion').onclick=()=>{still=!still;setMotion()};resize();setMotion()
