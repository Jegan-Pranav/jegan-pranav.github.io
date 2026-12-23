// Right-handed model coordinates, +Z along the trail. Distances in metres.
function createPass(canvas) {
 const gl = canvas.getContext('webgl2',{alpha:true,antialias:true,premultipliedAlpha:true});
 if(!gl)return null;
 const {sin,cos,PI,min,max,abs,hypot,floor}=Math;
 const vertex=`#version 300 es
 layout(location=0) in vec3 position;
 layout(location=1) in vec3 norm;
 layout(location=2) in vec3 color;
 layout(location=3) in vec3 attr;
 uniform vec4 camera; // travel, distance, yaw, time
 uniform vec4 lens; // focal x,y, principal x, y
 uniform float lane;
 uniform bool local;
 out vec3 tint,N,pos;
 out vec2 uv;
 flat out float type;
 out float depth;
 float bend(float z){return 2.9*sin(z*.074)+1.3*sin(z*.161);}
 void main(){
  vec3 p=position;
  tint=color;uv=attr.xy;type=attr.z;
  if(type==2.0){
   float wind=.165+.175*sin(p.x*.44+p.z*.73+camera.w*2.8)+.13*sin(8.0*p.x+camera.w*4.);
   p.x+=attr.x*wind;
   p.y-=attr.x*wind*.15;
  }
  if(type==3.0)p.x+=sin(p.z+camera.w*1.8)*.09*attr.y;
  pos=p;N=norm;
  if(!local){
   p.z-=camera.x;
   p.x+=bend(p.z+camera.x)-bend(camera.x)-lane;
  }
  float c=cos(camera.z),s=sin(camera.z);
  vec3 eye=vec3(c*p.x-s*p.z,p.y-1.54,s*p.x+c*p.z+camera.y);
  depth=eye.z;
  gl_Position=vec4(eye.xy*lens.xy+lens.zw*eye.z,eye.z*1.003-.32,eye.z);
 }`;
 const fragment=`#version 300 es
 precision highp float;
 in vec3 tint,N,pos;
 in vec2 uv;
 flat in float type;
 in float depth;
 uniform sampler2D tree;
 uniform vec2 rider;
 uniform float dusk;
 out vec4 frag;
 float noise(vec2 q){vec3 k=fract(q.xyx*.1031);k+=dot(k,k.yzx+33.33);return fract((k.x+k.y)*k.z);}
 void main(){
  vec3 rgb=tint;
  if(type==3.){
   vec4 tex=texture(tree,uv);if(tex.a<.48)discard;
   rgb=tex.rgb*tint;
  }else if(type==1.){
   float sand=noise(floor(pos.xz*98.))*.14+noise(floor(pos.xz*11.))*.07;
   float verge=smoothstep(1.14,1.82,abs(pos.x)+.14*sin(pos.z*1.35)+sand);
   rgb=mix(vec3(.57,.414,.272),tint,verge);
   rgb*=.78+sand+.08*sin(pos.z*1.1+pos.x*.72);
   vec2 d=(pos.xz-rider)*vec2(1.16,.62);
   rgb*=1.-.72*exp(-dot(d,d)*1.75);
  }else if(type==0.){
   vec3 n=normalize(N);
   float side=abs(dot(n,normalize(vec3(.65,.74,.23))));
   float rim=pow(1.-abs(n.z),3.);
   float grain=noise(floor(pos.xz*164.+pos.y*157.));
   rgb=rgb*(.4+.62*side+.11*grain)+vec3(.17,.108,.056)*rim;
  }
  rgb*=mix(vec3(1.),vec3(.86,.66,.61),dusk);
  float fog=smoothstep(11.,58.,depth);
  rgb=mix(rgb,mix(vec3(.91,.86,.73),vec3(.93,.59,.38),dusk),fog*.75);
  float alpha=1.-smoothstep(31.,52.,depth);
  frag=vec4(rgb*alpha,alpha);
 }`;
 const program=gl.createProgram();
 for(const [src,kind] of [[vertex,gl.VERTEX_SHADER],[fragment,gl.FRAGMENT_SHADER]]){
  const shader=gl.createShader(kind);gl.shaderSource(shader,src);gl.compileShader(shader);
  if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
  gl.attachShader(program,shader);
 }
 gl.linkProgram(program);
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
 gl.useProgram(program);
 const uni=name=>gl.getUniformLocation(program,name);
 const cam=uni('camera'),lens=uni('lens'),local=uni('local'),lane=uni('lane'),rider=uni('rider'),dusk=uni('dusk');
 gl.enable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
 gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);
 const maple=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,maple);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));
 const tree=new Image();tree.onload=()=>{
  gl.bindTexture(gl.TEXTURE_2D,maple);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,tree);
  gl.generateMipmap(gl.TEXTURE_2D)
 };if(location.protocol!=='file:')tree.src='maple.webp';
 function buffer(){
  const vao=gl.createVertexArray(),vbo=gl.createBuffer();
  gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,vbo);
  for(let i=0;i<4;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,48,i*12)}
  return {vao,vbo}
 }
 const moving=buffer(),terrain=buffer();
 let batch=new Float32Array(12*100000),ptr=0;
 const up=[0,1,0],plain=[0,0,0];
 function put(p,n,c,a=plain){
  if(ptr+12>batch.length){const next=new Float32Array(batch.length*2);next.set(batch);batch=next}
  for(const v of [p,n,c,a]){batch[ptr++]=v[0];batch[ptr++]=v[1];batch[ptr++]=v[2]}
 }
 function upload(buf,usage){
  gl.bindVertexArray(buf.vao);gl.bindBuffer(gl.ARRAY_BUFFER,buf.vbo);
  gl.bufferData(gl.ARRAY_BUFFER,batch.subarray(0,ptr),usage);
  buf.size=ptr/12;ptr=0
 }
 const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
 const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
 const unit=v=>{let d=hypot(...v)||1;return v.map(x=>x/d)};
 function quad(a,b,c,d,col,meta=plain){
  const n=unit(cross(sub(b,a),sub(c,a)));
  for(const q of [a,b,c,a,c,d])put(q,n,col,meta)
 }
 function tube(a,b,r,s,color,count=10,oval=1){
  const axis=unit(sub(b,a)),u=unit(cross(axis,abs(axis[1])>.94?[0,0,1]:up)),v=cross(axis,u);
  let last;
  for(let i=0;i<=count;i++){
   let t=i*2*PI/count;
   const norm=u.map((x,k)=>x*cos(t)+v[k]*sin(t)*oval);
   const pair=[a.map((x,k)=>x+norm[k]*r),b.map((x,k)=>x+norm[k]*s),norm];
   if(last){
    for(const [p,n] of [[last[0],last[2]],[last[1],last[2]],[pair[0],norm],[pair[0],norm],[last[1],last[2]],[pair[1],norm]])put(p,n,color)
   }
   last=pair
  }
 }
 const lacquer=[.59,.125,.056],ink=[.085,.069,.075],wood=[.26,.134,.092],brass=[.91,.62,.26],silk=[.92,.062,.028];
 function beam(x,y,z,w,h,d,c){
  const x0=x-w/2,x1=x+w/2,z0=z-d/2,z1=z+d/2,Y=y+h;
  const b=[[x0,y,z0],[x1,y,z0],[x1,y,z1],[x0,y,z1]],t=b.map(p=>[p[0],Y,p[2]]);
  for(let i=0;i<4;i++){const j=(i+1)%4;quad(b[i],b[j],t[j],t[i],c)}
  quad(...t,c);quad(...b,c)
 }
 function gate(z){
  for(const side of [-1,1]){
   const x=side*3.05;
   tube([x,0,z],[x*.96,5.62,z],.225,.181,lacquer);
   for(const [y,h,r,c] of [[0,.69,.25,ink],[.69,.052,.25,brass],[5.24,.21,.245,ink]])beam(x,y,z,r*2,h,r*2,c)
  }
  beam(0,4.19,z,7.8,.29,.28,lacquer);beam(0,4.43,z,.38,.92,.31,lacquer);
  beam(0,5.31,z,8.22,.28,.48,lacquer);beam(0,5.59,z,8.55,.17,.59,ink);
  beam(0,4.43,z-.3,.63,.94,.09,brass);beam(0,4.49,z-.36,.53,.81,.05,ink)
 }
 function lamp(x,z){
  beam(x,0,z,.19,1.46,.19,wood);beam(x,1.34,z,.55,.09,.55,ink);
  beam(x,1.43,z,.4,.62,.4,[1,.76,.39]);
  for(const i of [-.21,.21])for(const j of [-.21,.21])beam(x+i,1.41,z+j,.038,.69,.038,ink);
  beam(x,2.05,z,.62,.07,.62,ink);tube([x,2.11,z],[x,2.44,z],.47,0,ink,4)
 }
 let seed=347;
 function rand(){seed=seed*16807%2147483647;return seed/2147483647}
 const ranges=[];
 for(let z=-12;z<372;z++){
  ranges.push(ptr/12);
  const gold=z<89||z>260,base=gold?[.57,.52,.28]:[.25,.295,.13];
  for(let k=-18;k<18;k+=2)quad([k,0,z],[k+2,0,z],[k+2,0,z+1],[k,0,z+1],base,[0,0,1]);
  if([8,89,105,121,137,217,263,284,302].includes(z))gate(z);
  for(const side of [-1,1]){
   if(z%9===0&&z>74)lamp(2.51*side,z);
   if(z>=176&&z<=236){
    beam(side*2.9,.39,z,.11,.13,1.01,lacquer);beam(side*2.9,.86,z,.11,.13,1.01,lacquer);
    if(z%3===0)beam(side*2.9,0,z,.17,1.19,.17,wood);
   }
   if(z%((z>70&&z<228)?5:17)===0){
    const height=6+rand()*5,X=side*(5.75+rand()*4),width=height*.51;
    const c=gold?[1,.96,.85]:[.74,.8,.64];
    for(const [u,v] of [[0,0],[0,1],[1,1],[0,0],[1,1],[1,0]])
     put([X+(2*u-1)*width,v*height-.28,z+side*1.5],up,c,[side<0?1-u:u,v,3])
   }
   for(let j=0;j<95;j++){
    const d=rand(),X=side*(1.36+d*d*10),Z=z+rand(),h=(.29+rand()*.65)*(gold?1:.66)*min(1,d*4+.11);
    const a=[X,0,Z],b=[X+.019,0,Z],c=[X+.045,h,Z];
    const color=[base[0]*.64,base[1]*.71,base[2]*.74];
    put(a,up,color,[0,0,2]);put(b,up,color,[0,0,2]);put(c,up,base,[h,0,2]);
    if(gold||rand()<.19){
     const pale=[1,.93+rand()*.07,.71+rand()*.27];
     put([X+.018,h*.7,Z],up,base,[h*.7,0,2]);
     put([X+.061,h*.86,Z],up,pale,[h*.86,0,2]);
     put([X+.072,h+.115,Z],up,pale,[h+.16,0,2])
    }
   }
  }
 }
 upload(terrain,gl.STATIC_DRAW);
 batch=new Float32Array(12*40000);
 // Decode the embedded glTF and weld coincident vertices for smooth lighting.
 const raw=Uint8Array.from(atob(mountData),ch=>ch.charCodeAt(0)).buffer;
 const len=new DataView(raw).getUint32(12,true);
 const doc=JSON.parse(new TextDecoder().decode(new Uint8Array(raw,20,len)));
 function read(i){
  const a=doc.accessors[i],v=doc.bufferViews[a.bufferView],T=a.componentType===5123?Uint16Array:Float32Array;
  return new T(raw,28+len+v.byteOffset,v.byteLength/T.BYTES_PER_ELEMENT)
 }
 const rest=read(0),tones=read(1),indices=read(18);
 const vertices=Array.from({length:rest.length/3},(_,i)=>i*3);
 const poses=Array.from({length:15},(_,frame)=>{
  const delta=read(3+frame);
  const points=vertices.map(k=>[0,1,2].map(j=>(rest[k+j]+delta[k+j])*.01));
  const groups=new Map();
  const normals=points.map(p=>{const key=p.join();if(!groups.has(key))groups.set(key,[0,0,0]);return groups.get(key)});
  for(let j=0;j<indices.length;j+=3){
   const a=indices[j],b=indices[j+1],c=indices[j+2];
   const n=cross(sub(points[b],points[a]),sub(points[c],points[a]));
   for(const id of [a,b,c])for(let k=0;k<3;k++)normals[id][k]+=n[k]
  }
  return {points,normals:normals.map(unit)}
 });
 const mixes=[[.29,.23,.22],[1.42,1.29,1.12],[.65,.285,.14]];
 const coats=mixes.map(base=>vertices.map(k=>tones[k]<.11?ink:base.map(v=>v*(.46+tones[k]*1.32))));
 const lerp=(a,b,s)=>a.map((v,i)=>v+(b[i]-v)*s);
 function horse(t,coat){
  const i=floor(t)%15,u=t%1,A=poses[i],B=poses[(i+1)%15];
  const p=vertices.map((_,j)=>lerp(A.points[j],B.points[j],u));
  const n=vertices.map((_,j)=>lerp(A.normals[j],B.normals[j],u));
  for(const j of indices)put(p[j],n[j],coats[coat][j]);
  let seat=0;
  for(const q of p)if(abs(q[2])<.17)seat=max(seat,q[1]);
  // Fit bridle, saddle blanket and straps to the animated horse.
  const muzzle=p.filter(point=>point[1]>1.04).reduce((a,b)=>b[2]-b[1]*.14>a[2]-a[1]*.14?b:a);
  const poll=p.reduce((a,b)=>b[1]>a[1]?b:a);
  const leather=[.135,.059,.031];
  for(const side of [-1,1]){
   const cheek=[side*.124,poll[1]-.132,poll[2]-.02];
   const bit=[side*.094,muzzle[1]+.04,muzzle[2]-.12];
   tube(cheek,bit,.018,.018,leather,6);
   tube(bit,[side*.18,seat+.21,.42],.01,.011,leather,5);
   tube(bit,[bit[0]+.025*side,bit[1],bit[2]],.037,0,brass,10);
   const start=[side*.29,seat-.11,.19],end=[side*.32,seat-.21,-.53];
   tube(start,end,.045,.057,cord);tube(end,[side*.27,seat-.47,-.47],.024,.026,leather);
   tube(start,[side*.285,seat-.51,.23],.031,.035,leather);
   for(let j=0;j<12;j++){
    const a=lerp(start,end,j/12);
    tube(a,[a[0]+side*.057,a[1],a[2]],.019,.011,brass,6)
   }
  }
  return seat+.033
 }
 const steel=[.21,.205,.195],cord=[.62,.11,.056];
 function ronin(base,t,gait,swing,mount){
  const bob=.022*sin(gait*PI*2/15),waist=[0,base+.09,0];
  const joint=(x,y,z)=>[x,base+y+bob*y,z+y*(.19+.046*cos(gait*PI*2/15))];
  const neck=joint(0,.63,0),head=joint(0,.77,0);
  tube([0,base-.17,-.36],[0,base-.17,.27],.338,.31,[.32,.077,.04],16,.64);
  tube(waist,neck,.19,.262,ink,18,.65);
  // Laced cuirass, layered pauldrons, articulated arms and stirrups.
  for(let j=0;j<9;j++){
   const y=.06+j*.059,r=.205+j*.006;
   tube(joint(0,y,0),joint(0,y+.06,0),r+.017,r,steel,20,.7);
   tube(joint(0,y,0),joint(0,y+.01,0),r+.02,r+.02,j%3?ink:brass,20,.7)
  }
  for(const side of [-1,1]){
   const knee=joint(side*.365,-.24+.36*mount,.24),foot=joint(side*.37,-.61+.73*mount,-.06);
   tube(joint(side*.15,.06,0),knee,.148,.094,ink);
   tube(knee,foot,.085,.053,steel);tube(foot,[foot[0],foot[1]-.04,foot[2]+.18],.081,.064,ink);
   for(let i=0;i<4;i++){
    const y=.015-i*.071;
    tube(joint(side*(.26-y*.46),y,.015),joint(side*(.29-y*.46),y-.072,.015),.14,.165,steel,10,1.58)
   }
   const force=side===1?swing:0,shoulder=joint(side*.246,.54,0);
   const elbow=joint(side*(.35+.14*force),.28+.22*force,.19);
   const hand=joint(side*(.19+.47*force),.246+.23*force,.49-.16*force);
   tube(shoulder,elbow,.094,.075,ink);tube(elbow,hand,.078,.054,steel);
   for(let i=0;i<5;i++){
    const S=lerp(shoulder,elbow,i*.134);
    tube(S,[S[0]+side*.025,S[1]-.052,S[2]+.021],.117,.138,i%2?ink:steel,12,1.16)
   }
   tube(joint(side*.137,.15,-.147),joint(side*.17,.55,-.178),.012,.014,cord);
   if(side===1){
    const end=[hand[0]+.53+.64*force,hand[1]+1.03-1.34*force,hand[2]-.48];
    tube(hand,end,.029,.006,[1.45,1.51,1.58],6);
    tube(hand,lerp(hand,end,.16),.039,.033,ink);
    tube(lerp(hand,end,.15),lerp(hand,end,.17),.082,.082,brass,14)
   }
  }
  const crest=joint(0,.387,-.186);
  for(const [r,z,c] of [[.097,0,brass],[.083,-.012,ink],[.059,-.021,brass]]){
   const a=[0,crest[1],crest[2]+z];tube(a,[0,a[1],a[2]-.01],r,0,c,20)
  }
  tube(neck,head,.136,.146,ink,16);
  const brim=joint(0,.755,0),top=joint(0,.948,0);
  tube(brim,top,.45,.025,[.245,.163,.094],48);
  tube(brim,[0,brim[1]-.018,brim[2]],.45,.44,ink,48);
  for(let i=0;i<40;i++){
   const u=i*PI/20;tube([.45*sin(u),brim[1],brim[2]+.45*cos(u)],top,.004,.002,wood,4)
  }
  tube(joint(0,.535,0),joint(0,.664,0),.26,.16,silk,18,.87);
  // A pair of ribbons with a travelling wave and different trailing lengths.
  for(let strip=0;strip<2;strip++){
   let a,b;
   for(let j=0;j<=26;j++){
    const u=j/26,s=u*(strip?1.05:1.57);
    const p=joint(-.07-s*1.06+.09*sin(6*s-t*6)*s,.61+s*(.14*sin(7*s-t*6)-.11-strip*.13),-.158-s*.58);
    const q=[p[0],p[1]-.115+.068*u,p[2]-.05*sin(s*9-t*5)];
    if(a)quad(a,b,q,p,strip?cord:silk,[0,0,4]);a=p;b=q
   }
  }
 }
 return function frame({distance,time,cycle,coat,look,turn,offset,attack,mount}){
  const w=canvas.clientWidth,h=canvas.clientHeight;
  const scale=min(1.55,devicePixelRatio,1960/w,1600/h);
  if(canvas.width!==Math.round(w*scale)||canvas.height!==Math.round(h*scale)){
   canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale);
   gl.viewport(0,0,canvas.width,canvas.height)
  }
  const wide=w/h>1.02,focus=min(w*1.16,h*1.19),dist=(wide?5.8:4.23)+.18*sin(time*.55);
  const yaw=look*.39+.13*sin(distance*.069)+turn;
  gl.clear(gl.DEPTH_BUFFER_BIT|gl.COLOR_BUFFER_BIT);
  gl.uniform4f(cam,distance,dist,yaw,time);
  gl.uniform4f(lens,2*focus/w,2*focus/h,wide?.32:0,wide?-.056:-.158);
  gl.uniform1f(lane,offset);gl.uniform2f(rider,offset,distance);
  gl.uniform1f(dusk,min(1,max(0,(distance-186)/93)));
  gl.uniform1i(local,0);gl.bindVertexArray(terrain.vao);
  const lo=max(0,floor(distance)+1),hi=min(ranges.length-1,lo+72);
  gl.drawArrays(gl.TRIANGLES,ranges[lo],ranges[hi]-ranges[lo]);
  gl.uniform1i(local,1);
  const seat=horse(cycle,coat);ronin(seat,time,cycle,attack,mount);
  upload(moving,gl.DYNAMIC_DRAW);gl.drawArrays(gl.TRIANGLES,0,moving.size)
 }
}
