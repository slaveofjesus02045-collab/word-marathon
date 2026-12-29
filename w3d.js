// 말씀 마라톤 3D: 선수 8명(5단계)과 광장. 그림 파일 없이 도형으로 만든다.
import * as T from './three.module.min.js';
const V=(x,y,z)=>new T.Vector3(x,y,z),TAU=Math.PI*2,INK='#1a0f5e';
/* ---------- 도형 모으기: 여러 도형을 한 덩어리로 합쳐 휴대폰에서도 가볍게 ---------- */
class Kit{
  constructor(q=1){this.q=q;this.p=[];this.n=[];this.c=[];this.b=[];this.o=[];this.i=[];this.bone=0;this.ol=1}
  add(g,col,pos=[0,0,0],rot=[0,0,0],sc=[1,1,1],o={}){
    const m=new T.Matrix4().compose(V(...pos),rot.isQuaternion?rot:new T.Quaternion().setFromEuler(new T.Euler(...rot)),V(...sc)),nm=new T.Matrix3().getNormalMatrix(m),
      P=g.attributes.position,N=g.attributes.normal,k=this.p.length/3,v=V(0,0,0),c=new T.Color(col).multiplyScalar(o.glow||1),b=o.b??this.bone,ol=o.ol??this.ol;
    for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(m);this.p.push(v.x,v.y,v.z);v.fromBufferAttribute(N,i).applyMatrix3(nm).normalize();this.n.push(v.x,v.y,v.z);this.c.push(c.r,c.g,c.b);this.b.push(b);this.o.push(ol)}
    if(g.index)for(let i=0;i<g.index.count;i++)this.i.push(k+g.index.getX(i));else for(let i=0;i<P.count;i++)this.i.push(k+i);
    g.dispose();return this}
  seg(n){return Math.max(this.q<.5?5:6,Math.round(n*this.q))}
  S(r,pos,col,rot,o){const a=Array.isArray(r)?r:[r,r,r],big=Math.max(...a)>.16;return this.add(new T.SphereGeometry(1,this.seg(big?28:14),this.seg(big?20:10)),col,pos,rot,a,o)}
  dome(r,pos,col,rot,th=Math.PI/2,o){return this.add(new T.SphereGeometry(1,this.seg(28),this.seg(14),0,TAU,0,th),col,pos,rot,r,o)}
  bowl(r,pos,col,rot,o){return this.add(new T.SphereGeometry(1,this.seg(14),this.seg(8),0,TAU,Math.PI/2,Math.PI/2),col,pos,rot,r,o)}
  L(a,b,r,col,o){const A=V(...a),B=V(...b),d=B.clone().sub(A),l=d.length();return this.add(new T.CapsuleGeometry(r,l,this.seg(5),this.seg(12)),col,A.add(B).multiplyScalar(.5).toArray(),new T.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize()),[1,1,1],o)}
  K(r,h,pos,col,rot,o){return this.add(new T.ConeGeometry(r,h,this.seg(12)),col,pos,rot,[1,1,1],o)}
  Y(r1,r2,h,pos,col,rot,o){return this.add(new T.CylinderGeometry(r1,r2,h,this.seg(24)),col,pos,rot,[1,1,1],o)}
  O(r,t,pos,col,rot,sc,o){return this.add(new T.TorusGeometry(r,t,this.seg(8),this.seg(28)),col,pos,rot,sc,o)}
  B(s,pos,col,rot,o){return this.add(new T.BoxGeometry(...s),col,pos,rot,[1,1,1],o)}
  star(r,d,pos,col,rot,o){const s=new T.Shape();for(let i=0;i<10;i++){const a=i*Math.PI/5+Math.PI/2,q=i%2?r*.5:r;s[i?'lineTo':'moveTo'](Math.cos(a)*q,Math.sin(a)*q)}return this.add(new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelSize:r*.1,bevelThickness:d*.4,bevelSegments:2}),col,pos,rot,[1,1,1],o)}
  done(skin){const g=new T.BufferGeometry(),f=(n,a,s)=>g.setAttribute(n,new T.Float32BufferAttribute(a,s));f('position',this.p,3);f('normal',this.n,3);f('color',this.c,3);f('ol',this.o,1);
    if(skin){const si=new Uint16Array(this.b.length*4),sw=new Float32Array(this.b.length*4);this.b.forEach((b,i)=>{si[i*4]=b;sw[i*4]=1});g.setAttribute('skinIndex',new T.BufferAttribute(si,4));g.setAttribute('skinWeight',new T.BufferAttribute(sw,4))}
    g.setIndex(this.i);return g}
}
/* ---------- 뼈대 ---------- */
const BN=['root','hips','chest','head','shL','elL','shR','elR','hpL','knL','hpR','knR','acc','eye','cape','wing'],BI=Object.fromEntries(BN.map((n,i)=>[n,i]));
const BP={root:[0,0,0],hips:[0,.62,0],chest:[0,.8,0],head:[0,1.16,0],shL:[.24,1.06,0],elL:[.35,.87,0],shR:[-.24,1.06,0],elR:[-.35,.87,0],hpL:[.12,.6,0],knL:[.13,.36,0],hpR:[-.12,.6,0],knR:[-.13,.36,0],acc:[0,1.2,-.2],eye:[0,1.5,.3],cape:[0,1.1,-.19],wing:[0,1,-.2]};
const PA={hips:'root',chest:'hips',head:'chest',shL:'chest',elL:'shL',shR:'chest',elR:'shR',hpL:'hips',knL:'hpL',hpR:'hips',knR:'hpR',acc:'chest',eye:'head',cape:'chest',wing:'chest'};
/* ---------- 선수 설정 ---------- */
const SK='#ffdabb',SK2='#f7b892';
const WHO={
 tg1:{hair:'#ff2f86',brow:'#c2125c',iris:'#7a1f4d',top:'#ffffff',arm:'#27305f',fore:SK,leg:'#27305f',shin:SK,shoe:'#ffffff',sole:'#ff2f86',trim:'#ff2f86',acc:'head',accAt:[-.05,1.78,-.25]},
 tb1:{hair:'#2b2d42',brow:'#20222f',iris:'#2a4d8f',top:'#ffffff',arm:'#ffffff',fore:'#3f86d8',leg:'#2f5fa8',shin:'#2f5fa8',shoe:'#ff8a3a',sole:'#ffffff',trim:'#37a6f2',acc:'head',accAt:[0,1.85,0]},
 tg2:{hair:'#2c2140',brow:'#1f1730',iris:'#6a32c9',top:'#2a2634',arm:'#2a2634',fore:'#2a2634',leg:'#2a2634',shin:'#2a2634',shoe:'#8a3ff0',sole:'#ffe14a',trim:'#ffd21f',acc:'head',accAt:[0,1.55,0]},
 tb2:{hair:'#7a4023',brow:'#5a2c16',iris:'#6b3a1c',top:'#fff0cf',arm:'#fff0cf',fore:'#fff0cf',leg:'#8a5230',shin:'#8a5230',shoe:'#e08a35',sole:'#fff0cf',trim:'#ff8c2e',acc:'chest',accAt:[0,1.1,-.2]},
 tg3:{hair:'#ffcf52',brow:'#c98e1c',iris:'#1f8f98',top:'#fffdf6',arm:'#fffdf6',fore:'#fffdf6',leg:'#fffdf6',shin:'#fffdf6',shoe:'#25c1c4',sole:'#ffffff',trim:'#25c1c4',acc:'head',accAt:[.3,1.4,-.12]},
 tb3:{hair:'#2d2a35',brow:'#201d26',iris:'#5a2c1c',top:'#c93434',arm:'#c93434',fore:SK,leg:'#7a4a2e',shin:'#7a4a2e',shoe:'#e8574a',sole:'#fff0e0',trim:'#e0b069',acc:'chest',accAt:[0,1.1,-.2]},
 tg4:{hair:'#d9682d',brow:'#a1441a',iris:'#2f7a4a',top:'#ffd21f',arm:'#ffd21f',fore:'#ffd21f',leg:'#34508f',shin:'#34508f',shoe:'#34508f',sole:'#ffd21f',trim:'#fff3a8',acc:'head',accAt:[0,1.75,0]},
 tb4:{hair:'#2f2f7a',brow:'#22225c',iris:'#6a32c9',top:'#ffffff',arm:'#ffffff',fore:'#ffffff',leg:'#6a3ac0',shin:'#6a3ac0',shoe:'#8a5cf0',sole:'#ffffff',trim:'#ffc93a',acc:'chest',accAt:[0,1.1,-.2]}};
