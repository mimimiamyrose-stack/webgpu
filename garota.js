import * as THREE from 'three';
const T=THREE,cl=(a,b,c)=>Math.min(c,Math.max(b,a)),lp=(a,b,t)=>a+(b-a)*t;
/* Garota low poly (estilo Ultrakill) + animações. Clipes walk/run/idle: Xbot do repositório three.js (rig Mixamo), convertidos para as juntas dela. */
const CLIPS={"walk":{"d":0.967,"v":1.72,"k":{"tl":[0.685,0.653,0.595,0.526,0.472,0.386,0.278,0.177,0.107,0.041,-0.035,-0.127,-0.216,-0.271,-0.279,-0.216,-0.089,0.073,0.237,0.372,0.476,0.564,0.619,0.651],"tr":[-0.098,-0.141,-0.164,-0.113,0.016,0.15,0.285,0.401,0.494,0.54,0.564,0.591,0.639,0.637,0.562,0.504,0.445,0.375,0.289,0.208,0.134,0.063,-0.004,-0.059],"kl":[0.455,0.503,0.515,0.504,0.557,0.526,0.445,0.376,0.37,0.378,0.37,0.334,0.313,0.337,0.427,0.637,0.897,1.088,1.172,1.129,0.985,0.771,0.523,0.393],"kr":[0.496,0.534,0.59,0.769,1.034,1.195,1.244,1.198,1.047,0.825,0.583,0.408,0.389,0.412,0.377,0.4,0.438,0.449,0.419,0.396,0.383,0.376,0.385,0.426],"al":[-0.505,-0.585,-0.615,-0.617,-0.58,-0.512,-0.427,-0.355,-0.222,-0.098,0.004,0.079,0.127,0.172,0.232,0.246,0.21,0.138,0.06,-0.012,-0.083,-0.156,-0.251,-0.377],"ar":[0.029,0.033,0.013,-0.047,-0.109,-0.145,-0.146,-0.123,-0.205,-0.303,-0.393,-0.453,-0.517,-0.583,-0.591,-0.588,-0.556,-0.484,-0.383,-0.274,-0.178,-0.088,-0.019,0.02],"el":[0.632,0.603,0.561,0.54,0.52,0.503,0.507,0.567,0.58,0.58,0.57,0.565,0.599,0.63,0.607,0.63,0.687,0.745,0.765,0.753,0.724,0.674,0.63,0.622],"er":[0.777,0.879,0.965,1.051,1.077,1.007,0.842,0.619,0.569,0.568,0.548,0.474,0.436,0.445,0.421,0.447,0.481,0.494,0.481,0.468,0.48,0.504,0.555,0.649],"bl":[0.069,0.027,-0.003,0.001,0.04,0.098,0.158,0.211,0.214,0.217,0.22,0.225,0.242,0.26,0.272,0.276,0.266,0.243,0.214,0.186,0.16,0.138,0.119,0.099],"br":[0.476,0.503,0.494,0.461,0.415,0.352,0.275,0.195,0.152,0.125,0.101,0.089,0.078,0.049,0.023,0.024,0.061,0.111,0.16,0.203,0.249,0.297,0.353,0.416],"lean":[-0.051,-0.062,-0.077,-0.089,-0.091,-0.086,-0.082,-0.08,-0.073,-0.062,-0.054,-0.05,-0.055,-0.059,-0.07,-0.081,-0.081,-0.073,-0.064,-0.056,-0.051,-0.047,-0.045,-0.047],"ty":[-0.364,-0.377,-0.363,-0.337,-0.299,-0.263,-0.232,-0.193,-0.131,-0.051,0.031,0.101,0.148,0.164,0.15,0.128,0.096,0.067,0.042,-0.001,-0.071,-0.156,-0.236,-0.311]}},"run":{"d":0.7,"v":2.39,"k":{"tl":[0.698,0.672,0.636,0.607,0.596,0.612,0.618,0.565,0.44,0.252,0.056,-0.128,-0.263,-0.311,-0.291,-0.245,-0.178,-0.106,-0.024,0.092,0.246,0.419,0.574,0.673],"tr":[-0.024,-0.031,-0.036,-0.028,0.013,0.082,0.192,0.37,0.621,0.889,1.009,1.052,1.041,0.992,0.898,0.752,0.586,0.52,0.612,0.605,0.515,0.365,0.191,0.044],"kl":[1.3,0.968,0.682,0.475,0.429,0.555,0.756,0.903,0.932,0.836,0.679,0.503,0.402,0.455,0.637,0.885,1.173,1.458,1.69,1.865,1.959,1.956,1.84,1.61],"kr":[0.724,0.859,1.058,1.297,1.569,1.837,2.072,2.26,2.376,2.363,2.222,1.988,1.703,1.378,1.012,0.618,0.289,0.292,0.686,0.912,0.996,0.962,0.856,0.749],"al":[-0.649,-0.842,-1.018,-1.096,-1.078,-0.988,-0.81,-0.526,-0.197,0.102,0.381,0.557,0.657,0.718,0.748,0.733,0.67,0.591,0.481,0.33,0.16,-0.022,-0.228,-0.446],"ar":[0.055,0.072,0.118,0.162,0.142,0.013,-0.219,-0.498,-0.745,-0.918,-0.954,-1.037,-1.146,-1.229,-1.249,-1.206,-1.132,-1.024,-0.85,-0.637,-0.405,-0.197,-0.049,0.029],"el":[1.516,1.752,1.959,2.096,2.133,2.061,1.865,1.558,1.268,1.019,0.928,0.871,0.886,0.955,1.037,1.085,1.057,0.909,0.734,0.668,0.701,0.806,1.002,1.268],"er":[1.291,1.367,1.439,1.493,1.556,1.637,1.7,1.677,1.541,1.427,1.418,1.48,1.612,1.756,1.852,1.887,1.894,1.866,1.757,1.61,1.457,1.341,1.274,1.255],"bl":[0.716,0.764,0.823,0.777,0.646,0.564,0.555,0.547,0.509,0.441,0.327,0.243,0.201,0.19,0.195,0.212,0.238,0.269,0.33,0.398,0.478,0.557,0.627,0.678],"br":[0.244,0.287,0.306,0.311,0.312,0.315,0.329,0.367,0.427,0.493,0.519,0.594,0.695,0.776,0.773,0.686,0.592,0.532,0.462,0.396,0.331,0.28,0.241,0.222],"lean":[0.206,0.219,0.227,0.23,0.229,0.227,0.225,0.224,0.22,0.211,0.21,0.208,0.207,0.207,0.207,0.207,0.204,0.198,0.192,0.188,0.185,0.184,0.186,0.194],"ty":[-0.176,-0.236,-0.255,-0.239,-0.2,-0.156,-0.115,-0.077,-0.038,-0.007,0.129,0.277,0.405,0.484,0.509,0.487,0.43,0.354,0.276,0.196,0.12,0.05,-0.019,-0.096]}},"idle":{"d":2.5,"v":0.0,"k":{"tl":[0.073,0.072,0.073,0.073,0.072,0.073,0.073,0.073,0.073,0.073,0.074,0.074,0.075,0.076,0.077,0.078,0.078,0.078,0.076,0.075,0.074,0.074,0.073,0.072],"tr":[0.075,0.075,0.075,0.075,0.075,0.075,0.075,0.075,0.075,0.076,0.077,0.078,0.078,0.079,0.079,0.079,0.078,0.078,0.076,0.076,0.075,0.074,0.074,0.074],"kl":[0.172,0.172,0.173,0.174,0.174,0.174,0.174,0.175,0.174,0.173,0.171,0.17,0.169,0.17,0.171,0.173,0.175,0.176,0.176,0.177,0.177,0.175,0.173,0.172],"kr":[0.213,0.214,0.214,0.215,0.215,0.215,0.215,0.215,0.215,0.215,0.215,0.214,0.213,0.212,0.211,0.211,0.21,0.211,0.211,0.213,0.214,0.213,0.212,0.212],"al":[0.021,0.022,0.022,0.023,0.023,0.023,0.024,0.025,0.026,0.024,0.021,0.02,0.02,0.02,0.021,0.023,0.021,0.022,0.023,0.024,0.026,0.025,0.025,0.023],"ar":[-0.004,-0.006,-0.008,-0.008,-0.006,-0.005,-0.005,-0.004,-0.004,-0.003,-0.005,-0.007,-0.008,-0.01,-0.011,-0.009,-0.007,-0.005,-0.003,-0.002,-0.003,-0.002,-0.002,-0.003],"el":[0.129,0.126,0.127,0.126,0.127,0.128,0.128,0.128,0.126,0.127,0.127,0.128,0.127,0.127,0.127,0.126,0.129,0.128,0.128,0.129,0.127,0.128,0.128,0.128],"er":[0.194,0.194,0.193,0.193,0.193,0.193,0.193,0.193,0.193,0.193,0.194,0.194,0.194,0.194,0.195,0.195,0.194,0.194,0.194,0.193,0.193,0.193,0.193,0.194],"bl":[0.134,0.133,0.134,0.135,0.136,0.136,0.136,0.136,0.135,0.137,0.138,0.139,0.138,0.136,0.135,0.134,0.134,0.133,0.133,0.134,0.133,0.135,0.134,0.134],"br":[0.167,0.166,0.164,0.164,0.163,0.162,0.16,0.16,0.16,0.159,0.16,0.161,0.163,0.166,0.168,0.17,0.173,0.175,0.174,0.172,0.171,0.17,0.169,0.167],"lean":[-0.025,-0.025,-0.025,-0.025,-0.026,-0.026,-0.027,-0.028,-0.028,-0.028,-0.028,-0.027,-0.025,-0.025,-0.025,-0.026,-0.026,-0.027,-0.028,-0.028,-0.028,-0.029,-0.029,-0.027],"ty":[0.044,0.046,0.046,0.046,0.048,0.047,0.048,0.048,0.046,0.046,0.047,0.048,0.049,0.049,0.048,0.047,0.046,0.046,0.046,0.045,0.045,0.044,0.044,0.044]}}};
function createFullGirl(scene){
const holder=new THREE.Group();scene.add(holder);
const S=.145;holder.scale.setScalar(S);const SI=new THREE.Matrix4().makeScale(1/S,1/S,1/S);
const SX=.78,SY=1.02,SZ=.92,N=16,sm=a=>a*a*(3-2*a),cl=(a,b,c)=>Math.min(c,Math.max(b,a)),lp=(a,b,t)=>a+(b-a)*t;
let seed=11;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;


const M=(c,r=.75)=>new THREE.MeshStandardMaterial({color:c,roughness:r,flatShading:true,side:THREE.DoubleSide});
const skin=M(0xe0b99f,.8),white=M(0xf7f3ff),capM=M(0x4b2b1d,.6);
const V2=THREE.Vector2;
const grp=(par,x,y,z)=>{const g=new THREE.Group();g.position.set(x,y,z);par.add(g);return g};
const mesh=(g,m,par,x,y,z)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);par.add(o);return o};

