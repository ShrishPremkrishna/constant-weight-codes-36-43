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
// Canonical four-set under translations on the two factors of Z23 x Z13.
// The optional infinity coordinate is fixed by both translations.
function keys(row){
 let A=row.map(x=>row.map(y=>y===299?299:13*((23+(y/13|0)-(x/13|0))%23)+(13+y%13-x%13)%13))
 let keys=[]
 for(let a=3;a<7;a++)for(let b=2;b<a;b++)for(let c=1;c<b;c++)for(let d=0;d<c;d++){
  let I=[a,b,c,d],lo=Infinity
  for(let i of I)if(row[i]!==299){
    let p=I.map(j=>A[i][j]).sort((a,b)=>a-b)
    lo=Math.min(lo,(p[1]*300+p[2])*300+p[3])
  }
  keys.push(lo)
 }
 return keys
}
function develop([x,y,T,U,V]){
 let out=[]
 for(let a of sq)for(let z of [1,3,9]){
  let B=[T,U,V].flatMap((s,i)=>s.map(t=>13*([0,x,y][i]*a%23)+z*t%13))
  if(B.length===6)B.push(299)
  need(new Set(B).size===7,'weight')
  out.push(B)
 }
 return out
}
function check(starters){
 let used=new Set()
 for(let seed of starters)for(let row of develop(seed)){
   need(row.every(x=>Number.isInteger(x)&&0<=x&&x<300),'range')
   for(let k of keys(row)){
     need(!used.has(k),'translated collision')
     used.add(k)
   }
 }
 return used
}

const starters=[[1,11,[0,1,5],[1,4],[5,12]],
[1,5,[0,1,5],[5,8],[10,11]],
[22,6,[0,1,3],[2,12],[6,11]],
[22,6,[0,1,7],[0,1],[4,6]],
[1,15,[0,1,4],[0,5],[5,7]],
[22,19,[0,1,8],[1,5],[6,11]],
[1,2,[0,1,8],[2,9],[8,11]],
[1,21,[0,2,7],[0,5],[2,5]],
[22,10,[0,1,2],[1,6],[5,10]],
[22,1,[0,1,2],[2,9],[6,12]],
[1,15,[0,1,6],[2,11],[4,8]],
[22,15,[0,1,8],[0,9],[4,7]],
[1,6,[0,1,3],[3,5],[4,7]],
[1,20,[0,1,5],[0,2],[3,8]],
[1,20,[0,1,3],[0,12],[6,7]],
[22,9,[0,1,3],[1,3],[2,10]],
[1,11,[0,1,8],[3,6],[3,10]],
[1,18,[0,1,6],[1,12],[7,9]],
[1,14,[0,6],[11,12],[5,9]],
[1,2,[0,7],[8,12],[0,2]]]
const extra=[[0,1,2,3,5,65,91],[0,1,2,7,10,69,95],[0,1,4,7,11,141,154],[0,2,4,9,13,26,299]]
const core=witt()
function multiply(a,b,q){
 if(q!==8)return a*b%q
 let c=0
 while(b){if(b&1)c^=a;b>>=1;a<<=1;if(a&8)a^=11}
 return c
}
function poly(q,k){
 let a=[]
 for(let i=0;i<4;i++){a.push(k%q);k=Math.floor(k/q)}
 return Array.from({length:7},(_,x)=>{
   let y=0
   for(let i=3;i>=0;i--){
    let b=multiply(x,y,q)
    y=q===8?b^a[i]:(b+a[i])%q
   }
   return y
 })
}
function orthogonal(q){
 const a=Array.from({length:q**4},(_,i)=>poly(q,i))
 for(let i=3;i<7;i++)for(let j=2;j<i;j++)for(let k=1;k<j;k++)for(let l=0;l<k;l++){
   const tab=new Uint8Array(q**4)
   for(let w of a){
     let p=((w[i]*q+w[j])*q+w[k])*q+w[l]
     need(tab[p]===0,'projection')
     tab[p]=1
   }
 }
 return a
}
const graphs=core.length*13**4
const orbit=starters.flatMap(develop).concat(extra)
const baseN=graphs+orbit.length*299
function parent(index,polys){
 need(Number.isInteger(index)&&index>=0&&index<baseN,'index')
 if(index<graphs){
   let f=polys?polys[index%28561]:poly(13,index%28561)
   return core[Math.floor(index/28561)].map((x,i)=>x*13+f[i])
 }
 index-=graphs
 if(index<orbit.length*299){
   let b=Math.floor(index%299/13),c=index%13
   return orbit[Math.floor(index/299)].map(x=>x===299?299:13*((Math.floor(x/13)+b)%23)+(x%13+c)%13).sort((a,b)=>a-b)
 }
 throw Error("index")
}
function firstCheck(){
 for(let q of [7,8,13])orthogonal(q)
 const patterns=check(starters)
 need(patterns.size===starters.length*33*35,'orbit count')
 for(let S of starters){
  let [x,y,...L]=S
  need(0<x&&x<23&&0<y&&y<23&&x!==y&&L.length===3,'columns')
  for(let a of L)need(a.length<=3&&a.every(v=>v>=0&&v<13&&Number.isInteger(v)),'symbols')
 }
 for(let row of extra){
   need(new Set(row).size===7&&row.every(x=>Number.isInteger(x)&&x>=0&&x<300),'small row')
   need(new Set(row.filter(x=>x!==299).map(x=>x/13|0)).size<=3,'groups')
   for(let k of keys(row)){need(!patterns.has(k),'extra collision');patterns.add(k)}
 }
 console.log({Witt:core.length,graphs,orbits:starters.length,classes:patterns.size,words:orbit.length*299,baseN})
}
if(require.main===module)firstCheck()
module.exports={parent,poly,baseN,firstCheck}
