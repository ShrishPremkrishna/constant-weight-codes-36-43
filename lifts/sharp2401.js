'use strict'
const {seeds,field}=require('./sharp')
function extension(q){
 const zip=(x,y,a)=>{
   let s=0
   for(let i=1;i<q;i*=7)s+=i*((x%7+a*(y%7))%7),x=x/7|0,y=y/7|0
   return s
 }
 for(let c=1;c<7;c++){
   const add=q===4099?(x,y)=>(x+y)%q:(x,y)=>zip(x,y,1)
   const sub=q===4099?(x,y)=>(x+q-y)%q:(x,y)=>zip(x,y,6)
   const mul=q===4099?(x,y)=>x*y%q:(x,y)=>{
     let s=0
     while(y){
       s=zip(s,x,y%7)
       y=y/7|0
       x=zip(x*7%q,7+c,x/343|0)
     }
     return s
   }
   function pow(x,n){let r=1;for(;n;n>>=1,x=mul(x,x))if(n&1)r=mul(r,x);return r}
   for(let g=2;g<50;g++){
     let tab=new Uint8Array(q),a=1,z=1,i=0
     while(a&&!tab[a]){tab[a]=z;z=z*3%7;a=mul(a,g);i++}
     if(i===q-1&&a===1)return {q,c,g,add,sub,mul,pow,norm:x=>tab[x]}
   }
 }
 throw Error('field search failed')
}

const F=extension(2401),{pow,sub,add,mul,g}=F
const H=Array.from({length:75},(_,i)=>pow(g,32*i)),R=Array.from({length:16},(_,i)=>pow(g,i))
const orient=[],factor=[],color=[],inv=[]
for(let i=0;i<16;i++)for(let j=0;j<75;j++)for(let d of [1,6]){
 let z=mul(d,mul(R[i],H[j]))
 if(orient[z])throw Error('cosets')
 orient[z]=d
 color[z]=i
 factor[z]=d*[1,2,4][j%3]%7
 inv[z]=H[(75-j)%75]
}
function shape(x,y){
 let p=[0,x,y],seen=[]
 for(let i=0;i<3;i++)for(let j=0;j<3;j++)if(i!==j){
  let u=sub(p[j],p[i]),v=sub(p[3-i-j],p[i])
  if(orient[u]===1)seen.push(color[u]*2401+mul(inv[u],v))
 }
 return new Set(seen).size===3?Math.min(...seen):-1
}
function solve(){
 let B=field(),taken=new Set([-1]),answer=[]
 for(let [x,y,T,U,V] of seeds){
  let rows=R.map(r=>{
   let X=mul(r,x),A=[]
   for(let Y=1;Y<2401;Y++){
    if(factor[Y]!==B.norm(y)||factor[sub(Y,X)]!==B.norm(B.sub(y,x)))continue
    let s=shape(X,Y)
    if(!taken.has(s))A.push([color[Y],color[sub(Y,X)],s,Y])
   }
   return A
  })
  let found=[],nodes=0
  function go(i,a,b){
   if(i===16)return true
   if(++nodes>1000000)return false
   for(let [j,k,s,Y] of rows[i]){
    if((a>>j&1)||(b>>k&1)||taken.has(s))continue
    found.push(Y);taken.add(s)
    if(go(i+1,a|1<<j,b|1<<k))return true
    found.pop();taken.delete(s)
   }
   return false
  }
  if(!go(0,0,0))throw Error('no matching '+answer.length+' '+nodes)
  answer.push(found)
 }
 return answer
}

const witness=[[47,7,26,94,61,53,79,104,191,96,859,447,1156,465,1763,2159],
[45,31,36,38,2,32,142,12,14,150,253,431,1174,2368,887,1425],
[12,85,142,2,32,64,109,194,36,136,193,1087,2390,1448,768,1621],
[32,12,2,31,36,62,63,505,142,193,353,2234,590,14,583,1852],
[14,12,115,45,63,150,32,160,62,435,1036,1448,611,631,193,615],
[24,44,5,25,20,238,182,35,57,206,102,215,1075,1532,591,948],
[83,11,49,44,102,60,93,290,503,65,650,1879,1290,1362,1061,257],
[60,57,66,209,83,44,25,356,608,11,134,886,587,2069,2118,831],
[18,232,35,66,82,5,11,78,221,83,689,322,1262,953,133,892]]
function verify(W){
 // Check the four-sets modulo the entire translation group, without using
 // the color decomposition, shape, or triple-matching conditions.
 const seen=new Set()
 let n=0
 if(W.length!==9||g!==16||F.c!==3)throw Error('parameters')
 for(let j=0;j<9;j++)for(let i=0;i<16;i++)for(let k=0;k<75;k++){
   let [x,,T,U,V]=seeds[j],Y=W[j][i],a=H[k],m=[1,2,4][k%3]
   if(!Number.isInteger(Y)||Y<1||Y>=2401)throw Error('point')
   let P=[0,mul(x,R[i]),Y].map(z=>mul(a,z))
   let A=[T,U,V].flatMap((s,l)=>s.map(y=>7*P[l]+y*m%7))
   if(new Set(A).size!==7||new Set(P).size!==3)throw Error('support')
   // Fix one anchor in the four-set. Its image is zero, so the
   // remaining three entries can be packed safely in 43 bits.
   let D=A.map(x=>A.map(y=>7*sub(y/7|0,x/7|0)+(7+y%7-x%7)%7))
   for(let u=3;u<7;u++)for(let v=2;v<u;v++)for(let w=1;w<v;w++)for(let z=0;z<w;z++){
     let I=[u,v,w,z],key=Infinity
     for(let h of I){
       let s=I.map(l=>D[h][l]).sort((a,b)=>a-b)
       key=Math.min(key,(s[1]*16807+s[2])*16807+s[3])
     }
     if(seen.has(key))throw Error('repeated four-set')
     seen.add(key)
   }
   n++
 }
 if(n*16807!==63*2401*1200||seen.size!==n*35)throw Error('count')
 return {n,keys:seen.size,words:n*16807,quads:seen.size*16807}
}
if(require.main===module){
 if(JSON.stringify(solve())!==JSON.stringify(witness))throw Error('replay')
 console.log(verify(witness))
}
module.exports={F,witness,H,R,verify}