const HY=1.5;
function build(ch,f,q=1,wings=false){
 const k=new Kit(q),w=WHO[ch],on=(n,o)=>{k.bone=BI[n];k.ol=o??1},G='#ffc62e',SV='#cfd8ea';
 const face=(yaw,pit,out)=>{const cp=Math.cos(pit),d=[Math.sin(yaw)*cp,Math.sin(pit),Math.cos(yaw)*cp];return[[d[0]*(.42+out),HY+d[1]*(.4+out),d[2]*(.39+out)],[-pit,yaw,0,'YXZ']]};
 // 다리와 신발
 for(const s of[1,-1]){const a=s>0?'L':'R';on('hp'+a);k.L([.12*s,.6,0],[.13*s,.38,0],.115,w.leg);on('kn'+a);k.L([.13*s,.36,0],[.135*s,.17,0],ch==='tg1'?.085:.105,w.shin);
  const glow=f>=1?1.35:1,sh=f===4?'#ffffff':w.shoe,so=f===4?G:w.sole;
  k.S([.13,.105,.2],[.14*s,.115,.06],sh);k.S([.137,.05,.21],[.14*s,.045,.06],so,undefined,{glow});k.O(.1,.028,[.137*s,.2,.0],f>=1?G:w.trim,[Math.PI/2,0,0]);
  for(const z of[.13,.18])k.L([.09*s,.205-(z-.1)*.35,z],[.19*s,.205-(z-.1)*.35,z],.012,'#ffffff',{ol:0});
  if(ch==='tg4')k.L([.13*s,.3,0],[.137*s,.2,0],.128,f===4?'#ffffff':w.shoe);}
 // 몸
 on('hips');k.S([.235,.16,.195],[0,.655,0],w.leg);
 on('chest');k.S([.255,.285,.205],[0,.9,0],w.top);k.L([0,1.1,0],[0,1.18,0],.085,SK2);
 if(ch==='tg1'){k.O(.13,.05,[0,1.11,.01],'#ffffff',[Math.PI/2-.2,0,0],[1.15,1,1]);for(const s of[1,-1])k.L([.06*s,1.07,.17],[.065*s,.93,.2],.012,w.trim,{ol:0});k.star(.075,.02,[0,.86,.2],w.trim,[-.05,0,0],{ol:0})}
 if(ch==='tb1')for(const y of[.72,.83,.94,1.05])k.O(1,.1,[0,y,0],'#3f86d8',[Math.PI/2,0,0],[.262*Math.sqrt(1-((y-.9)/.29)**2),.21*Math.sqrt(1-((y-.9)/.29)**2),.22],{ol:0});
 if(ch==='tg2'){k.O(.13,.045,[0,1.12,0],'#3a3548',[Math.PI/2,0,0]);for(const s of[1,-1])k.L([0,.86,.205],[.17*s,.99,.155],.022,w.trim,{ol:0})}
 if(ch==='tb2'){k.O(.14,.05,[0,1.12,.01],w.trim,[Math.PI/2-.15,0,0],[1.1,1,1]);for(const s of[1,-1])k.S([.075,.045,.03],[.07*s,1.03,.2],w.trim,[0,0,-.6*s])}
 if(ch==='tg3'){for(let i=0;i<34;i++){const a=i*2.399,y=.66+(i/33)*.42,r=.95-Math.abs(y-.86)*.7;k.S(.105,[Math.cos(a)*.24*r,y,Math.sin(a)*.2*r],'#fffdf6',undefined,{ol:.7})}k.O(.16,.062,[0,1.13,.01],w.trim,[Math.PI/2-.15,0,0]);k.L([.1,1.08,.19],[.17,.88,.25],.05,w.trim)}
 if(ch==='tb3'){for(const s of[1,-1])k.L([.03*s,.82,.21],[.13*s,1.07,.15],.028,'#ffe3b0',{ol:0});k.O(.24,.03,[0,.74,0],w.trim,[Math.PI/2,0,0],[1,.83,1]);k.S(.045,[.07,.73,.2],w.trim)}
 if(ch==='tg4'){k.add(new T.CylinderGeometry(.2,.315,.32,k.seg(26)),w.top,[0,.73,0],[0,0,0],[1,1,.86]);k.O(.31,.02,[0,.575,0],'#f0b400',[Math.PI/2,0,0],[1,.86,1]);for(const y of[.72,.86,1])k.S(.024,[0,y,y>.8?.21:.24],'#8a5a00',undefined,{ol:0});k.O(.14,.05,[0,1.12,0],'#ffe45c',[Math.PI/2,0,0])}
 if(ch==='tb4'){for(const s of[1,-1])k.S([.15,.26,.19],[.13*s,.9,.028],'#6a3ac0');k.S(.03,[0,1.03,.2],G,undefined,{ol:0})}
 // 팔과 손
 for(const s of[1,-1]){const a=s>0?'L':'R';on('sh'+a);const puff=ch==='tg3'?.115:.088;k.S(puff+.012,[.25*s,1.05,0],w.arm);k.L([.25*s,1.05,0],[.35*s,.88,0],puff,w.arm);on('el'+a);k.L([.35*s,.87,0],[.4*s,.72,0],ch==='tg3'?.105:.08,w.fore);
  k.O(.075,.022,[.402*s,.71,0],f>=2?G:ch==='tb1'?'#ffffff':w.trim,[Math.PI/2,0,.3*s]);k.S([.09,.095,.09],[.42*s,.635,.005],SK);k.S([.032,.05,.035],[.375*s,.64,.075],SK,[.4,0,.3*s],{ol:.5})
  if(ch==='tb1'){k.bone=BI['sh'+a];k.O(.09,.02,[.3*s,.965,0],'#3f86d8',[Math.PI/2,.5*s,0],[1,1,1],{ol:0})}}
 // 머리
 on('head');k.S([.42,.4,.39],[0,HY,0],SK);for(const s of[1,-1]){if(ch!=='tg2')k.S([.06,.085,.05],[.415*s,HY-.04,0],SK2);const[p,r]=face(.62*s,-.24,-.012);k.S([.062,.04,.018],p,'#ff9c9c',r,{ol:0})}
 {const[p,r]=face(0,-.16,.008);k.S([.028,.022,.025],p,SK2,r,{ol:0});const[m,mr]=face(0,-.37,-.006);k.bowl([.1,.105,.028],m,'#7a1530',mr,{ol:.35});const[t,tr]=face(0,-.385,.006);k.bowl([.082,.03,.024],t,'#ffffff',tr,{ol:0});const[u,ur]=face(0,-.53,.004);k.S([.045,.024,.016],u,'#ff6f86',ur,{ol:0})}
 for(const s of[1,-1]){const[p,r]=face(.4*s,.34,.022);k.add(new T.CapsuleGeometry(.021,.1,4,8),w.brow,p,new T.Quaternion().setFromEuler(new T.Euler(r[0],r[1],0,'YXZ')).multiply(new T.Quaternion().setFromEuler(new T.Euler(0,0,Math.PI/2+.2*s))),[1,1,1],{ol:0})}
 on('eye');for(const s of[1,-1]){const[p,r]=face(.37*s,.03,-.008);k.S([.088,.118,.03],p,'#ffffff',r,{ol:.5});const[a,ar]=face(.35*s,.015,.013);k.S([.06,.092,.018],a,w.iris,ar,{ol:0});const[b,br]=face(.345*s,.02,.02);k.S([.04,.066,.016],b,'#1b1026',br,{ol:0});const[c,cr]=face(.31*s,.09,.034);k.S([.021,.028,.01],c,'#ffffff',cr,{ol:0,glow:1.3});const[e,er]=face(.4*s,-.07,.032);k.S([.012,.014,.008],e,'#ffffff',er,{ol:0})}
 // 머리카락과 상징
 on('head');const H=w.hair,cap=(t=1.62,tilt=-.42)=>k.dome([.455,.445,.435],[0,HY+.01,-.012],H,[tilt,0,0],t);
 const bang=(l,o={})=>l.forEach(([y,p,rx,ry,z=0])=>{const[a,r]=face(y,p,.02);k.add(new T.SphereGeometry(1,k.seg(14),k.seg(10)),H,a,new T.Quaternion().setFromEuler(new T.Euler(r[0],r[1],0,'YXZ')).multiply(new T.Quaternion().setFromEuler(new T.Euler(0,0,z))),[rx,ry,.05],o)});
 if(ch==='tg1'){cap(1.6,-.5);bang([[-.35,.62,.17,.11,.5],[.12,.66,.2,.1,-.35],[.62,.5,.09,.17,.35],[-.72,.42,.08,.2,-.2],[.9,.1,.055,.2,.05],[-.9,.1,.055,.2,-.05]]);
  on('acc');const c=[[-.05,1.86,-.3,.17],[-.08,2.02,-.46,.23],[-.1,2.03,-.68,.26],[-.12,1.88,-.87,.255],[-.13,1.65,-.98,.225],[-.12,1.42,-1.0,.175],[-.08,1.23,-.95,.12],[-.02,1.1,-.86,.07]];c.forEach(([x,y,z,r])=>k.S(r,[x,y,z],H));k.O(.13,.045,[-.05,1.83,-.27],G,[.9,0,0]);k.star(.13,.05,[-.2,2.1,-.28],'#fff06a',[-.1,-.3,.2],{glow:1.15})}
 if(ch==='tb1'){cap(1.55,-.45);for(let i=0;i<9;i++){const a=-1.1+i*.275;bang([[a,.5+(i%2)*.09,.075,.15,-a*.4]])}
  on('acc');k.S([.34,.23,.38],[0,2.03,0],'#42b4f7');k.bowl([.325,.2,.365],[0,2.015,.02],'#ffffff',[.12,0,0]);for(const s of[1,-1]){k.S([.16,.035,.1],[.36*s,1.96,.02],'#2f97de',[0,0,-.45*s]);k.S([.15,.035,.09],[.12*s,2.28,-.52],'#42b4f7',[.5,.5*s,.35*s]);k.O(.05,.015,[.16*s,2.09,.335],INK,[-.1,.42*s,0],[1,.8,1],{ol:0});k.S([.04,.022,.015],[.225*s,2.015,.31],'#ff9cb0',[0,.6*s,0],{ol:0})}
  k.L([0,2.1,-.3],[0,2.24,-.47],.085,'#42b4f7');k.bowl([.075,.06,.025],[0,2.04,.372],'#c22a4a',[0,0,0],{ol:0});k.L([0,2.24,0],[0,2.38,0],.028,'#bdf2ff');for(const s of[1,-1]){k.L([0,2.36,0],[.09*s,2.45,0],.026,'#bdf2ff');k.S(.045,[.15*s,2.41,0],'#7fdcff');k.S(.028,[.2*s,2.32,0],'#bdf2ff')}k.S(.045,[0,2.5,0],'#7fdcff')}
 if(ch==='tg2'){cap(1.72,-.35);bang([[-.45,.56,.13,.15,.1],[-.15,.58,.13,.15,.05],[.17,.58,.13,.15,-.05],[.47,.56,.13,.15,-.1]]);for(const s of[1,-1]){k.S([.1,.29,.2],[.4*s,1.36,-.04],H);k.S([.075,.12,.13],[.4*s,1.16,.02],'#9a4cff')}k.S([.36,.26,.12],[0,1.34,-.33],H)
  on('acc');k.O(.475,.05,[0,1.56,-.02],'#9a4cff',[0,0,0],[1,1.02,1.4]);for(const s of[1,-1]){k.Y(.2,.2,.13,[.5*s,1.5,-.02],'#7a2fe0',[0,0,Math.PI/2]);k.O(.18,.045,[.55*s,1.5,-.02],'#b57bff',[0,Math.PI/2,0]);k.Y(.14,.14,.03,[.565*s,1.5,-.02],'#4a1a96',[0,0,Math.PI/2],{ol:0});const z=[[-.1,0],[-.05,0],[-.02,.075],[.02,-.075],[.05,0],[.1,0]];for(let i=0;i<5;i++)k.L([.585*s,1.5+z[i][1],-.02+z[i][0]],[.585*s,1.5+z[i+1][1],-.02+z[i+1][0]],.011,'#ffe14a',{ol:0,glow:1.2})}}
 if(ch==='tb2'){cap(1.5,-.5);for(let i=0;i<30;i++){const a=i*2.399,t=.12+Math.sqrt(i/30)*1.28,y=Math.cos(t),r=Math.sin(t);k.S(.118,[Math.cos(a)*r*.42,HY+.05+y*.4,Math.sin(a)*r*.4-.06+(Math.sin(a)>0?.04:0)],H,undefined,{ol:.8})}
  on('acc');k.S([.47,.52,.36],[0,1.2,-.52],'#e8923a');for(const s of[1,-1]){k.L([.0,1.68,-.6],[.0,1.2,-.89],.032,'#ffd796',{ol:0});k.L([.28*s,1.45,-.76],[-.0*s,1.28,-.885],.03,'#ffd796',{ol:0});k.L([.2*s,1.12,.17],[.22*s,.75,-.14],.035,'#6e3b1e');k.L([.2*s,1.13,.16],[.17*s,1.22,-.25],.035,'#6e3b1e')}for(const x of[-.16,.02,.2]){k.S(.035,[x,1.8,-.52],'#ffffff',undefined,{ol:0});k.S(.05,[x+.04,1.9,-.52],'#ffffff',undefined,{ol:0});k.S(.032,[x,2,-.52],'#ffffff',undefined,{ol:0})}}
 if(ch==='tg3'){cap(1.68,-.4);bang([[-.4,.58,.19,.12,.55],[.05,.62,.2,.11,-.3],[.5,.5,.12,.17,.3],[-.8,.3,.075,.2,-.1],[.85,.25,.07,.2,.1]]);on('acc');[[.4,1.36,-.08,.105],[.47,1.24,-.04,.1],[.5,1.11,.02,.092],[.5,.99,.07,.08]].forEach(([x,y,z,r])=>k.S(r,[x,y,z],H));k.O(.055,.026,[.5,.92,.09],w.trim,[Math.PI/2,0,0]);k.S([.06,.08,.055],[.5,.85,.1],H)}
 if(ch==='tb3'){cap(1.55,-.45);for(let i=0;i<20;i++){const a=i*2.399,t=.1+Math.sqrt(i/20)*1.3,d=V(Math.cos(a)*Math.sin(t),Math.cos(t),Math.sin(a)*Math.sin(t)-.15).normalize();k.add(new T.ConeGeometry(.115,.27,k.seg(9)),H,[d.x*.47,HY+.02+d.y*.47,d.z*.45],new T.Quaternion().setFromUnitVectors(V(0,1,0),d))}bang([[-.45,.55,.09,.14,.3],[0,.58,.1,.15,0],[.45,.55,.09,.14,-.3]]);
  on('acc');k.add(new T.IcosahedronGeometry(1,2),'#97928e',[0,1.24,-.58],[.3,.4,0],[.5,.52,.42]);for(const[x,y,z,r]of[[.2,1.5,-.86,.06],[-.2,1.2,-.98,.08],[.1,1.05,-.96,.05]])k.S([r,r,.03],[x,y,z],'#7d7874',undefined,{ol:0});k.O(.47,.035,[0,1.24,-.58],'#d9a963',[0,1.2,.5],[1.05,1.1,1]);for(const s of[1,-1]){k.L([.18*s,1.13,.16],[.21*s,.76,.14],.03,'#d9a963');k.L([.18*s,1.13,.16],[.2*s,1.28,-.24],.03,'#d9a963')}}
 if(ch==='tg4'){for(let i=0;i<20;i++){const a=.55+(i/19)*(TAU-1.1),y=HY-.02-(i%2)*.17;k.S(.115,[Math.sin(a)*.41,y,Math.cos(a)*.37-.02],H,undefined,{ol:.8})}bang([[-.4,.46,.15,.1,.4],[0,.5,.15,.09,0],[.4,.46,.15,.1,-.4]]);on('acc');k.dome([.42,.4,.41],[0,1.72,-.03],'#ffd21f',[-.12,0,0]);k.add(new T.CylinderGeometry(.44,.66,.09,k.seg(34)),'#ffd21f',[0,1.71,-.03],[-.12,0,0]);k.O(.655,.028,[0,1.665,-.025],'#f0b400',[Math.PI/2-.12,0,0]);k.O(.425,.028,[0,1.765,-.035],'#f0b400',[Math.PI/2-.12,0,0])}
 if(ch==='tb4'){cap(1.58,-.45);bang([[-.6,.5,.08,.17,.35],[-.28,.56,.1,.16,.2],[.05,.6,.1,.15,-.1],[.35,.56,.1,.16,-.3],[.65,.48,.08,.16,-.4]]);for(let i=0;i<8;i++){const a=i*.785;k.S(.13,[Math.cos(a)*.24,HY+.37,Math.sin(a)*.22-.06],H)}
  for(const s of[1,-1]){const[p,r]=face(.37*s,.02,.05);k.O(.125,.017,p,G,r,[1,1.05,1],{ol:0})}{const[p,r]=face(0,.03,.052);k.L([-.045,p[1],p[2]],[.045,p[1],p[2]],.013,G,{ol:0})}
  on('acc');const D=V(.55,.72,.05).normalize(),Q=new T.Quaternion().setFromUnitVectors(V(0,1,0),D),at=t=>[-.28+D.x*t,1.12+D.y*t,-.42+D.z*t];k.S([.25,.3,.15],[0,.95,-.31],'#4a2a8c');for(const[r,h,t,c]of[[.13,.4,0,'#5a2fb0'],[.165,.45,.4,'#6a3ac0'],[.205,.4,.8,'#5a2fb0']])k.add(new T.CylinderGeometry(r,r,h,k.seg(22)),c,at(t),Q);for(const[r,t]of[[.14,-.2],[.17,.2],[.205,.6],[.215,1]]){k.add(new T.CylinderGeometry(r+.02,r+.02,.06,k.seg(22)),G,at(t),Q)}k.add(new T.CylinderGeometry(.17,.17,.02,k.seg(22)),'#8fd8ff',at(1.035),Q,[1,1,1],{ol:0,glow:1.2})}
 // 하나님의 전신 갑주
 if(f>=1){on('hips');k.O(1,.13,[0,.71,0],G,[Math.PI/2,0,0],[.27,.225,.28]);k.B([.13,.1,.05],[0,.71,ch==='tg3'||ch==='tg4'?.28:.235],'#fff3b8',[0,0,0]);k.B([.065,.045,.03],[0,.71,ch==='tg3'||ch==='tg4'?.3:.255],G,[0,0,0],{ol:0})}
 if(f>=2){const M=f===4?'#ffffff':SV,wd=ch==='tg3'?1.17:1.06;on('chest');k.S([.258*wd,.205,.215*wd],[0,.955,.012],M);k.O(1,.1,[0,.845,.012],f===4?G:'#aab6cf',[Math.PI/2,0,0],[.242*wd,.2*wd,.18]);k.star(.062,.02,[0,.965,.222*wd],G,[-.05,0,0],{ol:0});for(const s of[1,-1]){on('sh'+(s>0?'L':'R'));k.dome([.135,.12,.135],[.27*s,1.06,0],M,[0,0,-.45*s]);k.O(.128,.02,[.275*s,1.05,0],G,[Math.PI/2,.45*s,0])}}
 const hat=ch==='tg4',whale=ch==='tb1',hy=hat?1.8:HY+.21,hr=hat?.43:.43;
 if(f===3){on(hat?'acc':'head');k.add(new T.CylinderGeometry(hr-.01,hr+.025,.11,k.seg(30),1,true),SV,[0,hy,-.01],[-.12,0,0]);for(const y of[-.055,.055])k.O(hr+.012-y*.2,.02,[0,hy+y,-.01],G,[Math.PI/2-.12,0,0]);k.star(.1,.03,[0,hy+.05,hr+.02],G,[-.1,0,0]);if(!hat)for(const s of[1,-1])k.S([.03,.15,.1],[.445*s,HY-.02,.04],SV)}
 if(f>=3){on('elL');k.add(new T.SphereGeometry(1,k.seg(26),k.seg(10),0,TAU,0,Math.PI/2),f===4?'#fff6d8':'#4d8dff',[.47,.75,.05],[0,0,-Math.PI/2+.25],[.27,.08,.27]);k.O(.265,.032,[.475,.752,.05],G,[0,Math.PI/2,.25]);k.B([.03,.3,.07],[.555,.772,.05],G,[0,0,.25],{ol:0});k.B([.03,.07,.22],[.565,.8,.05],G,[0,0,.25],{ol:0})}
 if(f===4){on(hat?'acc':'head');for(let i=0;i<22;i++){const a=.22+(i/21)*(TAU-.44);k.S([.045,.09,.028],[Math.sin(a)*(hr+.02),hy+(i%2?.045:-.03),Math.cos(a)*(hr+.01)-.01],G,[0,a,(i%2?.5:-.5)+Math.PI/2*.6*(i<11?1:-1)],{ol:.6})}
  on('elR');k.L([-.42,.635,-.1],[-.42,.635,.13],.03,'#8a4a1c');k.B([.26,.05,.06],[-.42,.635,.15],G);k.S(.045,[-.42,.635,-.14],G);k.B([.1,.03,.62],[-.42,.635,.48],'#fffbd6',[0,0,0],{glow:1.25,ol:.8});k.add(new T.ConeGeometry(.07,.16,4),'#fffbd6',[-.42,.635,.865],[Math.PI/2,Math.PI/4,0],[1,1,.35],{glow:1.25,ol:.8});
  on('cape');const g=new T.PlaneGeometry(.62,.85,k.seg(10),k.seg(10)),P=g.attributes.position;for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),u=(.425-y)/.85;P.setXYZ(i,x*(.62+u*.62),y*.98+.67,-.215-u*.2+Math.cos(x*13)*.028*u)}g.computeVertexNormals();const n=P.count;k.add(g.clone(),ch==='tg2'?'#7a2fe0':ch==='tb1'?'#2f97de':ch==='tb2'?'#ff8c2e':ch==='tb4'?'#4a2a9c':ch==='tg4'?'#34508f':w.sole==='#ffffff'?w.shoe:w.sole,undefined,undefined,undefined,{ol:0});const h=g;h.index.array.reverse();h.attributes.normal.array.forEach((v,i,a)=>a[i]=-v);k.add(h,ch==='tb3'?'#c93434':G,[0,0,.004],undefined,undefined,{ol:0})}
 if(wings){for(const s of[1,-1]){on('wing');for(let r=0;r<3;r++)for(let i=0;i<7-r;i++){const a=1.25-i*.27-r*.05,l=.62-i*.045-r*.13;k.S([.075,l/1.6,.03],[s*(.22+Math.cos(a)*l*.95),1.12+Math.sin(a)*l*.95,-.36+r*.035],r===0?'#ffffff':r===1?'#fff3c4':'#ffd76a',[0,0,s*(a-Math.PI/2)],{ol:.5,glow:1.05})}}}
 return k.done(true)}
