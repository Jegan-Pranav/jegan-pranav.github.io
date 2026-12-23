'use strict';
// Coordinate system: +Z down the trail, +Y up. Scenic backdrops sit behind projected geometry.
const $=s=>document.querySelector(s),canvas=$('canvas'),g=canvas.getContext('2d',{alpha:true});
const meadow=new Image(),night=new Image();meadow.src='field.webp';night.src='peaks.webp';
const {sin,cos,PI,min,max,floor,abs}=Math,clamp=x=>min(1,max(0,x)),ease=x=>clamp(x)**2*(3-2*clamp(x));
let still=matchMedia('(prefers-reduced-motion: reduce)').matches,travel=false;
let w,h,f,frame,last=0,clock=0,phase='home',entered=0,coat=0,weapon=0,attack=-20,aim=0,look=0,road=0,cycle=0,steer=0;
const coats=['Obsidian','Ivory','Chestnut'],arms=['Katana','Yari','Twin blades'];
let seed=22;
function rand(){seed=seed*16807%2147483647;return seed/2147483647}
const leaves=Array.from({length:64},()=>[rand(),rand(),rand()]);
const grass=Array.from({length:2500},()=>[rand()*2-1,rand(),rand(),rand()]).sort((a,b)=>b[1]-a[1]);
let quality=1,slowFrames=0;
function resolution(){
 const k=min(devicePixelRatio,1.4,1650/innerWidth)*quality;
 w=canvas.width=Math.round(innerWidth*k);h=canvas.height=Math.round(innerHeight*k)
}
function size(){quality=1;slowFrames=0;resolution();paint()}
const horse=(()=>{
 const buf=Uint8Array.from(atob(mountData),c=>c.charCodeAt(0)).buffer;
 const len=new DataView(buf).getUint32(12,true),doc=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,20,len)));
 function get(i){let a=doc.accessors[i],v=doc.bufferViews[a.bufferView],C=a.componentType===5123?Uint16Array:Float32Array;return new C(buf,28+len+v.byteOffset,v.byteLength/C.BYTES_PER_ELEMENT)}
 const pos=get(0);
 return {poses:Array.from({length:15},(_,i)=>get(i+3).map((v,j)=>(v+pos[j])*.01)),rgb:get(1),ids:get(18)}
})();
let tris=[],baseX,baseY,dist,yaw;
function point(x,y,z){
 const depth=dist+z*cos(yaw)+x*sin(yaw),k=f/depth;
 return [baseX+(x*cos(yaw)-z*sin(yaw))*k,baseY+(1.22-y)*k,depth]
}
function face(pts,c,shade=1){
 let a=pts[0],b=pts[1],d=pts[2];
 if(typeof c!=='string'){
 const v=b[0]-a[0],u=b[1]-a[1],k=b[2]-a[2],r=d[0]-a[0],s=d[1]-a[1],t=d[2]-a[2];
 const nx=u*t-k*s,ny=k*r-v*t,nz=v*s-u*r;
 const light=shade*(.54+.61*abs((nx*.57-ny*.8+nz*.17)/(Math.sqrt(nx*nx+ny*ny+nz*nz)||1)));
 c='rgb('+floor(c[0]*light)+','+floor(c[1]*light)+','+floor(c[2]*light)+')'
 }
 const p=pts.map(q=>point(...q));tris.push([p.reduce((n,q)=>n+q[2],0)/p.length,p,c])
}
function rod(a,b,r,s,c,n=7){
 const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],len=Math.hypot(dx,dy,dz)||1;
 let u=[dy,-dx,0],m=Math.hypot(dx,dy);
 if(!m){u=[1,0,0];m=1}
 u=u.map(v=>v/m);
 const v=[dz*u[1],-dz*u[0],dy*u[0]-dx*u[1]].map(v=>v/len);
 const ring=(p,r)=>Array.from({length:n},(_,i)=>p.map((x,j)=>x+r*(u[j]*cos(i*2*PI/n)+v[j]*sin(i*2*PI/n))));
 let A=ring(a,r),B=ring(b,s);
 for(let i=0;i<n;i++){let j=(i+1)%n;face([A[i],B[i],B[j],A[j]],c)}
 face(A,c);face(B,c)
}
const coal=[33,30,31],metal=[69,60,51],red=[186,28,16],gold=[205,151,73],black=[16,14,17];
function drawHorse(t){
 const {poses,rgb,ids}=horse;const k=cycle%15,a=poses[floor(k)],b=poses[(floor(k)+1)%15],u=k%1;
 const vertices=[];let high=0;
 for(let i=0;i<a.length;i+=3){
 const q=[0,1,2].map(j=>a[i+j]*(1-u)+b[i+j]*u);q[0]-=.02;q[2]+=.13;
 if(abs(q[2])<.28)high=max(high,q[1]);vertices.push(q)
 }
 for(let i=0;i<ids.length;i+=3){
 const n=ids[i],tone=rgb[n*3],dark=tone<.11;
 const col=dark?[27,22,21]:[[60,54,54],[244,225,194],[168,80,42]][coat];
 face([vertices[n],vertices[ids[i+1]],vertices[ids[i+2]]],col,.58+tone*1.13)
 }
 rod([0,high-.18,-.32],[0,high-.15,.28],.29,.26,[95,32,22]);
 for(const side of [-1,1])rod([side*.24,high-.1,-.32],[side*.25,high-.06,.18],.027,.03,gold);
 return high+.045
}
function warrior(y,t,stand,riding){
 const tilt=riding?.18+.035*sin(cycle*.42):.08*(1-stand);
 const p=(x,b,z)=>[x,y+b,z+tilt*b];
 for(const s of [-1,1]){
 const hip=p(s*.13,0,0),knee=riding?p(s*.38,-.27,.3):[s*.22,.18+.35*stand,.49*(1-stand)+.05],heel=riding?p(s*.38,-.67,.02):[s*.2,.095,-.02];
 rod(hip,knee,.154,.111,coal);rod(knee,heel,.11,.074,black);rod(heel,[heel[0],heel[1]-.03,heel[2]+.19],.088,.07,metal)
 }
 rod(p(0,-.12,0),p(0,.48,0),.26,.225,coal,10);
 for(let i=0;i<6;i++)rod(p(0,i*.074,0),p(0,i*.074+.055,0),.217+i*.007,.20+i*.007,i===1?red:metal,10);
 rod(p(0,.49,0),p(0,.74,.01),.12,.146,black);
 rod(p(0,.485,0),p(0,.56,0),.19,.15,red,10);
 rod(p(0,.708,0),p(0,.91,0),.405,.035,[102,72,43],18);
 rod(p(0,.693,0),p(0,.71,0),.403,.405,black,18);
 const a=clamp((t-attack)/.78),swing=sin(PI*a);
 for(let i=0;i<4;i++)rod(p(0,.09+i*.09,-.22),p(0,.108+i*.09,-.22),.097,.093,i===2?gold:metal);
 rod(p(0,.3,-.265),p(0,.3,-.32),.085,.07,gold,10);
 for(const s of [-1,1]){
 const armed=s===1||weapon===2,force=armed?(weapon===2&&s===-1?sin(PI*clamp((a-.17)*1.21)):swing):0;
 const elbow=p(s*(.33+.17*force),.21+.23*force,.05),hand=p(s*(.21+.42*force),.22+.34*force,.41);
 rod(p(s*.2,.43,0),elbow,.113,.094,coal);rod(elbow,hand,.097,.056,metal);rod(hand,p(hand[0],.25+.34*force,.445),.068,.053,black);
 for(let i=0;i<3;i++)rod(p(s*(.26+i*.026),.409-i*.056,0),p(s*(.26+i*.026),.471-i*.056,0),.159,.132,i===1?metal:coal);
 if(riding){
  rod(hand,[s*.115,1.62,.98],.009,.009,black,4);
  rod([s*.28,y-.08,.25],[s*.38,y-.67,.05],.018,.018,gold,4);
 }
 if(!armed)continue;
 const angle=.67+force*(weapon===1?.91:1.73),tip=l=>[hand[0]+l*s*sin(angle)*(weapon===1?1-.61*force:1),hand[1]+l*cos(angle),hand[2]+(weapon===1?1.28*force-.18:-.18)*l];
 if(force>.2){
 const trail=weapon===1?1.62:weapon===2?.72:1.02;
 const v=tip(trail);
 face([tip(.18),v,[v[0]-.16*s,v[1]+force*.49,v[2]-.15]],'rgba(255,241,191,.56)')
 }
 if(weapon===1){rod(tip(-1),tip(1.24),.025,.018,[99,49,27]);rod(tip(1.24),tip(1.6),.062,.001,[229,226,208])}
 else {rod(tip(-.24),hand,.027,.026,black);rod(hand,tip(.055),.078,.078,gold);rod(tip(.055),tip(weapon===2?.73:1.06),.031,.006,[227,232,238])}
 }
 // Two cloth ribbons with a travelling wave, attached behind the collar.
 for(const s of [-1,1]){
 const edge=(i,r)=>p(-i*.74+sin(i*5+t*6)*i*.18,.52+.073*sin(i*9-t*8)+r*.052-i*(.25+s*.08),-.17-i*(1.04+s*.27));
 for(let i=0;i<14;i++){let r=i/14,q=(i+1)/14;face([edge(r,0),edge(q,0),edge(q,1),edge(r,1)],i%3?'#cb2016':'#b11810')}
 }
}
function model(t,riding,standing=0){
 tris=[];
 const k=f/dist;
 g.fillStyle='#34281b55';g.beginPath();g.ellipse(baseX,baseY+k*1.21,k*(riding?.88:.48),k*.115,0,0,2*PI);g.fill();
 if(phase==='choose'||riding){
 let y=drawHorse(t);if(riding)warrior(y,t,1,true)
 }else warrior(.32+.64*standing,t,standing,false);
 tris.sort((a,b)=>b[0]-a[0]);g.lineWidth=.62;
 for(const [,points,color] of tris){
 g.fillStyle=g.strokeStyle=color;g.beginPath();g.moveTo(points[0][0],points[0][1]);
 for(let i=1;i<points.length;i++)g.lineTo(points[i][0],points[i][1]);
 g.closePath();g.fill();if(quality>.7)g.stroke()
 }
}
function field(front,t){
 // World-space tufts wrap behind the camera. Plumes lean in coherent gusts.
 const skyY=h*.481,camH=(baseY+f*1.22/dist-skyY)*dist/f;
 const split=dist-.58;
 const shades=['#fbf5d9','#e2cc96','#fffdf0','#cdb681','#f7ecd1'];
 for(let i=0;i<grass.length;i+=quality<.85?2:1){
 const [a,b,q,r]=grass[i];
 const z=1.35+((b*26-road%26+26)%26);
 if((z<split)!==front)continue;
 const X=a*(w/h*9+3);
 const k=f/z,x=baseX+k*(X+look*.17*(z-dist)),y=skyY+camH*k;
 if(x<-.5*k||x>w+.5*k||y-h>1.15*k)continue;
 g.globalAlpha=.82*clamp((y-h*.56)/(h*.17));if(!g.globalAlpha)continue;
  let height=(.39+.49*q)*(.68+.32*min(1,abs(X)));
 if(abs(X)<.72)height*=.45;
 const wind=.16+.11*sin(X*.7+z*.41-t*3)+.094*r;
 const tipX=x+wind*k,tipY=y-height*k;
 g.strokeStyle=r>.52?'#947b40aa':'#a3976099';g.lineWidth=max(.65,k*.009);
 g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x,tipY+.3*k,tipX,tipY);g.stroke();
 g.strokeStyle=shades[floor(r*5)];g.lineWidth=max(1,k*.014);g.beginPath();g.moveTo(tipX,tipY);g.quadraticCurveTo(tipX+wind*k*.48,tipY-.13*k,tipX+wind*k,tipY-(.14+.08*q)*k);g.stroke();
 }
 g.globalAlpha=1;
}
// Numbered banners are anchored in world space. A lateral offset opens up as each one passes.
function banners(t){
 if(phase!=='ride')return;
 const dy=h*.482;
 for(let j=5;j>=0;j--){
 const z=2.3+j*13-(road%13),id=floor(road/13)+j,side=id%2?1:-1;
 if(z<1.6)continue;
 const k=f/z,x=baseX+k*side*3.48+look*w*.07,y=dy+h*1.68/z;
 g.save();g.globalAlpha=clamp((55-z)/36)*.94;
 g.strokeStyle='#2d211a';g.lineWidth=max(1,.033*k);g.beginPath();g.moveTo(x,y);g.lineTo(x,y-3.8*k);g.stroke();
 const width=k*.6;g.fillStyle='#411516';
 g.fillRect(x-width/2,y-k*3.7,width,k*.045);
 for(let n=0;n<20;n++){
 const d=n/20,shift=sin(d*7-t*5+id)*width*d*.28;
 g.fillStyle='rgb('+(132+22*sin(d*7-t*5+id))+',20,16)';
 g.fillRect(x-width*.45+shift,y-k*(3.65-d*1.72),width*.9,k*.09+1)
 }
 g.fillStyle='#ffedd1';g.font='bold '+max(1,k*.22)+'px Georgia';g.textAlign='center';
 g.fillText(num(index),x,y-k*3.14);g.strokeStyle='#e4bf83';g.lineWidth=.021*k;
 g.beginPath();g.arc(x,y-k*3.22,.19*k,0,PI*2);g.stroke();g.restore()
 }
}