/* Malhas low-poly do novo personagem; o cabelo mantém a simulação original. */
let K=1,root,pel,tor,headG,legs,arms,eyeGs,MI='';
function surf(par,m,s,r,ring,pt,fx){
  if(!fx){s=Math.max(6,Math.round(s*K));r=Math.max(3,Math.round(r*K))}
  const n=(s+1)*(r+1),Pp=new Float32Array(n*3),C=m.vertexColors?new Float32Array(n*3):null,I=[];let k=0;
  for(let j=0;j<=r;j++){const R=ring(j/r);for(let i=0;i<=s;i++,k++){const q=pt(R,i/s,j/r);Pp.set(q.slice(0,3),k*3);if(C)C.set(q.slice(3,6),k*3)}}
  for(let j=0;j<r;j++)for(let i=0;i<s;i++){const a=j*(s+1)+i,b=a+s+1;I.push(a,b,a+1,b,b+1,a+1)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(Pp,3));
  if(C)g.setAttribute('color',new THREE.BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();
  const o=new THREE.Mesh(g,m);o.userData.f=fx?1:0;par.add(o);return o;
}
const ell=(par,m,x,y,z,a,b,c,s=24,r=16,col,fx)=>{const o=surf(par,m,s,r,v=>[Math.sin(Math.PI*v),Math.cos(Math.PI*v)],(R,u)=>{
  const t=u*6.2832,sn=R[0]*Math.sin(t),cs=R[0]*Math.cos(t);return [a*sn,b*R[1],c*cs,...(col?col(sn,R[1],cs):[])]},fx);o.position.set(x,y,z);return o};
/* colisores sólidos do corpo (elipsoides presos aos ossos): o cabelo nunca atravessa */
const COL=[],_T=new THREE.Matrix4(),_S=new THREE.Matrix4(),addC=(o,c,r)=>COL.push({o,c,r});
const _Hh=new THREE.Matrix4(),_M=new THREE.Matrix4(),_Bh=new THREE.Matrix4(),_I=new THREE.Matrix4();
function updColl(Mh){_Hh.copy(Mh).invert();for(const k of COL){_T.makeTranslation(k.c[0],k.c[1],k.c[2]);_S.makeScale(k.r[0],k.r[1],k.r[2]);
  _M.copy(SI).multiply(k.o.matrixWorld).multiply(_T).multiply(_S);_Bh.copy(_Hh).multiply(_M);
  if(!k.B){k.B=[];k.A=[];k.Bh=[];k.Ah=[]}
  _M.toArray(k.B);_I.copy(_M).invert().toArray(k.A);_Bh.toArray(k.Bh);_I.copy(_Bh).invert().toArray(k.Ah)}}
function cpush(A,B,a,o){const x=a[o],y=a[o+1],z=a[o+2],ux=A[0]*x+A[4]*y+A[8]*z+A[12],uy=A[1]*x+A[5]*y+A[9]*z+A[13],uz=A[2]*x+A[6]*y+A[10]*z+A[14],d=ux*ux+uy*uy+uz*uz;
  if(d>=1)return false;const s=d>1e-8?1/Math.sqrt(d):0,vx=ux*s,vy=uy*s,vz=s?uz*s:-1;
  a[o]=B[0]*vx+B[4]*vy+B[8]*vz+B[12];a[o+1]=B[1]*vx+B[5]*vy+B[9]*vz+B[13];a[o+2]=B[2]*vx+B[6]*vy+B[10]*vz+B[14];return true}
const hpush=(q,o)=>{for(let it=0;it<2;it++)for(const k of COL)cpush(k.Ah,k.Bh,q,o)};
function make(k,att){
  K=k;root=new THREE.Group();if(att)holder.add(root);
  pel=grp(root,0,7.1,0);tor=grp(pel,0,0,0);headG=grp(tor,0,6.12,0);eyeGs=[];
  COL.length=0;
  const skinM=skin;
  const jacket=M(0x1d1d24,.8),jacketHi=M(0x30303c,.72),shirt=M(0xf3ead8,.82),skirtM=M(0x2a1015,.78),skirtHi=M(0x9c1c24,.7),goldM=M(0xd8b56b,.5),ribbon=M(0xb84f65,.6),red=M(0xd1161f,.5),bone=M(0xe6dfd0,.8),sock=M(0x1a1a22,.82),boot=M(0x161418,.68),bootHi=M(0xd1161f,.62);
  const dark=M(0x342735,.66),eyeWhite=M(0xfffbf4,.34),iris=M(0x527fac,.3),irisHi=M(0x81c3d5,.3),blush=M(0xe99ba0,.82),mouth=M(0x9b5365,.65);
  const faceDot=(par,mat,x,y,z,a,b,c,s=20,r=14)=>ell(par,mat,x,y,z,a,b,c,s,r,undefined,1);
  const L=(par,mat,pts,seg=20,sz=1)=>{const sub=Math.max(1,Math.round(K)),P=[];for(let i=0;i<pts.length-1;i++)for(let k=0;k<sub;k++){const f=k/sub;P.push(new V2(lp(pts[i][0],pts[i+1][0],f),lp(pts[i][1],pts[i+1][1],f)))}P.push(new V2(...pts[pts.length-1]));const o=new THREE.Mesh(new THREE.LatheGeometry(P,Math.max(8,Math.round(seg*K))),mat);o.scale.z=sz;par.add(o);return o;};
  const poly=(par,mat,points)=>{
    const g=new THREE.BufferGeometry(),p=[];
    points.forEach(v=>p.push(v[0],v[1],v[2]));
    const ids=[];for(let i=1;i<points.length-1;i++)ids.push(0,i,i+1);
    g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ids);g.computeVertexNormals();
    const o=new THREE.Mesh(g,mat);par.add(o);return o;
  };
  // Novo corpo anatômico: cintura definida, quadril suave e volumes próprios.
  L(pel,skinM,[[0,-.28],[.48,-.25],[.73,-.05],[.84,.28],[.76,.58],[.48,.82],[0,.84]],20,.82);
  ell(pel,skinM,0,.18,0,.82,.62,.64,30,18);
  addC(pel,[0,.22,0],[.88,.62,.68]);
  // Tronco e pescoço: silhueta inteiramente nova, com ombros naturais.
  L(tor,skinM,[[0,.5],[.62,.55],[.52,1.0],[.46,1.38],[.55,1.85],[.49,2.45],[.53,3.02],[.67,3.62],[.79,4.22],[.73,4.62],[.43,4.91],[0,4.96]],28,.78);
  L(tor,skinM,[[0,4.67],[.28,4.68],[.26,5.9],[0,5.92]],20,.9);
  addC(tor,[0,2.4,0],[.78,1.5,.62]);addC(tor,[0,4.12,0],[.86,.8,.68]);
  // Agasalho (jaqueta de moletom/track jacket) sem capuz: gola alta, zíper, faixas laterais e barras.
  {
    const J=[[.90,.18],[.90,.30],[.86,.9],[.74,1.8],[.70,2.5],[.74,3.3],[.80,4.0],[.82,4.4],[.70,4.7]];
    L(tor,jacket,[[0,.18],...J,[.42,4.82],[0,4.84]],40,.84);
    const stripe=(mat,an,w)=>{const v=[],ix=[];J.forEach(([r,y])=>{const x=Math.sin(an)*(r*1.012+.008),z=Math.cos(an)*(r*.84*1.012+.008),tx=Math.cos(an)*w,tz=-Math.sin(an)*w*.84;v.push(x-tx,y,z-tz,x+tx,y,z+tz)});for(let i=0;i<J.length-1;i++){const k=i*2;ix.push(k,k+2,k+1,k+1,k+2,k+3)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setIndex(ix);g.computeVertexNormals();tor.add(new THREE.Mesh(g,mat))};
    stripe(red,0,.03);stripe(bone,Math.PI/2,.05);stripe(bone,-Math.PI/2,.05);
    L(tor,red,[[.915,.17],[.91,.52]],40,.84);
    L(tor,red,[[.772,3.45],[.78,3.62]],40,.84);
    L(tor,jacketHi,[[.36,4.68],[.34,5.08],[.28,5.08]],28,.9);
    L(tor,red,[[.345,5.05],[.34,5.1]],28,.9);
    faceDot(tor,red,0,4.62,.62,.04,.07,.03,10,8);
  }
  // Saia plissada criada como malha própria, com doze pregas facetadas.
  {
    const seg=Math.round(72*K),rings=Math.round(5*K),ys0=[.84,.67,.37,.02,-.38],rs0=[.68,.73,.82,.92,.98],ip=(a,t)=>{const x=t*(a.length-1),i=Math.min(a.length-2,Math.floor(x));return lp(a[i],a[i+1],x-i)},ys=Array.from({length:rings},(_,j)=>ip(ys0,j/(rings-1))),rs=Array.from({length:rings},(_,j)=>ip(rs0,j/(rings-1))),verts=[],indices=[];
    for(let j=0;j<rings;j++)for(let i=0;i<=seg;i++){
      const a=i/seg*Math.PI*2,pleat=Math.cos(a*12),fade=Math.sin((j/(rings-1))*Math.PI*.78);
      const rad=rs[j]+pleat*.055*fade;verts.push(Math.sin(a)*rad,ys[j],Math.cos(a)*rad*.86);
    }
    for(let j=0;j<rings-1;j++)for(let i=0;i<seg;i++){const a=j*(seg+1)+i,b=a+seg+1;indices.push(a,b,a+1,b,b+1,a+1)}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));g.setIndex(indices);g.computeVertexNormals();
    const o=new THREE.Mesh(g,skirtM);pel.add(o);
    // Bainha e cós dourados acompanham o volume da saia.
    L(pel,skirtHi,[[0,-.40],[.96,-.40],[1.00,-.31],[0,-.30]],48,.86);
    L(pel,goldM,[[0,.78],[.69,.78],[.71,.88],[0,.88]],36,.86);
    L(pel,skirtHi,[[0,.64],[.69,.64],[.70,.69],[0,.69]],36,.86);
  }
  // Pernas com volumes mais robustos, meia-calça escura e botas de cano curto.
  legs=[-1,1].map(s=>{
    const hip=grp(pel,s*.47,.02,0),knee=grp(hip,0,-3.35,0),an=grp(knee,0,-3.28,0);
    addC(hip,[0,-1.35,0],[.45,1.7,.46]);addC(knee,[0,-1.35,0],[.31,1.65,.34]);
    L(hip,skinM,[[0,.12],[.39,.12],[.45,-.25],[.42,-.78],[.35,-1.35],[.30,-1.58],[0,-1.60]],28,.92);
    L(hip,sock,[[0,-1.25],[.34,-1.25],[.36,-1.55],[.33,-2.45],[.29,-3.30],[0,-3.32]],28,.94);
    L(knee,sock,[[0,.08],[.30,.08],[.33,-.34],[.29,-1.25],[.24,-2.45],[.21,-3.16],[0,-3.18]],26,.94);
    L(knee,boot,[[0,-2.48],[.23,-2.48],[.27,-2.72],[.28,-3.18],[0,-3.20]],24,.98);
    L(knee,bootHi,[[0,-2.48],[.25,-2.48],[.26,-2.59],[0,-2.59]],24,.98);
    ell(an,boot,0,-.12,.27,.32,.22,.56,24,14);
    ell(an,bootHi,0,-.29,.29,.31,.055,.5,24,10);
    return {hip,knee};
  });
  // Braços com mangas de jaqueta, antebraços proporcionais e mãos modeladas.
  arms=[-1,1].map(s=>{
    const sh=grp(tor,s*.88,4.35,0),el=grp(sh,0,-2.12,0);
    addC(sh,[0,-.92,0],[.34,1.12,.34]);addC(el,[0,-.98,0],[.24,1.12,.24]);
    L(sh,jacket,[[0,.14],[.33,.14],[.40,-.2],[.38,-.7],[.34,-1.4],[.30,-2.14],[0,-2.14]],24,.94);
    L(el,jacket,[[0,.04],[.29,.04],[.28,-.6],[.25,-1.3],[.235,-1.95],[0,-1.95]],24,.94);
    L(el,red,[[.255,-1.76],[.25,-1.97]],24,.94);
    mesh(new THREE.BoxGeometry(.05,1.7,.07),bone,sh,s*.39,-1.1,0);mesh(new THREE.BoxGeometry(.05,1.5,.06),bone,el,s*.27,-.95,0);
    L(sh,skinM,[[0,-.90],[.25,-.90],[.25,-1.38],[.21,-2.04],[.17,-2.14],[0,-2.14]],24,.9);
    L(el,skinM,[[0,.04],[.205,.04],[.22,-.34],[.19,-1.14],[.15,-1.93],[.12,-2.04],[0,-2.04]],24,.9);
    // Mão anatômica estilizada: palma com volume, quatro dedos separados e polegar lateral.
    const h=grp(el,0,-2.02,.02);
    const nailM=M(0xf2d7d0,.48);
    // Palma em anéis elípticos: mais estreita no pulso e arredondada junto aos dedos.
    {
      const rings=[
        [ .045,.105,.055],[ .005,.132,.070],[-.075,.154,.073],
        [-.155,.151,.064],[-.225,.128,.052],[-.275,.092,.038]
      ], sides=12, verts=[], inds=[];
      rings.forEach(([y,wx,dz])=>{
        for(let j=0;j<sides;j++){
          const a=j/sides*Math.PI*2;
          verts.push(Math.cos(a)*wx,y,.018+Math.sin(a)*dz);
        }
      });
      for(let r=0;r<rings.length-1;r++)for(let j=0;j<sides;j++){
        const a=r*sides+j,b=r*sides+(j+1)%sides,c=(r+1)*sides+j,d=(r+1)*sides+(j+1)%sides;
        inds.push(a,c,b,b,c,d);
      }
      const g=new THREE.BufferGeometry();
      g.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));g.setIndex(inds);g.computeVertexNormals();
      const palm=new THREE.Mesh(g,skinM);h.add(palm);
    }
    // Dedos curvos e afilados, com juntas discretas e unhas pequenas voltadas para a frente.
    const makeDigit=(points,radii)=>{
      const centers=points.map(p=>new THREE.Vector3(p[0],p[1],p[2]));
      const sides=8,verts=[],inds=[];
      centers.forEach((c,i)=>{
        const tangent=centers[Math.min(i+1,centers.length-1)].clone().sub(centers[Math.max(0,i-1)]).normalize();
        const u=new THREE.Vector3(1,0,0).projectOnPlane(tangent).normalize();
        const v=new THREE.Vector3().crossVectors(tangent,u).normalize();
        for(let j=0;j<sides;j++){
          const a=j/sides*Math.PI*2,rr=radii[i];
          const q=c.clone().addScaledVector(u,Math.cos(a)*rr).addScaledVector(v,Math.sin(a)*rr*.82);
          verts.push(q.x,q.y,q.z);
        }
      });
      for(let r=0;r<centers.length-1;r++)for(let j=0;j<sides;j++){
        const a=r*sides+j,b=r*sides+(j+1)%sides,c=(r+1)*sides+j,d=(r+1)*sides+(j+1)%sides;
        inds.push(a,c,b,b,c,d);
      }
      const tip=verts.length/3;verts.push(centers[centers.length-1].x,centers[centers.length-1].y,centers[centers.length-1].z);
      for(let j=0;j<sides;j++)inds.push((centers.length-1)*sides+j,tip,(centers.length-1)*sides+(j+1)%sides);
      const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));g.setIndex(inds);g.computeVertexNormals();
      const digit=new THREE.Mesh(g,skinM);h.add(digit);
    };
    const fingerData=[
      {x:-.112,len:.315,r:.030,spread:-.018},
      {x:-.038,len:.385,r:.034,spread:-.008},
      {x: .040,len:.355,r:.031,spread: .012},
      {x: .112,len:.292,r:.026,spread: .030}
    ];
    fingerData.forEach((fd,fi)=>{
      const x=s*fd.x,sp=s*fd.spread,base=-.225;
      const y=[base,base-fd.len*.22,base-fd.len*.50,base-fd.len*.80,base-fd.len];
      const xx=[x,x+sp*.15,x+sp*.48,x+sp*.82,x+sp];
      const zz=[.045,.057,.052,.046,.042];
      makeDigit(y.map((yy,j)=>[xx[j],yy,zz[j]]),[fd.r*.82,fd.r,fd.r*.91,fd.r*.68,fd.r*.34]);
      // Unha discreta, pequena e facetada.
      ell(h,nailM,xx[4],y[4]+.035,.061,.014,.025,.006,8,6,undefined,1);
    });
    // Polegar nasce na lateral externa da palma e se afasta naturalmente dos outros dedos.
    makeDigit([
      [s*.115,-.055,.035],[s*.165,-.105,.054],[s*.215,-.165,.061],
      [s*.255,-.225,.056],[s*.272,-.275,.048]
    ],[.046,.045,.038,.029,.016]);
    ell(h,nailM,s*.244,-.205,.083,.014,.023,.006,8,6,undefined,1);
    return {sh,el,s};
  });
  // Rosto anime remodelado, olhos expressivos porém menores e integrados à face.
  ell(headG,skinM,0,0,0,.72,.94,.78,120,80,undefined,1);
  [-1,1].forEach(s=>{
    const eg=grp(headG,s*.255,-.075,.675);eyeGs.push(eg);
    faceDot(eg,dark,0,0,0,.171,.225,.073,24,16);
    faceDot(eg,eyeWhite,0,.005,.045,.147,.198,.067,24,16);
    faceDot(eg,iris,0,-.018,.098,.083,.133,.039,20,14);
    faceDot(eg,irisHi,0,-.005,.129,.057,.088,.022,18,12);
    faceDot(eg,dark,0,-.025,.149,.036,.078,.016,16,10);
    faceDot(eg,white,-.025,.065,.164,.031,.04,.014,12,8);
    const brow=mesh(new THREE.BoxGeometry(.22,.034,.03),dark,headG,s*.255,.205,.682);brow.rotation.z=-s*.08;
    faceDot(headG,blush,s*.43,-.36,.64,.105,.038,.018,16,10);
  });
  faceDot(headG,skinM,0,-.14,.76,.034,.11,.05,24,16);faceDot(headG,skinM,0,-.27,.795,.075,.065,.08,40,28);faceDot(headG,dark,-.035,-.31,.865,.016,.012,.012,10,8);faceDot(headG,dark,.035,-.31,.865,.016,.012,.012,10,8);
  faceDot(headG,mouth,0,-.515,.697,.075,.025,.018,16,8);
  // Orelhas, pequenos brincos e acessórios discretos.
  [-1,1].forEach(s=>{
    faceDot(headG,skinM,s*.685,-.07,0,.105,.17,.13,18,12);
    faceDot(headG,goldM,s*.70,-.22,.025,.045,.07,.045,12,8);
  });
  // Touca de base: mesmo ponto de ancoragem para o cabelo e para a simulação física original.
  const cap1=mesh(new THREE.SphereGeometry(1,32,18,0,Math.PI*2,0,.48*Math.PI).scale(SX*.98,SY*.98,SZ*.98),capM,headG,0,.08,0);cap1.userData.h=1;
  const cap2=mesh(new THREE.SphereGeometry(1,32,18,Math.PI/2+.8,Math.PI*2-1.6,0,.58*Math.PI).scale(SX*.98,SY*.98,SZ*.98),capM,headG,0,.08,0);cap2.userData.h=1;
  headG.traverse(o=>{if(o.isMesh&&!o.userData.h)o.userData.f=1});
}
function count(){let b=0,f=0;root.traverse(o=>{if(o.isMesh){const g=o.geometry,n=(g.index?g.index.count:g.attributes.position.count)/3;if(o.userData.f)f+=n;else if(!o.userData.h)b+=n}});return[b,f]}
// Aproxima 5.600 triângulos no corpo/rosto + 14.400 no cabelo (450 × 16 × 2) = 20 mil.
const BODY_TRI_TARGET=36000;
{let c;make(1,0);c=count();K=Math.sqrt(BODY_TRI_TARGET/c[0]);make(K,0);c=count();K*=Math.sqrt(BODY_TRI_TARGET/c[0]);make(K,1);
 c=count();MI='Corpo: '+Math.round(c[0]).toLocaleString('pt-BR')+' · rosto: '+Math.round(c[1]).toLocaleString('pt-BR')+' triângulos.'}


