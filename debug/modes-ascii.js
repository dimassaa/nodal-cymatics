// ASCII preview of combined free-edge mode shapes for each resonance group.
const MAXQ = 50;
const M = 8;
function buildGroups(maxQ){
  const map = new Map();
  for (let m=1;m<=M;m++) for(let n=1;n<=M;n++){
    const q=m*m+n*n; if(q>maxQ) continue;
    if(!map.has(q)) map.set(q,[]); map.get(q).push([m,n]);
  }
  return [...map.entries()].sort((a,b)=>a[0]-b[0]).map(([q,modes])=>({q,modes}));
}
const groups=buildGroups(MAXQ);
const R=44;
function renderGroup(g, mode){
  // mode: 'plus', 'alt'
  let lines=[];
  for(let j=0;j<R;j++){
    let row='';
    const y=(j+0.5)/R;
    for(let i=0;i<R;i++){
      const x=(i+0.5)/R;
      let w=0;
      for(let k=0;k<g.modes.length;k++){
        const [m,n]=g.modes[k];
        let s=(mode==='alt' && (k%2))? -1:1;
        w += s*Math.cos(m*Math.PI*x)*Math.cos(n*Math.PI*y);
      }
      w/=Math.sqrt(g.modes.length);
      const a=Math.abs(w);
      row += a<0.06?'#':a<0.2?'+':a<0.45?'.':' ';
    }
    lines.push(row);
  }
  return lines;
}
for(const g of groups){
  console.log('\nq='+g.q+' modes='+g.modes.map(m=>'('+m+')').join(' '));
  const A=renderGroup(g,'plus'), B=renderGroup(g,'alt');
  for(let j=0;j<R;j++) console.log(A[j]+'   '+B[j]);
}
