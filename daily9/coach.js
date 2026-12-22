// 減肥肚的各種鍛鍊（v7 起）— 真關節動畫：同一教練骨架，每動作關節實際移動，非圖片位移
(function(){
const P=['head','neck','shL','shR','elL','elR','wrL','wrR','pelvis','hipL','hipR','kneeL','kneeR','ankL','ankR'];
const BASE={
stand:{head:[200,66],neck:[200,104],shL:[163,120],shR:[237,120],elL:[143,186],elR:[257,186],wrL:[138,252],wrR:[262,252],pelvis:[200,238],hipL:[179,244],hipR:[221,244],kneeL:[174,342],kneeR:[226,342],ankL:[172,448],ankR:[228,448]},
sit:{head:[200,72],neck:[200,110],shL:[163,126],shR:[237,126],elL:[143,192],elR:[257,192],wrL:[148,258],wrR:[252,258],pelvis:[200,268],hipL:[176,272],hipR:[224,272],kneeL:[164,352],kneeR:[236,352],ankL:[164,452],ankR:[236,452]},
plank:{head:[78,186],neck:[114,208],shL:[126,220],shR:[142,230],elL:[126,322],elR:[142,330],wrL:[126,424],wrR:[144,424],pelvis:[238,254],hipL:[234,260],hipR:[250,268],kneeL:[306,348],kneeR:[320,356],ankL:[366,442],ankR:[352,450]},
kneel:{head:[196,150],neck:[200,190],shL:[166,204],shR:[234,204],elL:[148,268],elR:[252,268],wrL:[150,336],wrR:[250,336],pelvis:[200,318],hipL:[178,326],hipR:[222,326],kneeL:[168,430],kneeR:[232,430],ankL:[150,458],ankR:[250,458]}
};
const M=(b,...frames)=>({b,frames});
// 每動作 2–4 個關鍵姿勢，關節座標真的改變（手臂/腿/軀幹），來回插值
const MOVES=[
M('stand',{},{head:[200,196],neck:[200,214],shL:[168,224],shR:[232,224],elL:[162,318],elR:[238,318],wrL:[164,420],wrR:[236,420],pelvis:[200,228]}), //1體前彎
M('sit',{elL:[120,120],elR:[280,120],wrL:[112,44],wrR:[288,44]},{elL:[104,168],elR:[296,168],wrL:[128,84],wrR:[272,84],shL:[158,126],shR:[242,126]}), //2肩胛開合 手臂上下開合
M('sit',{kneeL:[150,300],ankL:[138,392]},{kneeR:[250,300],ankR:[262,392]}), //3坐姿交替伸腿
M('stand',{kneeL:[188,342],kneeR:[212,342],ankL:[188,448],ankR:[212,448]},{elL:[104,130],elR:[296,130],wrL:[76,58],wrR:[324,58],kneeL:[140,336],kneeR:[260,336],ankL:[104,448],ankR:[296,448],pelvis:[200,230],head:[200,58]}), //4開合側踏
M('stand',{kneeL:[168,356],ankL:[150,300],elL:[160,170],wrL:[196,214]},{kneeR:[232,356],ankR:[250,300],elR:[240,170],wrR:[204,214]}), //5勾腿跳
M('stand',{elL:[150,150],wrL:[268,132],elR:[262,196],wrR:[238,150],head:[192,66]},{elR:[250,150],wrR:[132,132],elL:[138,196],wrL:[162,150],head:[208,66]}), //6交叉出拳
M('stand',{elL:[128,86],elR:[272,86],wrL:[178,52],wrR:[222,52],kneeL:[168,262],ankL:[196,340]},{elL:[128,86],elR:[272,86],wrL:[178,52],wrR:[222,52],kneeR:[232,262],ankR:[204,340]}), //7高抬膝
M('stand',{kneeL:[160,270],ankL:[190,352],elL:[150,230],elR:[250,230],wrL:[186,322],wrR:[214,322]},{kneeR:[240,270],ankR:[210,352],elL:[150,230],elR:[250,230],wrL:[186,322],wrR:[214,322]}), //8胯下擊掌
M('stand',{elL:[126,92],wrL:[172,58],kneeL:[158,268],ankL:[188,350],head:[190,72],neck:[194,110]},{elR:[274,92],wrR:[228,58],kneeR:[242,268],ankR:[212,350],head:[210,72],neck:[206,110]}), //9同側提膝
M('stand',{elL:[150,150],wrL:[176,116],elR:[250,150],wrR:[224,116],kneeL:[112,300],ankL:[58,356],pelvis:[212,238],head:[212,66]},{elL:[150,150],wrL:[176,116],elR:[250,150],wrR:[224,116],kneeR:[288,300],ankR:[342,356],pelvis:[188,238],head:[188,66]}), //10左右側踢
M('stand',{elL:[128,86],elR:[272,86],wrL:[178,52],wrR:[222,52]},{elL:[128,150],elR:[272,150],wrL:[178,116],wrR:[222,116],head:[200,128],neck:[200,166],shL:[163,182],shR:[237,182],pelvis:[200,308],hipL:[172,314],hipR:[228,314],kneeL:[132,352],kneeR:[268,352]}), //11深蹲
M('stand',{kneeL:[186,342],kneeR:[214,342],ankL:[186,448],ankR:[214,448],wrL:[170,250],wrR:[230,250]},{head:[200,170],neck:[200,206],shL:[164,220],shR:[236,220],elL:[150,320],elR:[250,320],wrL:[196,438],wrR:[204,438],pelvis:[200,300],hipL:[166,306],hipR:[234,306],kneeL:[118,356],kneeR:[282,356],ankL:[92,448],ankR:[308,448]}), //12寬蹲觸地
M('stand',{shL:[150,120],shR:[232,120],elL:[150,150],wrL:[92,128],elR:[252,196],wrR:[226,150],head:[186,66]},{shL:[168,120],shR:[250,120],elL:[148,196],wrL:[174,150],elR:[250,150],wrR:[308,128],head:[214,66]}), //13扭轉出拳
M('stand',{elL:[122,170],wrL:[150,238],kneeL:[132,292],ankL:[168,372],head:[186,76],neck:[192,112],shL:[156,128]},{elR:[278,170],wrR:[250,238],kneeR:[268,292],ankR:[232,372],head:[214,76],neck:[208,112],shR:[244,128]}), //14肘觸踝
M('stand',{},{head:[200,196],neck:[200,214],shL:[168,224],shR:[232,224],elL:[162,318],elR:[238,318],wrL:[164,420],wrR:[236,420]},{b:'plank'}), //15毛毛蟲（站→折→平板）
M('plank',{},{head:[78,240],neck:[114,258],shL:[126,268],shR:[142,276],elL:[86,344],elR:[102,350],pelvis:[238,282],hipL:[234,288],hipR:[250,294]}), //16伏地挺身 身體下降手肘彎
M('stand',{shL:[163,150],shR:[237,150],head:[200,96],neck:[200,134],elL:[150,226],elR:[250,226],wrL:[148,300],wrR:[252,300],pelvis:[200,262],hipL:[179,268],hipR:[221,268],kneeL:[162,300],ankL:[190,382]},{shL:[163,150],shR:[237,150],head:[200,96],neck:[200,134],elL:[150,226],elR:[250,226],wrL:[148,300],wrR:[252,300],pelvis:[200,262],hipL:[179,268],hipR:[221,268],kneeR:[238,300],ankR:[210,382]}), //17椅子登山者
M('plank',{kneeL:[250,330],ankL:[300,420]},{kneeR:[264,338],ankR:[286,428]}), //18登山者
M('plank',{elL:[126,330],wrL:[168,424],elR:[142,336],wrR:[184,424],kneeL:[296,316],ankL:[376,386],pelvis:[238,244]},{elL:[126,330],wrL:[168,424],elR:[142,336],wrR:[184,424],kneeR:[310,324],ankR:[362,394],pelvis:[238,262]}), //19平板交替抬腿
M('kneel',{},{head:[200,300],neck:[200,322],shL:[168,330],shR:[232,330],elL:[150,386],elR:[250,386],wrL:[118,448],wrR:[282,448],pelvis:[200,372],hipL:[178,380],hipR:[222,380]}) //20嬰兒式
];
function poseAt(move,t){
 const frames=move.frames.map(f=>{const base=BASE[f.b||move.b];const o={};P.forEach(k=>o[k]=(f[k]||base[k]).slice());return o;});
 const seg=frames.length-1, ph=(t%(seg*2)); let i=Math.min(seg-1,Math.floor(ph)), u=ph-i;
 if(ph>=seg){i=seg-1;u=1-(ph-seg);} // ping-pong back
 u=u*u*(3-2*u);
 const o={};P.forEach(k=>{o[k]=[frames[i][k][0]+(frames[i+1][k][0]-frames[i][k][0])*u,frames[i][k][1]+(frames[i+1][k][1]-frames[i][k][1])*u];});
 return o;
}
function limb(c,a,b,w,col){c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.stroke();}
function draw(c,move,t,idx){
 const p=poseAt(move,t);
 const g=c.createLinearGradient(0,0,0,500);g.addColorStop(0,'#2e5d4b');g.addColorStop(1,'#173b2a');
 c.fillStyle=g;c.fillRect(0,0,400,500);
 c.fillStyle='rgba(255,255,255,.08)';c.beginPath();c.ellipse(200,462,150,22,0,0,7);c.fill();
 if(move.b==='sit'||idx===16){ // chair
   c.fillStyle='#6b4423';c.fillRect(128,282,144,14);c.fillRect(136,296,12,158);c.fillRect(252,296,12,158);c.fillRect(128,150,12,140);c.fillRect(260,150,12,140);c.fillRect(128,150,144,12);
 }
 const skin='#e9b189',shade='#c98a5e';
 // far limbs first
 limb(c,p.hipR,p.kneeR,34,shade);limb(c,p.kneeR,p.ankR,25,shade);
 limb(c,p.shR,p.elR,25,shade);limb(c,p.elR,p.wrR,21,shade);
 // torso (thick, works front + side plank)
 limb(c,p.neck,p.pelvis,64,skin);
 limb(c,p.shL,p.shR,30,skin);
 c.strokeStyle='rgba(160,100,60,.55)';c.lineWidth=3;c.beginPath();
 c.moveTo((p.shL[0]+p.shR[0])/2,(p.shL[1]+p.shR[1])/2+18);c.lineTo(p.pelvis[0],p.pelvis[1]-8);c.stroke();
 // near limbs
 limb(c,p.hipL,p.kneeL,34,skin);limb(c,p.kneeL,p.ankL,25,skin);
 limb(c,p.shL,p.elL,25,skin);limb(c,p.elL,p.wrL,21,skin);
 // shorts: pelvis band + upper-thigh sleeves
 const mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];
 limb(c,p.hipL,mid(p.hipL,p.kneeL),40,'#2b2f36');
 limb(c,p.hipR,mid(p.hipR,p.kneeR),40,'#23272e');
 limb(c,p.hipL,p.hipR,46,'#2b2f36');
 // hands/feet
 c.fillStyle=skin;[p.wrL,p.wrR].forEach(w=>{c.beginPath();c.arc(w[0],w[1],11,0,7);c.fill();});
 [p.ankL,p.ankR].forEach(a=>{c.beginPath();c.ellipse(a[0]+6,a[1]+4,16,7,0,0,7);c.fill();});
 // head + hair + face
 limb(c,p.neck,p.head,24,skin);
 c.fillStyle=skin;c.beginPath();c.arc(p.head[0],p.head[1],30,0,7);c.fill();
 c.fillStyle='#5a3a22';c.beginPath();c.arc(p.head[0],p.head[1]-8,30,Math.PI*1.02,Math.PI*1.98);c.fill();
 c.fillStyle='#333';c.beginPath();c.arc(p.head[0]-10,p.head[1]+2,3,0,7);c.arc(p.head[0]+10,p.head[1]+2,3,0,7);c.fill();
 c.strokeStyle='#8a5a3a';c.lineWidth=3;c.beginPath();c.arc(p.head[0],p.head[1]+10,10,.15*Math.PI,.85*Math.PI);c.stroke();
}
const canvases=[...document.querySelectorAll('canvas.coach')];
const visible=new Set();
const io=new IntersectionObserver(es=>es.forEach(e=>e.isIntersecting?visible.add(e.target):visible.delete(e.target)),{rootMargin:'200px'});
canvases.forEach(cv=>{cv.width=400;cv.height=500;io.observe(cv);draw(cv.getContext('2d'),MOVES[+cv.dataset.move],0,+cv.dataset.move);});
function tick(now){visible.forEach(cv=>{const i=+cv.dataset.move;draw(cv.getContext('2d'),MOVES[i],now/1100+i*.37,i);});requestAnimationFrame(tick);}
requestAnimationFrame(tick);
window.__coachMoves=MOVES.length;
})();
