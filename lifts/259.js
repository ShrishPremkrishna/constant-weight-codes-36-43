'use strict'
// Supplemental block for the parity construction at v = 37.
const S37=[[2,16,[0,1,4],[0,4],[3,5]],
[36,7,[0,1,4],[1,5],[0,1]],
[1,29,[0,2,3],[1,2],[1,4]],
[35,5,[0,2,3],[2,5],[3,6]],
[1,16,[0,1,2],[1,4],[2,3]],
[2,20,[0,1,2],[4,5],[1,3]],
[36,5,[0,1,2],[3,6],[1,2]],
[36,17,[0,1,2],[2,4],[0,4]],
[36,28,[0,2,4],[0,4],[1,6]],
[1,4,[0,1,4],[2,6],[4,6]],
[35,24,[0,1,4],[4,6],[3,6]],
[1,7,[0,1,3],[0,4],[1,3]],
[35,19,[0,1,3],[1,3],[2,4]],
[36,21,[0,1,3],[2,3],[4,5]],
[2,35,[0,1,3],[2,3],[0,6]],
[35,1,[0,2,4],[4,5],[4,6]],
[36,32,[0,2,4],[2,3],[4,6]],
[2,29,[0,2,4],[2,3],[0,5]]]
function must(x){if(!x)throw Error('certificate failed')}
function block(q,S){
 let a=1,v=1,P=[],powers=[]
 for(let i=0;i<q-1;i++){
  powers.push(a)
  if(!(i%4))P.push([a,1])
  a=a*2%q
  v=v*3%7
 }
 must(a===1&&new Set(powers).size===q-1)
 let n=7*q,c2=[],c3=[],c4=[]
 for(let i=0;i<=n;i++){
   c2.push(i*(i-1)/2);c3.push(c2[i]*(i-2)/3);c4.push(c3[i]*(i-3)/4)
 }
 let used=new Uint32Array(Math.ceil(c4[n]/32)),words=0,quads=0
 for(let [x,y,T,U,V] of S){
   must(new Set([0,x,y]).size===3&&[T.length,U.length,V.length].join()==='3,2,2')
   must([x,y].every(z=>Number.isInteger(z)&&z>=0&&z<q))
   must([...T,...U,...V].every(z=>Number.isInteger(z)&&z>=0&&z<7))
   for(let [m,r] of P)for(let b=0;b<q;b++)for(let d=0;d<7;d++){
     let B=[T,U,V].flatMap((W,i)=>W.map(z=>7*((m*[0,x,y][i]+b)%q)+(r*z+d)%7)).sort((a,b)=>a-b)
     must(new Set(B).size===7);words++
     for(let i=3;i<7;i++)for(let j=2;j<i;j++)for(let k=1;k<j;k++)for(let l=0;l<k;l++){
       let id=c4[B[i]]+c3[B[j]]+c2[B[k]]+B[l]
       must(!(used[id>>>5]&(1<<(id&31))))
       used[id>>>5]|=1<<(id&31);quads++
     }
   }
 }
 must(words===63*q*(q-1)/2&&quads===35*words)
 return {q,words,quads}
}

if(require.main===module){
 console.log(block(37,S37))
}
