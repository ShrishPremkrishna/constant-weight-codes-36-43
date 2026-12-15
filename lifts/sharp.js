'use strict'
// Each starter has symbol sets in columns 0,x,y in that order.
const seeds=[[1,13,[0,1,4],[5,6],[0,1]],
[6,66,[0,1,4],[1,2],[4,5]],
[6,149,[0,1,5],[1,5],[0,2]],
[1,27,[0,1,2],[4,6],[0,5]],
[6,27,[0,2,4],[1,5],[1,2]],
[6,8,[0,1,3],[1,6],[2,4]],
[6,80,[0,1,2],[1,3],[1,2]],
[1,16,[0,2,4],[4,5],[2,5]],
[6,9,[0,1,5],[2,4],[1,4]]]
const field=()=>{
const unpack=t=>[t%7,(t/7|0)%7,(t/49|0)]
function add(x,y){let [a,b,c]=unpack(x),[d,e,f]=unpack(y);return (a+d)%7+7*((b+e)%7)+49*((c+f)%7)}
function mul(x,y){let [a,b,c]=unpack(x),[d,e,f]=unpack(y);return (a*d+2*(b*f+c*e))%7+7*((a*e+b*d+2*c*f)%7)+49*((a*f+b*e+c*d)%7)}
function pow(x,k){let y=1;for(;k;k>>=1,x=mul(x,x))if(k&1)y=mul(x,y);return y}
function sub(x,y){return add(x,mul(6,y))}
let norm=x=>pow(x,57),neg=x=>pow(x,171)===6
function orbit(t){
 let L=[]
 for(let a of [0,1,t])for(let b of [0,1,t])if(a!==b)L.push(mul(sub(1+t-a-b,a),pow(sub(b,a),341)))
 return [...new Set(L)].sort((a,b)=>a-b)
}
return {add,mul,pow,sub,norm,neg,orbit}
}
const check=(seeds,field,q=343)=>{
const {mul,sub,pow,add,norm}=field()
let check=(p,msg)=>{if(!p)throw Error(msg)}
let classes=new Set(),seen=new Set(),k22=0,k31=0,inc=0
for(let [x,y,T,U,V] of seeds){
 const p=[0,x,y],S=[T,U,V]
 check(p.every(k=>Number.isInteger(k)&&k>=0&&k<q)&&S.every(s=>new Set(s).size===s.length&&s.every(t=>Number.isInteger(t)&&t>=0&&t<7)),'points')
 check(new Set(p).size===3&&S.map(v=>v.length).join()==='3,2,2','shape')
 for(let i=0;i<3;i++)for(let j=0;j<3;j++)if(i!==j){
   const a=pow(sub(p[j],p[i]),q-2),b=sub(0,mul(a,p[i]))
   let w=add(mul(a,p[3-i-j]),b)
   check(!classes.has(w),'repeated triple shape');classes.add(w)
   let z=norm(a)
   if(pow(a,(q-1)/2)!==1)continue
   inc++
   for(let d=0;d<7;d++){
     let s=S[i].map(t=>(t*z+d)%7).concat(S[j].map(t=>7+(t*z+d)%7))
     for(let m=0;m<(1<<s.length);m++){
      let A=s.filter((_,k)=>m>>k&1)
      if(A.length!==4)continue
      let key=A.reduce((v,t)=>v|1<<t,0)
      check(!seen.has(key),'two-column collision')
      seen.add(key);if(A.filter(t=>t<7).length===2)k22++;else k31++
     }
   }
 }
 for(let d=1;d<=6;d++)check(S.reduce((h,r)=>h+r.filter(t=>r.includes((t+d)%7)).length,0)<=3,'one triple')
}
check(inc===27&&classes.size===54&&k22===441&&k31===252,'count')
let n=q*((q-1)/2)*7*9
return {n,k22,k31,inc,shapes:classes.size,quads:35*n}
}
// Canonicalize four-subsets directly under both translations.
const direct=(seeds,F)=>{
let {add,mul,sub}=F(),sq=[...new Set(Array.from({length:342},(_,j)=>mul(j+1,j+1)))],used=new Set(),total=0
if(sq.length!==171)throw Error('field')
for(let [x,y,L,M,R] of seeds)for(let a of sq){
 let aa=1
 for(let i=0;i<57;i++)aa=mul(a,aa)
 if(aa<1||aa>=7)throw Error('norm')
 let row=[L,M,R].flatMap((S,i)=>S.map(y0=>7*mul(a,[0,x,y][i])+aa*y0%7))
 if(new Set(row).size!==7)throw Error('row')
 for(let i=3;i<7;i++)for(let j=2;j<i;j++)for(let k=1;k<j;k++)for(let l=0;l<k;l++){
   let q=[row[i],row[j],row[k],row[l]]
   let u=Math.min(...q.map(z=>q.map(p=>7*sub(p/7|0,z/7|0)+(7+p%7-z%7)%7).sort((a,b)=>a-b).reduce((v,t)=>v*2401+t,0)))
   if(used.has(u))throw Error('duplicate')
   used.add(u)
 }
 total++
}
return {starters:total,quadClasses:used.size,words:total*2401,quadruples:used.size*2401}
}

// Build a field by testing that an element generates all nonzero residues.
// In the degree-five quotient, z^5 = z + c. A full period certifies a field.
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
       x=zip(x*7%q,7+c,x/2401|0)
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
function transfer(F){
 const {q,sub,mul,pow,norm}=F,base=field(),seen=new Set()
 return seeds.map(([x,y,...sets])=>{
  const X=x===1?1:sub(0,1)
  for(let Y=1;Y<q;Y++){
    if(norm(Y)!==base.norm(y)||norm(sub(Y,X))!==base.norm(base.sub(y,x)))continue
    let p=[0,X,Y],vals=new Set()
    for(let i=0;i<3;i++)for(let j=0;j<3;j++)if(i!==j)
      vals.add(mul(sub(p[3-i-j],p[i]),pow(sub(p[j],p[i]),q-2)))
    if(vals.size!==6||[...vals].some(z=>seen.has(z)))continue
    for(let z of vals)seen.add(z)
    return [X,Y,...sets]
  }
  throw Error('transfer failed')
 })
}

function main(){
 console.log({pairs:check(seeds,field),translations:direct(seeds,field)})
 for(let q of [4099,16807]){
   let F=extension(q),rows=transfer(F)
   console.log({q,c:F.c,g:F.g,columns:rows.map(r=>r.slice(0,2)),...check(rows,()=>F,q)})
 }
}
if(require.main===module)main()
module.exports={field,seeds,check,extension,transfer}