const hairM=(new THREE.MeshStandardMaterial({vertexColors:true,flatShading:true,side:THREE.DoubleSide,roughness:.82,metalness:0,envMapIntensity:0}));
const rootC=new THREE.Color(0x3b2118),midC=new THREE.Color(0x65402b),tipC=new THREE.Color(0x8a5a3a),tc=new THREE.Color();
let hair,geo,pos,strands=[];
const BT=[[-1.2,.32,.32],[-2,1,.6],[-2.4,1.4,.72],[-2.75,1.3,.8],[-3.6,1.15,.72],[-4.35,.88,.58],[-5.4,1.2,.8],[-6.35,1.4,1.15],[-7.4,1.65,1.45],[-9,1.6,1.4]];
let bx=1,bz=1;
function body(y){let i=0;while(i<8&&y<BT[i+1][0])i++;const a=BT[i],b=BT[i+1],f=cl((y-a[0])/(b[0]-a[0]),0,1);bx=lp(a[1],b[1],f)*1.05+.06;bz=lp(a[2],b[2],f)*1.05+.06}

function build(n){
  if(hair){headG.remove(hair);geo.dispose()}
  seed=11;strands=[];
  const nb=Math.round(n*.08);
  for(let i=0;i<n;i++){
    const b=i<nb,S={b,lay:rnd(),ph:rnd()*6.28,amp:.05+rnd()*.07,fq:1.2+rnd()*1.4,tw:rnd()*6};
    S.w=(.13+rnd()*.09)*Math.sqrt(1200/n);
    if(b){
      S.th0=(rnd()-.5)*1.5;S.p0=.63+rnd()*.25;S.L=1.3-S.p0-rnd()*.05;S.d1=S.L;
      S.dth=Math.sign(S.th0||1)*(.1+rnd()*.2);S.w*=1.1;S.sd=1;
    }else{
      S.th0=(rnd()*2-1)*Math.PI;
      const front=Math.abs(S.th0)<1.05,cmax=Math.cos((front?.3:.58)*Math.PI);
      S.p0=Math.acos(.999-rnd()*(.999-cmax));S.d1=2-S.p0;
      S.dth=front?Math.sign(S.th0||1)*(1.35+rnd()*.3)-S.th0:(rnd()-.5)*.12;
      S.L=S.d1+(front?.72+rnd()*.38:1.05+rnd()*.48);
      S.sd=front||Math.cos(S.th0)>=0?1:-1;
      const rE=1.02+S.lay*.1;
      S.rx=SX*rE*Math.sin(2);S.rz=SZ*rE*Math.sin(2);S.y0=SY*rE*Math.cos(2);
    }
    S.fan=(rnd()-.5)*.55;S.thE=S.th0+S.dth;if(!b){S.sd=-1;const f=((S.thE+Math.PI)/(2*Math.PI)*G%G+G)%G;S.g0=Math.floor(f)%G;S.g1=(S.g0+1)%G;S.gw=f-Math.floor(f)}strands.push(S);
  }
  const V=n*(N+1)*2;pos=new Float32Array(V*3);const col=new Float32Array(V*3),idx=[];
  strands.forEach((S,i)=>{
    const lk=Math.sin(Math.floor((S.thE+Math.PI)*9)*12.9898)*43758.5453,lt=lk-Math.floor(lk),cf=cl(S.p0/.9,.1,1),tone=1-cf*.26*(1-lt)+(rnd()-.5)*.16,hl=rnd()<.1?1.07:1;
    for(let j=0;j<=N;j++){
      const s=j/N;
      if(s<.45)tc.copy(rootC).lerp(midC,s/.45);else tc.copy(midC).lerp(tipC,(s-.45)/.55);
      tc.multiplyScalar(tone*hl*(.78+.22*S.lay));
      for(let k=0;k<2;k++){const o=((i*(N+1)+j)*2+k)*3;col[o]=tc.r;col[o+1]=tc.g;col[o+2]=tc.b}
      if(j<N){const a=(i*(N+1)+j)*2;idx.push(a,a+1,a+2,a+1,a+3,a+2)}
    }
  });
  geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.BufferAttribute(pos,3));
  geo.setAttribute('color',new THREE.BufferAttribute(col,3));
  geo.setIndex(idx);
  geo.computeVertexNormals(); // 1x só: o material é flatShading, não precisa recalcular por quadro
  hair=new THREE.Mesh(geo,hairM);hair.frustumCulled=false;headG.add(hair);
  }

