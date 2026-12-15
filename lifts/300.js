'use strict'
const {baseN,parent,poly,firstCheck}=require('./witt')
const {check,transfer,extension}=require('./sharp')
const {F,H,R,witness,verify}=require('./sharp2401')
const {seeds}=require('./sharp')
const p=307,gen=5
function field(){
 let T=new Uint8Array(p),a=1,h=1
 for(let i=0;i<306;i++){
  if(T[a]||!a)throw Error('generator')
  T[a]=h;a=a*gen%p;h=h*3%7
 }
 if(a!==1)throw Error('cycle')
 function pow(x,k){let z=1;for(;k;k>>=1,x=x*x%p)if(k&1)z=z*x%p;return z}
 return {q:p,add:(x,y)=>(x+y)%p,sub:(x,y)=>(x+p-y)%p,mul:(x,y)=>x*y%p,norm:x=>T[x],pow}
}
const f=field(),rows=transfer(f)
const g=extension(16807),last=transfer(g)
function keep(){
 const codes=[]
 for(let j=0;j<9;j++){
  let [x,y]=rows[j]
  for(let a=1;a<p;a++)if(f.pow(a,153)===1){
    for(let b=0;b<300;b++)if((a*x+b)%p<300&&(a*y+b)%p<300)codes.push((j*p+a)*p+b)
  }
 }
 return codes
}
const kept=keep()
const A=4096n*BigInt(baseN)+300n+7n*BigInt(kept.length)
const B=2401n*A+2401n+181515600n
const C=2401n*B+16807n+8897440923n
function line(S,a,b,c,f,scale,m){
 let [x,y,...L]=S
 let out=L.flatMap((s,j)=>s.map(v=>m*f.add(f.mul(a,[0,x,y][j]),b)+(v*scale+c)%7))
 return out.sort((x,y)=>x-y)
}
function word(n,i){
 if(i<0n)throw Error('negative index')
 if(n===300)return parent(Number(i))
 const [prev,q,N,full]=n===2401?[300,8,BigInt(baseN),300]:n===16807?[2401,7,A,2401]:n===117649?[16807,7,B,16807]:[]
 if(!prev)throw Error('length')
 let d=BigInt(q**4)
 if(i<N*d){
  let f=poly(q,Number(i%d))
  return word(prev,i/d).map((x,j)=>q*x+f[j])
 }
 let t=Number(i-N*d)
 if(t<full)return Array.from({length:7},(_,j)=>t*q+j)
 t-=full
 let c=t%7;t=Math.floor(t/7)
 if(n===2401){
   let code=kept[t],b=code%p,a=Math.floor(code/p)%p,j=Math.floor(code/(p*p))
   return line(rows[j],a,b,c,f,f.norm(a),8)
 }
 if(n===16807){
   let b=t%2401;t=Math.floor(t/2401)
   let k=t%75;t=Math.floor(t/75)
   let j=Math.floor(t/16),r=t%16
   return line([F.mul(seeds[j][0],R[r]),witness[j][r],...seeds[j].slice(2)],H[k],b,c,F,[1,2,4][k%3],7)
 }
 let b=t%16807;t=Math.floor(t/16807)
 let a=g.pow(g.g,2*(t%8403)),j=Math.floor(t/8403)
 return line(last[j],a,b,c,g,g.norm(a),7)
}
const totals={300:BigInt(baseN),2401:A,16807:B,117649:C}
function support(n,i){
 if(!(n in totals)||i<0n||i>=totals[n])throw Error('range')
 let S=word(n,i)
 if(S.length!==7||S.some((x,j)=>!Number.isInteger(x)||x<0||x>=n||j&&x<=S[j-1]))throw Error('weight')
 return S
}
function certify(){
 firstCheck()
 let q307=check(rows,()=>f,p),q2401=verify(witness),q16807=check(last,()=>g,16807)
 if(q2401.words!==181515600||q16807.n!==8897440923)throw Error('size')
 for(let [n,N] of Object.entries(totals))for(let j=0n;j<=100n;j++)support(+n,(N-1n)*j/100n)
 for(let [n,i] of [[2401,4096n*BigInt(baseN)],[16807,2401n*A],[117649,2401n*B]]){
   for(let t of [i-1n,i,i+BigInt(n===2401?300:n/7)])support(n,t)
 }
 return {baseN,retained:7*kept.length,q307,q2401,q16807,totals:Object.fromEntries(Object.entries(totals).map(([n,v])=>[n,String(v)]))}
}
if(require.main===module)console.log(process.argv[2]?support(+process.argv[2],BigInt(process.argv[3])):certify())
module.exports={support,certify}