/* ---------- 재질 ---------- */
const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.62,metalness:0});
const line=new T.MeshBasicMaterial({color:'#2a1650',side:T.BackSide});line.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float ol;').replace('#include <begin_vertex>','vec3 transformed=position+normal*.0155*ol;')};
const plain=new T.MeshStandardMaterial({vertexColors:true,roughness:.85});
const blobT=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,2,32,32,31);g.addColorStop(0,'#1a0f5ea8');g.addColorStop(.6,'#1a0f5e66');g.addColorStop(1,'#1a0f5e00');x.fillStyle=g;x.fillRect(0,0,64,64);return new T.CanvasTexture(c)})();
const blobM=new T.MeshBasicMaterial({map:blobT,transparent:true,depthWrite:false}),blobG=new T.PlaneGeometry(1.5,1.3).rotateX(-Math.PI/2);
const geos=new Map(),geo=(c,f,q,w)=>{const k=c+f+q+(w?'w':'');if(!geos.has(k))geos.set(k,build(c,f,q,w));return geos.get(k)};
/* ---------- 움직이는 선수 ---------- */
const lerp=(a,b,k)=>a+(b-a)*k;
export class Runner{
 constructor(ch,f,q=1,wings=false){this.ch=ch;this.f=f;this.w=wings;this.g=new T.Group();this.b={};const bs=BN.map(n=>{const b=new T.Bone();b.name=n;this.b[n]=b;return b});
  const W=WHO[ch],pos={...BP,acc:W.accAt},pa={...PA,acc:W.acc};for(const n of BN){const p=pa[n];this.b[n].position.set(...pos[n]);if(p){this.b[n].position.sub(V(...pos[p]));this.b[p].add(this.b[n])}}
  this.base=Object.fromEntries(BN.map(n=>[n,this.b[n].position.clone()]));this.b.root.updateMatrixWorld(true);const sk=new T.Skeleton(bs),G=geo(ch,f,q,wings);
  for(const m of[mat,line]){const s=new T.SkinnedMesh(G,m);s.boundingSphere=new T.Sphere(V(0,1.2,0),1.9);if(m===mat)s.add(this.b.root);this.g.add(s);s.updateMatrixWorld(true);s.bind(sk,new T.Matrix4())}
  this.blob=new T.Mesh(blobG,blobM);this.blob.position.y=.015;this.blob.renderOrder=1;this.g.add(this.blob);this.sk=sk;
  this.t=Math.random()*20;this.ph=0;this.act='';this.at=0;this.look=[0,0];this.lk=[0,0];this.ln=0;this.bl=2;this.cur={};this.y=0;this.stand=Math.floor(Math.random()*3);this.sn=5}
 do(a){this.act=a;this.at=0}
 dispose(){this.sk.dispose();this.g.removeFromParent()}
 update(dt,v=0){ // v: 달리는 빠르기 0~1
  this.t+=dt;const t=this.t,p={},s=(n,x=0,y=0,z=0)=>p[n]=[x,y,z];let hop=0,spin=0;this.ph+=dt*(7+v*6);
  if((this.ln-=dt)<0){this.ln=1.4+Math.random()*2.6;this.look=Math.random()<.45?[0,0]:[(Math.random()-.5)*1.1,(Math.random()-.5)*.35]}
  if((this.sn-=dt)<0){this.sn=4+Math.random()*4;this.stand=(this.stand+1+Math.floor(Math.random()*2))%3}
  for(const i of[0,1])this.lk[i]=lerp(this.lk[i],v>.05?0:this.look[i],1-Math.exp(-dt*5));
  if(v>.05){const a=Math.sin(this.ph),c=Math.cos(this.ph),k=.45+v*.55;s('hips',.13*v,a*.12,0);s('chest',.08*v,-a*.24,0);s('head',-.16*v,a*.1,0);s('hpL',-a*.95*k-.1);s('hpR',a*.95*k-.1);s('knL',Math.max(0,c)*1.35*k+.12);s('knR',Math.max(0,-c)*1.35*k+.12);s('shL',a*1.05*k,0,.16);s('shR',-a*1.05*k,0,-.16);s('elL',-1.35*k-.1);s('elR',-1.35*k-.1);hop=Math.abs(c)*.085*k;s('acc',-.1+Math.sin(this.ph*2)*.09,0,a*.06);s('cape',.75*v+Math.sin(this.ph*2)*.09);s('wing',0,0,0)}
  else{const b=Math.sin(t*2.1),w=Math.sin(t*1.05),m=this.stand;s('hips',0,w*.05,w*.035);s('chest',b*.018,-w*.04,-w*.045);s('head',this.lk[1],this.lk[0],w*.05+this.lk[0]*.12);s('hpL',0,.12,.06-w*.035);s('hpR',0,-.12,-.06-w*.035);s('knL',.03);s('knR',.03);
   if(m===0){s('shL',b*.05,0,.14+b*.03);s('shR',-b*.05,0,-.14-b*.03);s('elL',-.28);s('elR',-.28)}else if(m===1){s('shL',.42,0,.75);s('shR',.42,0,-.75);s('elL',-.55,0,-1.75);s('elR',-.55,0,1.75)}else{s('shL',-.55+b*.05,0,.2);s('shR',-.55-b*.05,0,-.2);s('elL',-1.55+b*.08);s('elR',-1.55-b*.08);hop=Math.abs(Math.sin(t*4))*.03}
   if(this.f===4){s('shR',-.35,0,-.42);s('elR',-1.25+b*.05,0,-.1)}
   s('acc',b*.03,0,w*.05);s('cape',.1+b*.04)}
  if(this.act){this.at+=dt;const u=this.at,A=this.act,D={wave:2.2,cheer:1.9,jump:.85,spin:1,clap:1.8}[A]||1;
   if(A==='wave'){s('shR',-.15,0,-2.55);s('elR',0,0,.25+Math.sin(u*11)*.42);s('head',0,0,-.13)}
   if(A==='cheer'){s('shL',0,0,2.6+Math.sin(u*12)*.15);s('shR',0,0,-2.6+Math.sin(u*12)*.15);s('elL',-.15);s('elR',-.15);hop+=Math.abs(Math.sin(u*6.6))*.24;s('head',-.2)}
   if(A==='clap'){const c=Math.abs(Math.sin(u*9));s('shL',-1.15,0,-.1+c*.35);s('shR',-1.15,0,.1-c*.35);s('elL',-.5,0,-.75);s('elR',-.5,0,.75)}
   if(A==='jump'){const q=u/D;hop+=Math.sin(Math.min(1,q)*Math.PI)*.75;s('shL',0,0,2.2);s('shR',0,0,-2.2);s('hpL',-.9);s('hpR',-.35);s('knL',1.4);s('knR',1.1)}
   if(A==='spin'){const q=Math.min(1,u/D);spin=(q*q*(3-2*q))*TAU;hop+=Math.sin(q*Math.PI)*.35;s('shL',0,0,1.35);s('shR',0,0,-1.35)}
   if(u>=D)this.act=''}
  if((this.bl-=dt)<-.13)this.bl=1.6+Math.random()*3;
  const k=1-Math.exp(-dt*(v>.05?22:9));for(const n of BN){const q=p[n]||[0,0,0],c=this.cur[n]||(this.cur[n]=[...q]);for(let i=0;i<3;i++)c[i]=lerp(c[i],q[i],k);this.b[n].rotation.set(c[0],c[1],c[2])}
  this.y=lerp(this.y,hop,1-Math.exp(-dt*26));this.b.root.position.y=this.y;this.b.root.rotation.y=spin;this.b.head.scale.setScalar(1.13);this.b.eye.scale.y=this.bl<0?.12:1;const br=1+Math.sin(t*2.1)*.008;this.b.chest.scale.set(br,1,br);if(this.w){const z=Math.sin(t*2.6)*.05;this.b.wing.scale.set(1+z,1-z*.3,1)}
  const h=1-Math.min(.5,this.y*.6);this.blob.scale.set(h,1,h)}
}
/* ---------- 화면 하나를 내 선수와 광장이 번갈아 쓴다 ---------- */
let soft=1,slow=0,R=null,mode='',box=null,raf=0,last=0;const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
function gl(){if(R)return R;R=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'default'});R.domElement.className='gl';R.domElement.setAttribute('aria-hidden','true');return R}
const lights=(s,p=1)=>{s.add(new T.HemisphereLight('#ffffff','#ffd2c4',2.3*p));const k=new T.DirectionalLight('#fff4dc',2.5*p);k.position.set(3,6,5);s.add(k);const r=new T.DirectionalLight('#8fd8ff',1.3*p);r.position.set(-4,3,-5);s.add(r)};
function mount(el,m){gl();if(box!==el){el.prepend(R.domElement);box=el}mode=m;size();if(!raf){last=performance.now();raf=requestAnimationFrame(loop)}}
function size(){if(!box)return;const w=box.clientWidth,h=box.clientHeight;if(!w||!h)return;const p=Math.min(devicePixelRatio||1,mode==='plaza'?1.6:2)*soft;if(R.userData?.k!==w+'x'+h+'x'+p){R.userData={k:w+'x'+h+'x'+p};R.setPixelRatio(p);R.setSize(w,h,false)}const c=mode==='plaza'?pz.cam:hr.cam;if(mode==='hero')frame(w/h);c.aspect=w/h;c.updateProjectionMatrix()}
function loop(n){raf=0;if(!mode)return;raf=requestAnimationFrame(loop);if(document.hidden||!box.clientWidth){last=n;return}const dt=Math.min(.05,(n-last)/1000);slow=slow*.95+(n-last>34&&n-last<300?.05:0);if(slow>.6&&soft>.55){soft-=.15;slow=0}last=n;size();mode==='hero'?hero(dt):plaza(dt)}
export const stop=()=>{mode='';if(raf)cancelAnimationFrame(raf);raf=0};
/* ---------- 내 선수 ---------- */
const hr={sc:new T.Scene(),cam:new T.PerspectiveCamera(28,1,.1,50),r:null,key:'',yaw:0,vy:0,drag:null,next:2.5,fx:null,run:0};lights(hr.sc);
function frame(a){const d=a<.8?6.3/Math.max(a,.45)*.8:6.3;hr.cam.position.set(0,1.75,d+.5);hr.cam.lookAt(0,1.13,0)}
function fx(star){const g=new T.Group(),k=new Kit(1);k.ol=0;k.Y(1.12,1.22,.12,[0,-.07,0],'#7a63ff');k.O(1.14,.035,[0,-.01,0],star>=10?'#ffd21f':'#ffffff',[Math.PI/2,0,0],undefined,{glow:1.2});if(star>=10)k.O(.92,.03,[0,.0,0],'#ffe98a',[Math.PI/2,0,0],undefined,{glow:1.3});g.add(new T.Mesh(k.done(),plain));
 if(star>=3){for(const[c,r,x]of[['#ff3da5',1.34,.25],['#31e4ff',1.44,-.3]]){const m=new T.Mesh(new T.TorusGeometry(r,.026,8,70),new T.MeshBasicMaterial({color:c,transparent:true,opacity:.85}));m.position.set(x*.4,1.3,-1);m.rotation.y=x*.5;m.userData.s=x>0?.7:-.55;g.add(m)}}
 if(star>=1){const n=star>=6?34:16,p=new Float32Array(n*3);for(let i=0;i<n;i++){const a=i*2.399,r=1.15+(i%5)*.12;p[i*3]=Math.cos(a)*r;p[i*3+1]=.1+(i/n)*2.5;p[i*3+2]=Math.sin(a)*r}const b=new T.BufferGeometry();b.setAttribute('position',new T.BufferAttribute(p,3));const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');x.fillStyle='#fff6b8';x.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4,r=i%2?8:31;x.lineTo(32+Math.cos(a)*r,32+Math.sin(a)*r)}x.fill();const m=new T.Points(b,new T.PointsMaterial({map:new T.CanvasTexture(c),size:.17,transparent:true,depthWrite:false}));m.userData.s=.35;m.userData.p=1;g.add(m)}
 return g}
export function setHero(el,ch,f,star){const key=[ch,f,star>=15,star>=10,star>=6,star>=3,star>=1].join();if(key!==hr.key){hr.key=key;const was=hr.r?.ch;hr.r?.dispose();hr.fx?.removeFromParent();hr.r=new Runner(ch,f,1.25,star>=15);hr.fx=fx(star);hr.sc.add(hr.r.g,hr.fx);if(was!==ch){hr.yaw=0;hr.vy=0}hr.r.do(was?'cheer':'wave');hr.next=4}mount(el,'hero')}
export const poke=()=>{const l=['jump','wave','cheer','spin','clap'];hr.i=((hr.i??-1)+1)%5;hr.r?.do(l[hr.i]);hr.next=5};
export const heroRun=()=>{hr.run=3.2};
function hero(dt){const h=hr,r=h.r;if(!r)return;if(!h.drag){h.yaw+=h.vy*dt;h.vy*=Math.exp(-dt*3);if(Math.abs(h.vy)<.25){const a=Math.atan2(Math.sin(h.yaw),Math.cos(h.yaw));h.yaw=a*Math.exp(-dt*1.4)}}
 h.run=Math.max(0,h.run-dt);if(!calm()&&(h.next-=dt)<0&&!r.act){h.next=3.5+Math.random()*4;const a=['wave','clap','jump','spin','run','cheer','run'][Math.floor(Math.random()*7)];a==='run'?heroRun():r.do(a)}
 h.v=lerp(h.v||0,h.run>0?.75:0,1-Math.exp(-dt*8));r.g.rotation.y=h.yaw+(h.v>.1?Math.sin(r.t*1.1)*.75*h.v:Math.sin(r.t*.5)*.16);r.update(dt,h.v);for(const m of h.fx.children)if(m.userData.s){m.userData.p?m.rotation.y+=dt*m.userData.s:m.rotation.z+=dt*m.userData.s}R.render(h.sc,h.cam)}
/* 정면 사진: 변신 단계 그림에 쓴다 */
const shots=new Map();let SR=null;
export function shot(ch,f,w=180,h=230){const k=ch+f+w;if(shots.has(k))return shots.get(k);if(!SR)SR=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});SR.setPixelRatio(1);SR.setSize(w,h,false);const s=new T.Scene();lights(s);const r=new Runner(ch,f,1),c=new T.PerspectiveCamera(26,w/h,.1,30);r.stand=f>2?0:f%3;for(let i=0;i<30;i++){r.look=[0,0];r.ln=9;r.sn=9;r.bl=2;r.update(.05)}r.g.rotation.y=.28;r.blob.visible=false;s.add(r.g);c.position.set(0,1.6,6.1);c.lookAt(0,1.27,0);SR.render(s,c);const u=SR.domElement.toDataURL('image/webp',.9);r.dispose();shots.set(k,u);return u}
/* ---------- 광장 ---------- */
const pz={sc:null,cam:new T.PerspectiveCamera(46,1,.1,160),yaw:0,pit:.42,dist:8.5,eye:V(0,1,0),list:[],me:null,follow:false,input:()=>[0,0],ob:[],an:[],lab:null};
export const W=x=>(x-50)*.38,U=v=>v/.38+50,RAD=18.6;
function world(){const s=pz.sc=new T.Scene();s.background=new T.Color('#8fd9ff');s.fog=new T.Fog('#bfe9ff',34,90);lights(s,.95);const k=new Kit(1),ob=pz.ob;k.ol=0;const rnd=(()=>{let a=7;return()=>(a=a*16807%2147483647)/2147483647})();
 // 바닥
 const c=document.createElement('canvas');c.width=c.height=1024;const x=c.getContext('2d'),mid=512,u=512/20;x.fillStyle='#ffe3b0';x.fillRect(0,0,1024,1024);for(let r=20;r>0;r--){const n=Math.max(6,Math.round(r*4.2));for(let i=0;i<n;i++){x.fillStyle=r===20||r===13?'#ff9f5a':r===19||r===12||r===6?'#fff6dc':['#ffe0a6','#ffd793','#ffe8bd'][(i*7+r*3)%3];x.beginPath();x.arc(mid,mid,r*u-1.5,i/n*TAU+.012/r*3,(i+1)/n*TAU-.012/r*3);x.arc(mid,mid,(r-1)*u+1.5,(i+1)/n*TAU-.012/r*3,i/n*TAU+.012/r*3,true);x.fill()}}
 const sh=(X,Z,r)=>{const g=x.createRadialGradient(mid+X*u,mid+Z*u,0,mid+X*u,mid+Z*u,r*u);g.addColorStop(0,'#5a3a8080');g.addColorStop(1,'#5a3a8000');x.fillStyle=g;x.fillRect(mid+(X-r)*u,mid+(Z-r)*u,2*r*u,2*r*u)};
 k.add(new T.CircleGeometry(95,48).rotateX(-Math.PI/2),'#6fd05a',[0,-.06,0]);k.add(new T.RingGeometry(20,20.7,72).rotateX(-Math.PI/2),'#ffffff',[0,.01,0]);
 // 분수
 sh(0,0,4.4);ob.push([0,0,3.1]);k.Y(2.7,2.9,.55,[0,.27,0],'#fff3e0');k.O(2.7,.17,[0,.56,0],'#ffb84d',[Math.PI/2,0,0]);k.Y(.42,.6,1.5,[0,.9,0],'#fff3e0');k.Y(1.25,.5,.3,[0,1.65,0],'#fff3e0');k.O(1.24,.1,[0,1.8,0],'#ffb84d',[Math.PI/2,0,0]);k.Y(.16,.26,.8,[0,2.1,0],'#fff3e0');k.star(.52,.16,[0,2.95,-.08],'#ffd21f',undefined,{glow:1.1});
 // 나무, 등불, 의자, 꽃
 const tree=(X,Z,z,c1,o)=>{k.L([X,0,Z],[X,1.3*z,Z],.2*z,'#a5673a');k.S([1.15*z,.95*z,1.15*z],[X,1.9*z,Z],c1);k.S([.85*z,.75*z,.85*z],[X+.2*z,2.75*z,Z],c1);k.S([.5*z,.45*z,.5*z],[X-.05*z,3.4*z,Z],c1);if(o){ob.push([X,Z,.85*z]);sh(X,Z,1.6*z)}};
 const GR=['#35b84f','#4cc95b','#2aa86a','#ff9fc4','#ffb0cf'];for(let i=0;i<8;i++){const a=i*TAU/8+.39;tree(Math.cos(a)*15.8,Math.sin(a)*15.8,1,GR[i%5],1)}for(let i=0;i<46;i++){const a=i*TAU/46+rnd()*.1,r=24+rnd()*13;tree(Math.cos(a)*r,Math.sin(a)*r,1.2+rnd()*.9,GR[Math.floor(rnd()*5)])}
 for(let i=0;i<8;i++){const a=i*TAU/8,X=Math.cos(a)*12.4,Z=Math.sin(a)*12.4;if(i%2){k.Y(.09,.14,3,[X,1.5,Z],'#3d28b8');k.S(.32,[X,3.15,Z],'#fff2a8',undefined,{glow:1.25});k.Y(.36,.2,.12,[X,3.45,Z],'#3d28b8');ob.push([X,Z,.35]);sh(X,Z,.7)}else if(i!==6){const q=-a+Math.PI/2;for(const y of[.5])k.B([2,.14,.6],[X,y,Z],'#ff7a59',[0,q,0]);k.B([2,.5,.12],[X+Math.cos(a)*.3,.85,Z+Math.sin(a)*.3],'#ff9477',[0,q,0]);for(const d of[-.75,.75])k.B([.14,.45,.5],[X-Math.sin(a)*d,.24,Z+Math.cos(a)*d],'#3d28b8',[0,q,0]);ob.push([X,Z,1.05]);sh(X,Z,1.5)}}
 for(let i=0;i<60;i++){const a=rnd()*TAU,r=20.9+rnd()*2.2;k.S(.1,[Math.cos(a)*r,.22,Math.sin(a)*r],['#ff5a9e','#ffffff','#ffd21f','#a26bff'][i%4]);k.S(.16,[Math.cos(a)*r,.07,Math.sin(a)*r],'#35b84f')}
 // 무대, 천막, 열기구, 언덕, 구름
 k.Y(3.4,3.6,.5,[0,.25,-17.6],'#7a63ff');k.O(3.42,.08,[0,.5,-17.6],'#ffd21f',[Math.PI/2,0,0]);ob.push([0,-17.6,3.7]);for(const s of[1,-1]){k.Y(.2,.24,4.6,[3.1*s,2.3,-18],'#ff4f8b');k.S(.34,[3.1*s,4.75,-18],'#ffd21f')}
 const tent=(X,Z,c1,c2)=>{k.Y(1.5,1.6,1.7,[X,.85,Z],'#fffaf0');for(let i=0;i<10;i++)k.add(new T.ConeGeometry(2,1.5,3,1,false,i*TAU/10,TAU/10),i%2?c1:c2,[X,2.4,Z]);k.S(.17,[X,3.2,Z],'#ffd21f');ob.push([X,Z,2]);sh(X,Z,2.8)};tent(-12.2,-8.6,'#ff4f6e','#ffffff');tent(12.2,-8.6,'#31a8ff','#ffffff');
 for(let i=0;i<14;i++){const a=i*TAU/14;k.S([14+rnd()*8,6+rnd()*7,14],[Math.cos(a)*72,-2,Math.sin(a)*72],['#58c26a','#7ad77a','#8be0a0'][i%3])}
 s.add(new T.Mesh(k.done(),plain));const ft=new T.CanvasTexture(c);ft.colorSpace=T.SRGBColorSpace;ft.anisotropy=4;const fl=new T.Mesh(new T.CircleGeometry(20,64).rotateX(-Math.PI/2),new T.MeshStandardMaterial({map:ft,roughness:.9}));{const uv=fl.geometry.attributes.uv;for(let i=0;i<uv.count;i++)uv.setY(i,uv.getY(i))}s.add(fl);
 const sign=document.createElement('canvas');sign.width=1024;sign.height=230;const z=sign.getContext('2d');z.fillStyle='#ff4f8b';z.beginPath();z.roundRect(8,8,1008,214,60);z.fill();z.lineWidth=14;z.strokeStyle='#1a0f5e';z.stroke();z.font='150px "Black Han Sans",sans-serif';z.textAlign='center';z.textBaseline='middle';z.lineWidth=22;z.lineJoin='round';z.strokeText('말씀 마라톤',512,122);z.fillStyle='#ffe14a';z.fillText('말씀 마라톤',512,122);const st=new T.CanvasTexture(sign);st.colorSpace=T.SRGBColorSpace;const sm=new T.Mesh(new T.PlaneGeometry(6.6,1.48),new T.MeshBasicMaterial({map:st,transparent:true,side:T.DoubleSide}));sm.position.set(0,4.5,-17.7);s.add(sm);
 const wt=new T.Mesh(new T.CylinderGeometry(2.6,2.6,.05,40),new T.MeshStandardMaterial({color:'#4cc8ff',roughness:.2,transparent:true,opacity:.9}));wt.position.y=.565;s.add(wt);const dg=new T.SphereGeometry(.085,8,6),dm=new T.MeshBasicMaterial({color:'#d9f6ff'}),dr=new T.InstancedMesh(dg,dm,70);dr.frustumCulled=false;s.add(dr);const M=new T.Matrix4();pz.an.push(t=>{for(let i=0;i<70;i++){const q=(t*.55+(i*i*.37)%1)%1,a=i*2.399,r=1.0+q*1.25;M.makeTranslation(Math.cos(a)*r,1.85+1.7*q-3.1*q*q,Math.sin(a)*r);dr.setMatrixAt(i,M)}dr.instanceMatrix.needsUpdate=true});
 const cl=new Kit(.8);cl.ol=0;for(let i=0;i<13;i++){const a=i*TAU/13+rnd()*.3,r=42+rnd()*18,y=13+rnd()*11;for(let j=0;j<4;j++)cl.S([2.8-j*.35,1.5,1.7],[Math.cos(a)*r+(j-1.5)*2.1*Math.sin(a),y+(j%2)*.8,Math.sin(a)*r-(j-1.5)*2.1*Math.cos(a)],'#ffffff',undefined,{glow:1.1})}const cm=new T.Mesh(cl.done(),new T.MeshBasicMaterial({color:'#ffffff',fog:false}));s.add(cm);pz.an.push(t=>cm.rotation.y=t*.008);
 [['#ff5a5a','#ffd21f',-15,11,-31],['#31a8ff','#ffffff',17,14,-29],['#a26bff','#ffd21f',27,12,12]].forEach(([a,b,X,Y,Z],n)=>{const h=new Kit(1);h.ol=0;for(let i=0;i<12;i++)h.add(new T.SphereGeometry(2.3,5,18,i*TAU/12,TAU/12),i%2?a:b,[0,0,0],undefined,[1,1.15,1]);h.Y(.5,.42,.7,[0,-3.7,0],'#b8763f');for(const p of[1,-1])for(const q of[1,-1])h.L([.4*p,-3.4,.4*q],[1.1*p,-2.1,1.1*q],.03,'#7a4a2e');const m=new T.Mesh(h.done(),plain);s.add(m);pz.an.push(t=>m.position.set(X,Y+Math.sin(t*.5+n*2)*.7,Z))});
 pz.grab=0}