/* física: guias de cabelo simuladas (Verlet) em espaço do mundo; cada mecha segue as guias vizinhas */
const G=96,MG=13,LG=.45,GS=(MG+1)*3;
const gp=new Float32Array(G*GS),gq=new Float32Array(G*GS),gr=new Float32Array(G*GS),gD=new Float32Array(G*GS),gl=new Float32Array(G*(MG+1)),gsd=new Int8Array(G);
let ginit=false,lastRX=0,lastRZ=0,hairTick=0;const v3=new THREE.Vector3(),mi=new THREE.Matrix4();
for(let g=0;g<G;g++){
  const psi=-Math.PI+g*2*Math.PI/G,rE=1.055,rx=SX*rE*Math.sin(2),rz=SZ*rE*Math.sin(2),y0=SY*rE*Math.cos(2);
  gsd[g]=-1;
  for(let k=0;k<=MG;k++){const d2=k*LG,kk=1+.32*(1-Math.exp(-1.4*d2)),o=g*GS+k*3;gr[o]=rx*kk*Math.sin(psi);gr[o+1]=y0-d2;gr[o+2]=rz*kk*Math.cos(psi)}
}
for(let g=0;g<G;g++)for(let k=0;k<=MG;k++){const a=g*GS+k*3,b=((g+1)%G)*GS+k*3;gl[g*(MG+1)+k]=Math.hypot(gr[a]-gr[b],gr[a+1]-gr[b+1],gr[a+2]-gr[b+2])}
function pushBody(o){for(const k of COL)if(cpush(k.A,k.B,gp,o)){gq[o]=gp[o];gq[o+1]=gp[o+1];gq[o+2]=gp[o+2]}}
function initG(Mh,hy){
  for(let g=0;g<G;g++)for(let k=0;k<=MG;k++){
    const o=g*GS+k*3;v3.set(gr[o],gr[o+1],gr[o+2]).applyMatrix4(Mh);
    gp[o]=gq[o]=v3.x;gp[o+1]=gq[o+1]=v3.y;gp[o+2]=gq[o+2]=v3.z;
    if(k)pushBody(o,gsd[g],hy);gq[o+2]=gp[o+2];
  }
}
function con(i,j,L,wi,wj,s){
  const dx=gp[j]-gp[i],dy=gp[j+1]-gp[i+1],dz=gp[j+2]-gp[i+2],d=Math.sqrt(dx*dx+dy*dy+dz*dz)||1e-6,f=(d-L)/d*s;
  gp[i]+=dx*f*wi;gp[i+1]+=dy*f*wi;gp[i+2]+=dz*f*wi;gp[j]-=dx*f*wj;gp[j+1]-=dy*f*wj;gp[j+2]-=dz*f*wj;
}
function simStep(h,t,Mh,hy,Wx,Wy,Wz){
  const h2=h*h,dm=Math.pow(.987,h*120);
  for(let g=0;g<G;g++){
    const b=g*GS;
    v3.set(gr[b],gr[b+1],gr[b+2]).applyMatrix4(Mh);gp[b]=gq[b]=v3.x;gp[b+1]=gq[b+1]=v3.y;gp[b+2]=gq[b+2]=v3.z;
    for(let k=1;k<=MG;k++){
      const o=b+k*3,tb=Math.sin(t*2.3+g*.45+k*.3)*.25,tu=Math.sin(t*3.1+g*.9)*.15;
      const ax=Wx*20+tb*Math.abs(Wz)*20,ay=-60+Wy*20,az=Wz*20*(1+tu);
      let p=gp[o],v=(p-gq[o])*dm;gq[o]=p;gp[o]=p+v+ax*h2;
      p=gp[o+1];v=(p-gq[o+1])*dm;gq[o+1]=p;gp[o+1]=p+v+ay*h2;
      p=gp[o+2];v=(p-gq[o+2])*dm;gq[o+2]=p;gp[o+2]=p+v+az*h2;
    }
  }
  for(let it=0;it<3;it++){
    for(let g=0;g<G;g++){
      const b=g*GS,b2=((g+1)%G)*GS;
      for(let k=0;k<MG;k++){
        const o=b+k*3;con(o,o+3,LG,k?.5:0,k?.5:1,1);
        if(k<MG-1)con(o,o+6,LG*1.96,k?.5:0,k?.5:1,.2);
      }
      for(let k=1;k<=MG;k++)con(b+k*3,b2+k*3,gl[g*(MG+1)+k],.5,.5,.35);
    }
    for(let g=0;g<G;g++)for(let k=1;k<=MG;k++)pushBody(g*GS+k*3,0,hy);
  }
}
function bakeD(Mh){
  mi.copy(Mh).invert();
  for(let o=0;o<G*GS;o+=3){v3.set(gp[o],gp[o+1],gp[o+2]).applyMatrix4(mi);gD[o]=v3.x-gr[o];gD[o+1]=v3.y-gr[o+1];gD[o+2]=v3.z-gr[o+2]}
}

