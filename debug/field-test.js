// Verify the signed combined free-edge mode shape + settling statistics.
const G = 180;
const MAXQ = 50;
function buildGroups(maxQ){
  const map = new Map();
  for (let m=1;m<=8;m++) for(let n=1;n<=8;n++){
    const q=m*m+n*n; if(q>maxQ) continue;
    if(!map.has(q)) map.set(q,[]); map.get(q).push([m,n]);
  }
  return [...map.entries()].sort((a,b)=>a[0]-b[0]).map(([q,modes])=>({q,modes}));
}
const groups=buildGroups(MAXQ);
const sinT=[null],cosT=[null];
for(let m=1;m<=8;m++){
  const s=new Float32Array(G),c=new Float32Array(G);
  for(let i=0;i<G;i++){const a=m*Math.PI*((i+0.5)/G);s[i]=Math.sin(a);c[i]=Math.cos(a);}
  sinT[m]=s;cosT[m]=c;
}
const A2=new Float32Array(G*G),GX=new Float32Array(G*G),GY=new Float32Array(G*G);
function computeGroup(group){
  A2.fill(0);GX.fill(0);GY.fill(0);
  const c=1/Math.sqrt(group.modes.length);
  for(const [m,n] of group.modes){
    const sm=sinT[m],cm=cosT[m],sn=sinT[n],cn=cosT[n];
    const wx=Math.PI*m*c, wy=Math.PI*n*c;
    let idx=0;
    for(let j=0;j<G;j++){const sy=sn[j],cy=cn[j];
      for(let i=0;i<G;i++,idx++){
        const sx=sm[i],cx=cm[i];
        A2[idx]+=c*cx*cy;
        GX[idx]-=wx*sx*cy;
        GY[idx]-=wy*cx*sy;
      }
    }
  }
  let mx=0; for(const v of A2){const a=Math.abs(v);if(a>mx)mx=a;}
  const inv=1/(mx||1);
  for(let k=0;k<A2.length;k++){
    const w=A2[k]*inv, wx=GX[k]*inv, wy=GY[k]*inv;
    A2[k]=w*w; GX[k]=2*w*wx; GY[k]=2*w*wy;
  }
  return mx;
}
function sample(x,y){
  let fx=x*G-0.5, fy=y*G-0.5;
  if(fx<0)fx=0; else if(fx>G-1.001)fx=G-1.001;
  if(fy<0)fy=0; else if(fy>G-1.001)fy=G-1.001;
  const i0=fx|0,j0=fy|0,tx=fx-i0,ty=fy-j0,i1=i0+1,j1=j0+1;
  const r0=j0*G,r1=j1*G,w00=(1-tx)*(1-ty),w10=tx*(1-ty),w01=(1-tx)*ty,w11=tx*ty;
  return {
    a:A2[r0+i0]*w00+A2[r0+i1]*w10+A2[r1+i0]*w01+A2[r1+i1]*w11,
    gx:GX[r0+i0]*w00+GX[r0+i1]*w10+GX[r1+i0]*w01+GX[r1+i1]*w11,
    gy:GY[r0+i0]*w00+GY[r0+i1]*w10+GY[r1+i0]*w01+GY[r1+i1]*w11,
  };
}
for(const gi of [0,1,2,5]){
  const g=groups[gi];
  computeGroup(g);
  console.log('\nq='+g.q+' modes='+JSON.stringify(g.modes));
  // ASCII 30x30 of |W| = sqrt(A2)
  const R=30;
  for(let j=0;j<R;j++){
    let row='';
    for(let i=0;i<R;i++){
      const s=sample((i+0.5)/R,(j+0.5)/R);
      const a=Math.sqrt(Math.max(0,s.a));
      row+=a<0.03?'#':a<0.15?'+':a<0.4?'.':' ';
    }
    console.log(row);
  }
  // simulate 2000 particles
  const NP=2000, ps=[];
  for(let i=0;i<NP;i++) ps.push([Math.random(),Math.random()]);
  let exc=1.35;
  for(let step=0;step<900;step++){
    const noise=0.00024+0.0049*exc;
    for(const p of ps){
      const s=sample(p[0],p[1]);
      const j=noise*(0.07+s.a);
      p[0]+=-s.gx*0.00105+(Math.random()-0.5)*j*2;
      p[1]+=-s.gy*0.00105+(Math.random()-0.5)*j*2;
      p[0]=Math.max(0.002,Math.min(0.998,p[0]));
      p[1]=Math.max(0.002,Math.min(0.998,p[1]));
    }
    exc*=0.988; if(exc<0.018)exc=0.018;
  }
  let low=0,edge=0; for(const p of ps){if(sample(p[0],p[1]).a<0.01)low++; if(p[0]<0.02||p[0]>0.98||p[1]<0.02||p[1]>0.98)edge++;}
  console.log('low-amp:',low+'/'+NP,'edge:',edge);
}