const free=(a,x,z)=>{for(const[X,Z,r]of pz.ob){const d=Math.hypot(x-X,z-Z),q=r+.42;if(d<q){const k=d>.01?q/d:0;x=X+(k?(x-X)*k:q);z=Z+(k?(z-Z)*k:0)}}const d=Math.hypot(x,z);if(d>RAD){x*=RAD/d;z*=RAD/d}return[x,z]};
export function setPlaza(el,list,me,o){if(!pz.sc)world();const keep=new Map(pz.list.map(a=>[a.id,a]));for(const a of pz.list)if(!list.includes(a)){a.r3?.dispose();a.r3=null}
 for(const a of list){if(!a.r3){a.r3=new Runner(a.ch,a.f,list.length>16?.34:.7);pz.sc.add(a.r3.g);const p=keep.get(a.id);[a.wx,a.wz]=p?.wx!=null?[p.wx,p.wz]:free(a,W(a.x),W(a.y));a.yaw=p?.yaw??Math.random()*.8-.4;a.v=0}}
 pz.list=list;pz.me=me;pz.input=o.input;pz.follow=o.follow;mount(el,'plaza')}
export const setMe=(a,f)=>{pz.me=a;if(f!=null)pz.follow=f};
export const act=(a,n)=>a?.r3?.do(n);
export const turn=(dx,dy)=>{pz.yaw-=dx*.007;pz.pit=Math.max(.16,Math.min(1.05,pz.pit+dy*.005))};
export const zoom=d=>pz.dist=Math.max(4.5,Math.min(20,pz.dist*d));
const ray=new T.Raycaster();
export function pick(cx,cy){const b=R.domElement.getBoundingClientRect(),n=new T.Vector2((cx-b.left)/b.width*2-1,1-(cy-b.top)/b.height*2);ray.setFromCamera(n,pz.cam);let hit=null,hd=1e9;const c=V(0,0,0);for(const a of pz.list){c.set(a.wx,1.15,a.wz);const d=ray.ray.distanceToPoint(c),t=c.distanceTo(ray.ray.origin);if(d<.85&&t<hd){hd=t;hit=a}}const p=ray.ray.intersectPlane(new T.Plane(V(0,1,0),0),V(0,0,0));return{a:hit,at:p&&Math.hypot(p.x,p.z)<24?[U(p.x),U(p.z)]:null}}
function plaza(dt){const t=(pz.t=(pz.t||0)+dt),me=pz.me,[ix,iy]=pz.input();for(const f of pz.an)f(t);
 for(const a of pz.list){let vx=0,vz=0,sp=0;if(a===me&&(ix||iy)){const l=Math.hypot(ix,iy),c=Math.cos(pz.yaw),s=Math.sin(pz.yaw);vx=(ix*c+iy*s)/l;vz=(-ix*s+iy*c)/l;sp=6.2;pz.follow=true}
  else{const dx=W(a.x)-a.wx,dz=W(a.y)-a.wz,d=Math.hypot(dx,dz);if(d>.12){vx=dx/d;vz=dz/d;sp=Math.min(a.net?Math.max(3,d/2.4):a===me?5.5:3.2,d/dt)}}
  if(sp){const ox=a.wx,oz=a.wz;[a.wx,a.wz]=free(a,ox+vx*sp*dt,oz+vz*sp*dt);if(a===me&&(ix||iy)){a.x=U(a.wx);a.y=U(a.wz)}else if(Math.hypot(a.wx-ox,a.wz-oz)<sp*dt*.3){a.x=U(a.wx);a.y=U(a.wz)}const y=Math.atan2(vx,vz);a.yaw+=Math.atan2(Math.sin(y-a.yaw),Math.cos(y-a.yaw))*(1-Math.exp(-dt*11));a.idle=0}
  else if((a.idle=(a.idle||0)+dt)>1.2){const y=Math.atan2(pz.cam.position.x-a.wx,pz.cam.position.z-a.wz);a.yaw+=Math.atan2(Math.sin(y-a.yaw),Math.cos(y-a.yaw))*(1-Math.exp(-dt*2.2));if(!calm()&&!a.r3.act&&Math.random()<dt*.06)a.r3.do(['wave','jump','clap','cheer','spin'][Math.floor(Math.random()*5)])}
  a.v=lerp(a.v,Math.min(1,sp/5.5),1-Math.exp(-dt*10));a.r3.g.position.set(a.wx,0,a.wz);a.r3.g.rotation.y=a.yaw;a.r3.update(dt,a.v)}
 const f=pz.follow&&me,tx=f?me.wx:0,tz=f?me.wz:0,k=1-Math.exp(-dt*5);pz.eye.x=lerp(pz.eye.x,tx,k);pz.eye.z=lerp(pz.eye.z,tz,k);const asp=pz.cam.aspect<.8?1.25:1,want=f?pz.dist*asp:pz.dist*(pz.cam.aspect<.8?2.5:2);pz.cd=lerp(pz.cd||want,want,k);
 const cp=Math.cos(pz.pit),cy=pz.cd;pz.cam.position.set(pz.eye.x+Math.sin(pz.yaw)*cp*cy,1.2+Math.sin(pz.pit)*cy,pz.eye.z+Math.cos(pz.yaw)*cp*cy);pz.cam.lookAt(pz.eye.x,1.25,pz.eye.z);R.render(pz.sc,pz.cam);
 const w=box.clientWidth,h=box.clientHeight,v=V(0,0,0);for(const a of pz.list){v.set(a.wx,2.45+(a.ch==='tb1'?.3:0)+a.r3.y,a.wz).project(pz.cam);const vis=v.z<1&&Math.abs(v.x)<1.1;a.el.style.visibility=vis?'':'hidden';if(vis){a.el.style.transform=`translate(${((v.x+1)/2*w).toFixed(1)}px,${((1-v.y)/2*h).toFixed(1)}px)`;a.el.style.zIndex=1000-Math.round(v.z*900)}}}
addEventListener('resize',()=>mode&&size());
export const drag=(d)=>{hr.drag=d},spinBy=(dx,dt)=>{hr.yaw+=dx*.011;hr.vy=dx*.011/Math.max(.008,dt)};
export const info=()=>R?.info.render;