const q=new Float32Array((N+1)*3);
function updateHair(t,Wz){
  for(let i=0;i<strands.length;i++){
    const S=strands[i];
    for(let j=0;j<=N;j++){
      const d=j/N*S.L;let x,y,z;
      if(d<=S.d1){
        const u=d/S.d1,ph=S.p0+d,th=S.th0+S.dth*sm(Math.min(1,d/(.9*S.d1))),r=1.02+S.lay*.1+(S.b?.16*u*u:0),sp=Math.sin(ph);
        x=SX*r*sp*Math.sin(th);y=SY*r*Math.cos(ph);z=SZ*r*sp*Math.cos(th);
        if(S.b){const k=u*u*.35*Math.abs(Wz);z-=k;y+=k*.4}
      }else{
        const d2=d-S.d1,e=1-Math.exp(-1.4*d2),kk=1+(.2+.28*S.lay)*e,tp=d2/(S.L-S.d1);
        const th=S.thE+S.amp*Math.sin(S.fq*d2+S.ph)*d2/(d2+.8)+S.fan*tp*tp*.4;
        const di=Math.min(d2/LG,MG),k0=Math.min(MG-1,Math.floor(di)),kf=Math.min(1,di-k0);
        const ia=S.g0*GS+k0*3,ib=S.g1*GS+k0*3,wa=(1-S.gw)*(1-kf),wb=S.gw*(1-kf),wc=(1-S.gw)*kf,wd=S.gw*kf;
        const fl=.07*Math.sin(t*5+S.ph*3+d2*1.3)*tp*tp*(.4+Math.abs(Wz)*.3);
        x=S.rx*kk*Math.sin(th)+gD[ia]*wa+gD[ib]*wb+gD[ia+3]*wc+gD[ib+3]*wd+fl;
        y=S.y0-d2+gD[ia+1]*wa+gD[ib+1]*wb+gD[ia+4]*wc+gD[ib+4]*wd;
        z=S.rz*kk*Math.cos(th)+gD[ia+2]*wa+gD[ib+2]*wb+gD[ia+5]*wc+gD[ib+5]*wd+fl;
      }
      q[j*3]=x;q[j*3+1]=y;q[j*3+2]=z;
      if(d>S.d1)hpush(q,j*3);
    }
    for(let j=0;j<=N;j++){
      const a=Math.max(j-1,0)*3,b=Math.min(j+1,N)*3,j3=j*3;
      const tx=q[b]-q[a],ty=q[b+1]-q[a+1],tz=q[b+2]-q[a+2];
      const a2=Math.sqrt(q[j3]*q[j3]+q[j3+2]*q[j3+2])>.25?Math.atan2(q[j3],q[j3+2]):S.thE,ox=Math.sin(a2),oy=0,oz=Math.cos(a2),tn=Math.sqrt(tx*tx+ty*ty+tz*tz)||1,dd=(oz*tx-ox*tz)/tn;
      let sx=oz-dd*tx/tn,sy=-dd*ty/tn,sz=-ox-dd*tz/tn;
      const s=j/N,w=S.w*(1-.72*s*s)*.5/(Math.sqrt(sx*sx+sy*sy+sz*sz)||1);
      sx*=w;sy*=w;sz*=w;
      const tl=.02*Math.sin(j*1.3+S.tw),o=(i*(N+1)+j)*6;
      pos[o]=q[j3]+sx+ox*tl;pos[o+1]=q[j3+1]+sy+oy*tl;pos[o+2]=q[j3+2]+sz+oz*tl;
      pos[o+3]=q[j3]-sx-ox*tl;pos[o+4]=q[j3+1]-sy-oy*tl;pos[o+5]=q[j3+2]-sz-oz*tl;
    }
  }
  geo.attributes.position.needsUpdate=true;
}


