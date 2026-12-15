'use strict'
const sq=Array.from({length:11},(_,i)=>(i+1)**2%23)
function need(value,why){if(!value)throw Error(why)}
// The cyclic binary Golay generator x^11+x^9+x^7+x^6+x^5+x+1.
function witt(){
 let out=[],seen=new Set()
 for(let m=1;m<4096;m++){
   let v=0
   for(let i=0;i<12;i++)if((m>>i)&1)v^=0xae3<<i
   let S=[]
   for(let j=0;j<23;j++)if((v>>j)&1)S.push(j)
   if(S.length!==7)continue
   out.push(S)
   for(let a of S)for(let b of S)if(b<a)for(let c of S)if(c<b)for(let d of S)if(d<c){
     let k=(1<<a)|(1<<b)|(1<<c)|(1<<d)
     need(!seen.has(k),'repeated tetrad')
     seen.add(k)
   }
 }
 need(out.length===253&&seen.size===8855,'Witt parameters')
 return out
}
// Canonical four-set under translations on the two factors of Z23 x Z7.
// The optional infinity coordinate is fixed by both translations.
function keys(row){
 let A=row.map(x=>row.map(y=>y===161?161:7*((23+(y/7|0)-(x/7|0))%23)+(7+y%7-x%7)%7))
 let keys=[]
 for(let a=3;a<7;a++)for(let b=2;b<a;b++)for(let c=1;c<b;c++)for(let d=0;d<c;d++){
  let I=[a,b,c,d],lo=Infinity
  for(let i of I)if(row[i]!==161){
    let p=I.map(j=>A[i][j]).sort((a,b)=>a-b)
    lo=Math.min(lo,(p[1]*162+p[2])*162+p[3])
  }
  keys.push(lo)
 }
 return keys
}
function develop([x,y,T,U,V]){
 let out=[]
 for(let a of sq)for(let z of [1]){
  let B=[T,U,V].flatMap((s,i)=>s.map(t=>7*([0,x,y][i]*a%23)+z*t%7))
  if(B.length===6)B.push(161)
  need(new Set(B).size===7,'weight')
  out.push(B)
 }
 return out
}
function check(starters){
 let used=new Set()
 for(let seed of starters)for(let row of develop(seed)){
   need(row.every(x=>Number.isInteger(x)&&0<=x&&x<162),'range')
   for(let k of keys(row)){
     need(!used.has(k),'translated collision')
     used.add(k)
   }
 }
 return used
}


