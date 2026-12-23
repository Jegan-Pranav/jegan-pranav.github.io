// Each landmark is rooted to the trail. Distances and heights in metres.
const regions=['stable','field','forest','village','castle'];
const maps=regions.map(n=>{const im=new Image();im.src=n+'.webp';return im});
const places=['Silver grass','Cedar pass','Shrine road','Lantern village','Castle approach','The keep'];
const route=[1,2,2,3,4,4];
let zone=0,prior=0,shiftAt=-5,drift=0,heading=0,automatic=true,waypointTime=0;
const clampLane=n=>max(-1,min(1,n));
function changeZone(next){
 prior=zone;zone=next;shiftAt=clock;
}
function changeLane(direction){heading=clampLane(heading+direction)}
const smooth=t=>still?1:ease((t-shiftAt)/.76);
function vista(t,day){
 const wide=w/h>1.06;
 const blend=1;
 const draw=(im,alpha,scaleFactor=1)=>{
 if(!im.naturalWidth||!alpha)return;
 const s=max(w/im.width,h/im.height)*1.12*scaleFactor;
 g.globalAlpha=alpha;
 g.drawImage(im,(w-s*im.width)/2+w*(look*.026+sin(road*.013)*.022-.012*drift),(h-s*im.height)/2,im.width*s,im.height*s);
 g.globalAlpha=1
 };
 g.fillStyle='#241d17';g.fillRect(0,0,w,h);
 if(day<1)draw(night,1);
 const scale=1+(phase==='ride'?.055*sin((t-shiftAt)*.57):0);

 draw(maps[zone].naturalWidth?maps[zone]:meadow,day*blend,scale);
 if(day<1){g.fillStyle='rgba(25,8,6,'+(.38*(1-day))+')';g.fillRect(0,0,w,h)}
 f=min(w*1.2,h*1.35);
 dist=wide?7.9:5.1;
 if(phase==='choose')dist=wide?6.2:5.45;
 if(phase==='rise')dist=wide?5.65:4.2;
 baseX=w*(wide?.677:.5)+look*w*.03+drift*w*.077;
 baseY=h*(wide?.57:.54);
 const turn=phase==='ride'&&!still?ease((t-entered)/1.1):1;
 yaw=phase==='choose'?1.34+sin(t*.58)*.18-(still?0:.67*(1-ease((t-entered)/.64))):phase==='rise'?-2.18:
   (.25+.3*sin(t*.56)-look*.73+drift*.18+sin(1.62*index)*.46)*turn+.95*(1-turn);
}
const plank=['#3e3023','#513b2c','#3a3026','#4b3628'];
function valley(t){
 const wide=w/h>1.06;
 const vanY=h*(wide?.503:.515),vanX=w*(wide?.56:.5)+look*w*.043;
 const zscale=(baseY+f*1.22/dist-vanY)*dist;
 const bend=(z)=>.012*z*sin(.027*road+z*.04);
 function project(x,y,z){
 const k=f/z;
 return [vanX+k*(x-drift*.79+bend(z))+(baseX-vanX)*min(1,dist/z),vanY+zscale/z-y*k]
 }
 function fill(c,...points){
 g.fillStyle=c;g.beginPath();
 points.forEach((p,i)=>i?g.lineTo(...project(...p)):g.moveTo(...project(...p)));g.closePath();g.fill()
 }
 function rect(x,y,z,width,height,c){
 const [a,b]=project(x,y,z);g.fillStyle=c;g.fillRect(a,b,width*f/z,-height*f/z)
 }
 function timber(x,y,z,u,v,d,front,side,cap){
 const x2=x+u,y2=y+v,z2=z+d,s=x<0?x2:x;
 rect(x,y,z,u,v,front);
 fill(side,[s,y,z],[s,y2,z],[s,y2,z2],[s,y,z2]);
 const yy=y2<zscale/f?y2:y;
 fill(cap,[x,yy,z],[x2,yy,z],[x2,yy,z2],[x,yy,z2]);
 }
 function torii(z){
 for(const s of [-1,1]){
 const x=s*3.9;
 timber(x-.22,-.3,z,.44,6.58,.44,'#842d17','#4b140b','#c87043');
 rect(x+.105,0,z-.015,.039,6.23,'#e8834455');
 timber(x-.29,-.24,z-.08,.58,1,.58,'#252022','#0b0c0a','#665237');
 for(const y of [.82,4.47,5.72])rect(x-.235,y,z-.01,.47,.045,'#cc9855')
 }
 timber(-5.12,4.63,z-.03,10.24,.29,.47,'#ae4020','#451b13','#4f1808');
 timber(-.31,4.92,z-.05,.62,.91,.46,'#242122','#342720','#15120c');
 rect(-.24,5.01,z-.07,.48,.7,'#cc9e5f');rect(-.19,5.06,z-.08,.38,.6,'#402716');
 timber(-5.47,5.82,z-.09,10.94,.38,.69,'#882512','#532012','#461817');
 for(const s of [-1,1]){
 fill('#211e1c',[0,6.16,z-.14],[s*4,6.16,z-.14],[s*5.7,6.53,z-.14],[s*6.04,6.95,z-.14],[s*4,6.48,z-.14],[0,6.48,z-.14]);
 rect(s*5.4,6.42,z-.15,.065,.21,'#d2b073')
 }
 }
 function lamp(x,z){
 const a=zone===3||zone===4;
 timber(x-.068,-.1,z,.14,1.55,.15,'#3e2c1a','#1a130e','#906d44');
 timber(x-.23,1.3,z-.12,.46,.1,.43,'#291f18','#161112','#362619');
 timber(x-.18,1.4,z-.09,.36,.55,.35,a?'#ffdd81':'#dec79e',a?'#e38539':'#aa8561','#985433');
 for(let j=-1;j<=1;j++)rect(x+j*.16-.013,1.41,z-.11,.026,.54,'#422d17');
 fill('#201a15',[x-.35,1.95,z-.16],[x,2.24,z-.16],[x+.35,1.95,z-.16]);
 if(a){const [X,Y]=project(x,1.62,z);let r=1.12*f/z,glow=g.createRadialGradient(X,Y,0,X,Y,r);glow.addColorStop(0,'#ffb8478c');glow.addColorStop(1,'#f9460b00');g.fillStyle=glow;g.fillRect(X-r,Y-r,r*2,r*2)}
 }
 function tree(x,z,i){
 let [a,b]=project(x,0,z),k=f/z;
 let r=(.23+.1*sin(i))*k;
 if(a+r<0||a-r>w)return;
 const bark=g.createLinearGradient(a-r,0,a+r,0);bark.addColorStop(0,'#29231c');bark.addColorStop(.46,'#191a15');bark.addColorStop(1,'#685138');
 g.fillStyle=bark;g.fillRect(a-r,0,r*2,b);
 for(let l=0;l<14;l++){g.fillStyle=l%2?'#12171370':'#cab47832';g.fillRect(a-r+2*r*l/14,0,k*.009,b)}
 for(let m=0;m<6;m++){
 const side=1-2*(m%2),y=4.5+m*1.38+.42*sin(i*m);
 fill('#282318',[x,y,z],[x+side*1.31,y+.91,z+.3],[x,y+.21,z]);
 }
 }
 // Paint from the distance to the eye, including a curved bridge deck.
 const m=floor(road),frac=road-m;
 if(zone===4||zone===3){
 for(let j=58;j>=2;j--){
 const z=j-frac,far=z+1.02;
 g.globalAlpha=clamp((55-z)/30)*smooth(t);
 for(let n=0;n<3;n++){
 const d=z+n/3;
 fill(zone===4?plank[(m+j+n)%4]:'#61534266',[-2.66,0,d],[2.66,0,d],[2.66,0,d+.33],[-2.66,0,d+.33])
 }
 for(const side of [-1,1]){
 const x=side*2.68;
 if((j+m)%3===0)timber(x-.084,-.18,z,.168,1.27,.168,'#472110','#291a15','#be9250');
 for(const y of [.32,.86])timber(x-.075,y,z,.15,.097,far-z,'#812b19','#521e14','#ac603e');
 }
 }}
 for(let j=55;j>=2;j--){
 const z=j-frac,id=j+m;
 if(z<1.7)continue;
 g.globalAlpha=clamp((52-z)/26)*smooth(t);
 for(const side of [-1,1]){
 if(zone===2&&id%3===0)tree(side*(4.6+.69*cos(id*2)),z,id+side);
 if(zone===2&&id%4===0)tree(side*(8+.84*sin(id)),z,id);
 if(zone!==1&&id%8===0)lamp(side*(zone===2?3.21:2.68),z);
 }
 if(id%32===0&&zone!==1&&zone!==3)torii(z)
 }
 g.globalAlpha=1
}