/* ===== animação: andar/correr/parado vêm do Xbot (Mixamo, repo three.js) retargetados; pulo e agachar são autorais ===== */
const KEYS=['tl','tr','kl','kr','al','ar','el','er','lean','ty','bl','br','hz','hx','h','air'];
const smp=(c,k,ph)=>{const a=c.k[k],n=a.length,x=(((ph%1)+1)%1)*n,i=Math.floor(x)%n,f=x-Math.floor(x);return a[i]+(a[(i+1)%n]-a[i])*f};
const CROUCH={tl:1.05,tr:1.05,kl:2.1,kr:2.1,al:.5,ar:.5,el:1,er:1,lean:.5,hx:-.35};
const UP={tl:.9,tr:.2,kl:1.7,kr:.9,al:1.9,ar:1.6,el:.5,er:.7,lean:-.05,bl:.4,br:.4};
const DOWN={tl:.45,tr:.15,kl:.4,kr:.2,al:1.1,ar:.9,el:.3,er:.3,lean:.12,bl:.7,br:.7};
const st={ph:0,air:0,land:0,cr:0,face:0,was:true,pose:{}};KEYS.forEach(k=>st.pose[k]=0);
const _MH=new THREE.Matrix4();
function update(dt,t,i){
  const sp=i.speed,w=cl((sp-.3)/1.2,0,1),run=cl((sp-2.4)/2.6,0,1);
  st.cr+=((i.crouch?1:0)-st.cr)*Math.min(1,dt*9);
  const cyc=sp/(lp(1.5,4.2,run)*lp(CLIPS.walk.d,CLIPS.run.d,run));
  st.ph=(st.ph+dt*Math.min(cyc,3.2)*(w>0?1:0))%1;
  if(i.grounded&&!st.was&&i.vyPrev<-4)st.land=1;st.was=i.grounded;st.land=Math.max(0,st.land-dt*3.5);
  st.air+=((i.grounded?0:1)-st.air)*Math.min(1,dt*14);
  const u=cl(.5-i.vy/16,0,1),tg={};
  KEYS.forEach(k=>{
    const id=smp(CLIPS.idle,k in CLIPS.idle.k?k:'tl',t/CLIPS.idle.d)*(k in CLIPS.idle.k?1:0);
    const wk=k in CLIPS.walk.k?smp(CLIPS.walk,k,st.ph):0,rn=k in CLIPS.run.k?smp(CLIPS.run,k,st.ph):0;
    const cy=lp(wk,rn,run);let v=lp(id,cy,w);
    if(k==='lean')v+=.12*cl((sp-8)/4,0,1);
    if(k in CROUCH)v=lp(v,CROUCH[k]+(cy-id)*w*.45*(k==='lean'||k==='hx'?0:1),Math.max(st.cr,st.land*.8));
    if(st.air>.01)v=lp(v,lp(UP[k]||0,DOWN[k]||0,u),st.air);
    tg[k]=v;
  });
  tg.air=st.air;tg.h=0;
  const p=st.pose,kk=Math.min(1,dt*(i.grounded?16:10));
  KEYS.forEach(k=>p[k]+=(tg[k]-p[k])*kk);p.air=st.air;
  let df=i.heading-st.face;df=Math.atan2(Math.sin(df),Math.cos(df));st.face+=df*Math.min(1,dt*10);
  const dm=Math.max(3.4*Math.cos(p.tl)+3.35*Math.cos(p.tl-p.kl),3.4*Math.cos(p.tr)+3.35*Math.cos(p.tr-p.kr))+.35;
  const py=lp(dm,7.1,p.air),br=Math.sin(t*1.6)*(1-w);
  holder.position.set(i.x,i.y,i.z);root.rotation.y=st.face;pel.position.y=py;
  tor.rotation.y=p.ty;pel.rotation.y=-p.ty*.6;tor.rotation.x=p.lean+.012*br;tor.rotation.z=.02*Math.sin(t*.7)*(1-w);
  headG.rotation.x=-p.lean*.7+p.hx;headG.rotation.y=-p.ty*.4;headG.rotation.z=.03*Math.sin(t*.9)*(1-w);
  [0,1].forEach(n=>{const L=legs[n],a=arms[n];
    L.hip.rotation.x=-(n?p.tr:p.tl);L.hip.rotation.z=(n?1:-1)*p.hz;L.knee.rotation.x=n?p.kr:p.kl;
    a.sh.rotation.x=-(n?p.ar:p.al);a.sh.rotation.z=a.s*(.07+(n?p.br:p.bl));a.el.rotation.x=-(n?p.er:p.el)});
  const bt=t%3.1,bt2=(t+.55)%7.3,bl=bt<.2?1-.93*Math.sin(bt/.2*Math.PI):bt2<.2&&bt>1?1-.93*Math.sin(bt2/.2*Math.PI):1;
  eyeGs.forEach(e=>e.scale.y=Math.max(.07,bl));
  if(!holder.visible)return;
  /* cabelo: simulado num espaço sem escala (mundo/S), vento sempre contra o sentido do movimento */
  holder.updateMatrixWorld(true);
  const Mh=_MH.copy(SI).multiply(headG.matrixWorld),hy=Mh.elements[13];
  updColl(Mh);
  const rX=Mh.elements[12],rZ=Mh.elements[14];
  if(ginit){const mx=rX-lastRX,mz=rZ-lastRZ;
    if(mx*mx+mz*mz>400)ginit=false;                      // teleporte: recomeça o cabelo
    else if(mx||mz)for(let o=0;o<G*GS;o+=3){gp[o]+=mx;gq[o]+=mx;gp[o+2]+=mz;gq[o+2]+=mz}} // anda junto com o corpo
  lastRX=rX;lastRZ=rZ;
  if(!ginit){initG(Mh,hy);ginit=true}
  const spd=sp*2,gust=1+.4*Math.sin(t*.9)+.25*Math.sin(t*2.3+1);
  const Wz=-2.2*Math.tanh((gust*.9+spd*.07)/2.2),Wx=cl(.5*Math.sin(t*.35)+.3*Math.sin(t*1.7),-1,1),Wy=Math.abs(Wz)*.1;
  const c=Math.cos(st.face),s=Math.sin(st.face),Wxw=Wz*s+Wx*c,Wzw=Wz*c-Wx*s;
  const n=dt>.026?2:1,h=dt/n;           // 1 passo a 60fps, 2 abaixo de ~38fps (nunca mais que isso)
  for(let q=0;q<n;q++)simStep(h,t+q*h,Mh,hy,Wxw,Wy,Wzw);
  bakeD(Mh);
  // malha do cabelo: se o FPS estiver baixo, reconstrói a cada 2 quadros (a física continua todo quadro) — alivia o lag em vez de piorar
  if(dt<.0185||(hairTick^=1))updateHair(t,Wz);
}
function shift(dx,dz){const a=dx/S,b=dz/S;lastRX+=a;lastRZ+=b;for(let o=0;o<G*GS;o+=3){gp[o]+=a;gq[o]+=a;gp[o+2]+=b;gq[o+2]+=b}}
function setVisible(v){holder.visible=v;if(!v)ginit=false}
build(450);
return {holder,update,shift,setVisible,pose:st.pose,st};
}