function petals(t){
 for(const [u,v,a] of leaves){
 const x=((u+t*.073*(.25+a))%1)*w,y=((v+t*.067*(.27+a))%1)*h;
 const r=(1.6+6*a)*min(w,h)/830;
 g.save();g.translate(x,y);g.rotate(t*2+u*18);g.scale(.18+abs(cos(t*3+a*9)),1);
 g.fillStyle=a>.5?'#ac150ee6':'#e34523af';g.beginPath();g.moveTo(-r,0);g.quadraticCurveTo(0,-r*.7,r,0);g.quadraticCurveTo(0,r*.9,-r,0);g.fill();g.restore()
 }
}
function paint(now=performance.now()){
 cancelAnimationFrame(frame);
 if(travel&&!still&&!document.hidden&&!$('dialog').open&&quality>.66){
 slowFrames=now-last>42?slowFrames+1:max(0,slowFrames-1);
 if(slowFrames>=9){quality*=.8;slowFrames=0;resolution()}
 }
 const dt=still||document.hidden||$('dialog').open?0:min(.12,max(0,(now-last)/1000));last=now;
 clock+=dt;look+=(aim-look)*(1-Math.exp(-dt*7));const t=clock;
 g.clearRect(0,0,w,h);
 if(phase!=='home'){
 const age=t-entered;
 if(phase==='rise'&&(age>=1.55||still))selectHorse();
 const day=phase==='rise'?ease((age-.32)/1.13):1;
 const riding=phase==='ride';
 drift+=(heading-drift)*(1-Math.exp(-dt*3.8));
 vista(t,day);
 if(riding||phase==='choose'){
 const speed=riding?1.32+.68*(1-ease(age/1.1)):.69;
 cycle+=dt*15*speed;road+=dt*speed*6.4;
 if(riding){
  if(zone===1){field(false,t);g.globalAlpha=1;banners(t)}
  else valley(t);
  trailText(t)
 }
 }
 model(t,riding,ease((age-.1)/.82));
 if(riding&&zone===1)field(true,t)
 }
 g.globalAlpha=1;petals(t);
 if(!still&&!document.hidden&&!$('dialog').open)frame=requestAnimationFrame(paint)
}
addEventListener('pointermove',e=>{if(e.pointerType==='mouse')aim=e.clientX/innerWidth-.5});
addEventListener('resize',size);document.addEventListener('visibilitychange',()=>paint());
function setMotion(){document.body.classList.toggle('still',still);$('#motion').textContent=still?'▷':'Ⅱ';$('#motion').title=still?'Resume motion':'Pause motion';$('#motion').setAttribute('aria-label',$('#motion').title);paint()}
$('#motion').onclick=()=>{still=!still;setMotion()};size();setMotion()