const seeds=[[1,5,[0,1,2],[0,1],[3,5]],[22,5,[0,1,5],[0,3],[5,6]],[1,11,[0,1,3],[1,4],[2,3]],[1,2,[0,1,5],[0,4],[1,2]],[22,8,[0,1,2],[1,6],[2,4]],[1,7,[0,1,3],[2,5],[4,5]],[22,20,[0,2,4],[0,3],[2,4]],[1,10,[0,1,4],[0,5],[1,4]]]
const shapes=[[5,[0,1,4],[2,7],[3,7]],[5,[0,1,4],[0,4],[2,4]],[1,[0,2,6],[2,3],[6,7]],[7,[0,1,2],[3,7],[4,5]],[2,[0,2,5],[1,8],[3,5]],[1,[0,1,6],[1,3],[2,6]],[6,[0,3,6],[1,2],[1,8]],[1,[0,1,6],[0,2],[4,8]],[3,[0,1,7],[3,8],[4,6]],[0,[0,1,4],[0,6],[5,8]],[7,[0,1,5],[0,6],[4,8]],[7,[0,2,6],[5,8],[6,7]],[6,[0,1,3],[1,5],[1,7]],[4,[0,1,2],[1,3],[2,5]],[6,[0,1,3],[0,8],[3,6]],[0,[0,2,6],[0,3],[2,4]],[6,[0,2,4],[0,7],[3,4]]]
const core=witt(),extra=seeds.flatMap(develop)
function cubic(q,i){
 const c=Array.from({length:4},()=>{let a=i%q;i=Math.floor(i/q);return a})
 // F9 represented by a + bX, X^2 = -1.
 return Array.from({length:7},(_,x)=>{
  let v=0
  for(let j=3;j>=0;j--){
   if(q===7)v=(v*x+c[j])%7
   else{
    let a=v%3,b=v/3|0,d=x%3,e=x/3|0
    v=(a*d-b*e+c[j]+9)%3+3*((a*e+b*d+(c[j]/3|0))%3)
   }
  }
  return v
 })
}
function oa(q){
 let M=Array.from({length:q**4},(_,i)=>cubic(q,i))
 for(let a=3;a<7;a++)for(let b=2;b<a;b++)for(let c=1;c<b;c++)for(let d=0;d<c;d++){
  let S=new Uint8Array(q**4)
  for(let x of M){
   let k=((x[a]*q+x[b])*q+x[c])*q+x[d]
   need(!S[k]&&k<q**4,'projection')
   S[k]=1
  }
 }
 return M
}
const A=oa(7),B=oa(9)
function base(i){
 if(i<607453)return core[i/2401|0].map((x,j)=>7*x+A[i%2401][j])
 i-=607453
 if(i<14168)return extra[i/161|0].map(x=>7*(((x/7|0)+(i%161/7|0))%23)+(x+i)%7)
 i-=14168
 return Array.from({length:7},(_,j)=>7*i+j)
}
function audit(){
 const C=Array.from({length:5},()=>new Uint32Array(162))
 C[0].fill(1)
 for(let k=1;k<=4;k++)for(let j=1;j<=161;j++)C[k][j]=C[k][j-1]+C[k-1][j-1]
 let flags=new Uint8Array(C[4][161]),n=0
 for(let i=0;i<621644;i++){
  let S=base(i).sort((a,b)=>a-b)
  need(S.length===7&&S[0]>=0&&S[6]<161&&S.every((x,j)=>Number.isInteger(x)&&(!j||x>S[j-1])),'weight')
  for(let a=3;a<7;a++)for(let b=2;b<a;b++)for(let c=1;c<b;c++)for(let d=0;d<c;d++){
   let id=C[4][S[a]]+C[3][S[b]]+C[2][S[c]]+S[d]
   need(!flags[id]&&id<flags.length,'duplicate')
   flags[id]=1;n++
  }
 }
 return n
}
function place(p){
 need(p%4===3,'field')
 for(let k=2;k*k<=p;k++)need(p%k,'prime')
 const sq=[],inv=new Int32Array(p)
 for(let i=1;i<p;i++){
  if(2*i<p)sq.push(i*i%p)
  inv[i]=i===1?1:p-Math.floor(p/i)*inv[p%i]%p
 }
 const Q=new Set(sq),used=new Set(),seen=new Set(),rows=[]
 for(let [r,t,u,v] of shapes){
  let x=r&1?1:p-1,y
  for(y=1;y<p;y++){
   if(y===x||+Q.has(y)!==((r>>1)&1)||+Q.has((y-x+p)%p)!==((r>>2)&1))continue
   let T=[],w=[0,x,y]
   for(let i=0;i<3;i++)for(let j=0;j<3;j++)if(i!==j){
    let D=(p+w[j]-w[i])%p
    if(Q.has(D))T.push(inv[D]*(w[3-i-j]+p-w[i])%p)
   }
   if(new Set(T).size!==3||T.some(z=>used.has(z)))continue
   for(let z of T)used.add(z)
   break
  }
  need(y<p,'placement')
  let W=[0,x,y],S=[t,u,v]
  for(let i=0;i<3;i++)for(let j=0;j<3;j++)if(i!==j&&Q.has((W[j]-W[i]+p)%p)){
   for(let h=0;h<9;h++){
    let z=S[i].map(a=>(a+h)%9).concat(S[j].map(a=>9+(a+h)%9))
    for(let m=0;m<(1<<z.length);m++){
     let V=z.filter((_,k)=>m>>k&1)
     if(V.length!==4)continue
     let k=V.reduce((a,b)=>a|1<<b,0)
     need(!seen.has(k),'duplicate projection')
     seen.add(k)
    }
   }
  }
  for(let h=1;h<9;h++)need(S.reduce((a,b)=>a+b.filter(v=>b.includes((v+h)%9)).length,0)<=3,'translation')
  need(S.map(a=>a.length).join()==='3,2,2'&&S.every(a=>new Set(a).size===a.length&&a.every(x=>Number.isInteger(x)&&x>=0&&x<9)),'shape')
  rows.push([W,S])
 }
 need(seen.size===11*9*17&&used.size===51,'projection count')
 return {p,rows,sq}
}
const levels=[151,1447,13007].map(place),sizes=[621644n]
for(let [i,{p}] of levels.entries())sizes.push(sizes[i]*6561n+BigInt(161*9**i+153*p*(p-1)/2))
function word(h,n){
 need(n>=0n&&n<sizes[h],'range')
 if(!h)return base(Number(n))
 if(n<sizes[h-1]*6561n)return word(h-1,n/6561n).map((x,j)=>9*x+B[Number(n%6561n)][j])
 let i=Number(n-sizes[h-1]*6561n),v=161*9**(h-1)
 if(i<v)return Array.from({length:7},(_,j)=>9*i+j)
 i-=v
 const {p,rows,sq}=levels[h-1]
 let h0=i%9,b=Math.floor(i/9)%p,a=sq[Math.floor(i/(9*p))%sq.length]
 let [W,S]=rows[Math.floor(i/(9*p*sq.length))]
 return S.flatMap((T,j)=>T.map(x=>9*((a*W[j]+b)%p)+(x+h0)%9))
}
function report(){
 need(check(seeds).size===3080,'orbits')
 for(let [h,n] of sizes.entries())for(let x of [0n,n-1n,n/2n,...(h?[sizes[h-1]*6561n-1n,sizes[h-1]*6561n,sizes[h-1]*6561n+BigInt(161*9**(h-1))]:[])]){
  let w=word(h,x)
  need(w.length===7&&new Set(w).size===7&&Math.min(...w)>=0&&Math.max(...w)<161*9**h,'boundary')
 }
 return {sizes:sizes.map(String),fourSets:audit(),last:word(3,sizes[3]-1n)}
}

if(require.main===module){
 if(process.argv[2]){
  let h=[161,1449,13041,117369,117649].indexOf(+process.argv[2])
  need(h>=0,'length')
  console.log(word(Math.min(h,3),BigInt(process.argv[3])).sort((a,b)=>a-b))
 }else{
  let data=JSON.stringify(report(),null,2)+'\n'
  console.log(data)
 }
}
module.exports={seeds,shapes,word,report}