function makeLOD(){const T=THREE;const M=c=>new T.MeshStandardMaterial({color:c,flatShading:true,roughness:.8}),skin=M(0xe0b99f),jk=M(0x1d1d24),red=M(0xd1161f),hair=M(0x4b2b1d),skirt=M(0x2a1015),dark=M(0x161418);
const G=new T.Group(),Y=new T.Group(),pel=new T.Group();G.add(Y);Y.add(pel);G.scale.setScalar(.95);
const add=(p,g,m,x=0,y=0,z=0)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);p.add(o);return o},cy=(a,b,h,s=8)=>new T.CylinderGeometry(a,b,h,s),gp=(p,x,y,z)=>{const g=new T.Group();g.position.set(x,y,z);p.add(g);return g};
add(pel,cy(.17,.2,.18,10),skin);add(pel,cy(.2,.29,.24,12),skirt,0,-.08,0);
add(pel,cy(.2,.17,.56,10),jk,0,.26,0);add(pel,cy(.205,.205,.05,10),red,0,.02,0);add(pel,cy(.1,.11,.07,8),red,0,.57,0);add(pel,new T.BoxGeometry(.016,.5,.01),red,0,.27,.19);
add(pel,cy(.045,.05,.18),skin,0,.66,0);
const head=gp(pel,0,.8,0);add(head,new T.SphereGeometry(.12,12,10),skin).scale.set(.95,1.1,1);
add(head,new T.SphereGeometry(.135,12,8,0,6.29,0,1.75),hair,0,.015,-.01).scale.y=1.05;add(head,new T.SphereGeometry(.12,8,6),hair,0,-.03,-.045);
const eyes=[-1,1].map(s=>add(head,new T.SphereGeometry(.02,8,6),dark,s*.045,0,.108));add(head,cy(.004,.016,.04,5),skin,0,-.03,.125).rotation.x=Math.PI/2;
const pony=gp(head,0,.05,-.13);add(pony,cy(.045,.012,.38,6),hair,0,-.19,0);
const legs=[-1,1].map(s=>{const h=gp(pel,s*.09,-.02,0),k=gp(h,0,-.44,0);add(h,cy(.075,.058,.44),skin,0,-.22,0);add(k,cy(.058,.042,.44),jk,0,-.22,0);add(k,new T.BoxGeometry(.09,.1,.21),dark,0,-.47,.04);add(k,new T.BoxGeometry(.092,.03,.215),red,0,-.52,.04);return{h,k}});
const arms=[-1,1].map(s=>{const a=gp(pel,s*.24,.5,0),e=gp(a,0,-.3,0);add(a,cy(.06,.052,.3),jk,0,-.15,0);add(e,cy(.05,.042,.28),jk,0,-.14,0);add(e,cy(.046,.046,.04),red,0,-.26,0);add(e,new T.SphereGeometry(.042,8,6),skin,0,-.31,0);return{a,e,s}});
return {G,Y,pel,head,legs,arms,eyes,pony};}

// ===== Protagonista com LOD automático (completo perto, enxuto longe) =====
// Troca pela distância da câmera (s.dist). Histerese evita ficar piscando entre os dois.
const LOD_ON = 5.2, LOD_OFF = 4.6;     // distância (m) para entrar/sair do modelo enxuto
const LOD_SCALE = .95 * .145 / .1236;  // o LOD acompanha o tamanho do modelo completo
export function createGirl(scene){
  const full = createFullGirl(scene), L = makeLOD();
  L.G.scale.setScalar(LOD_SCALE); scene.add(L.G);
  let vis = true, useLod = false;
  const apply = () => { full.setVisible(vis && !useLod); L.G.visible = vis && useLod; };
  apply();
  function update(dt, t, s){
    useLod = vis && (s.dist || 0) > (useLod ? LOD_OFF : LOD_ON);
    apply();
    full.update(dt, t, s);                    // sempre roda: é ele que gera a pose
    if (!useLod) return;
    const p = full.pose, sp = s.speed;
    const dm = Math.max(.44*Math.cos(p.tl)+.44*Math.cos(p.tl-p.kl), .44*Math.cos(p.tr)+.44*Math.cos(p.tr-p.kr)) + .09;
    L.pel.position.y = lp(dm, .95, p.air); L.G.position.set(s.x, s.y, s.z);
    L.Y.rotation.y = full.st.face; L.pel.rotation.x = p.lean; L.head.rotation.x = -p.lean * .7;
    [0,1].forEach(i => { const a = L.legs[i], b = L.arms[i];
      a.h.rotation.x = -(i ? p.tr : p.tl); a.k.rotation.x = i ? p.kr : p.kl;
      b.a.rotation.x = -(i ? p.ar : p.al); b.a.rotation.z = b.s * .1; b.e.rotation.x = -(i ? p.er : p.el); });
    L.pony.rotation.x = .3 + sp*.07 + p.air*.4 + Math.sin(t*6)*.04*(sp+.5);
    const bt = t % 3.1, bl = bt < .2 ? 1 - .93*Math.sin(bt/.2*Math.PI) : 1;
    L.eyes.forEach(e => e.scale.y = Math.max(.07, bl));
  }
  return { holder: full.holder, pose: full.pose, st: full.st, update, shift: full.shift,
    setVisible(v){ vis = v; apply(); } };
}
