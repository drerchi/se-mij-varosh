// Unpacks one deflate-raw stream. The browser does it itself where it can (off the main thread); older iPhones get the plain version below.
let own=true;try{new DecompressionStream('deflate-raw');}catch{own=false;}
export const inflate=(z,n)=>own?new Response(new Blob([z]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer().then(b=>{if(b.byteLength!==n)throw new Error(`inflate ${b.byteLength} of ${n}`);return new Uint8Array(b);}):Promise.resolve(slow(z,n));
const LB=[],LX=[],DB=[],DX=[],ORD=[16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15];
for(let i=0,b=3;i<28;i++){LX[i]=i<4?0:(i>>2)-1;LB[i]=b;b+=1<<LX[i];}LB[28]=258;LX[28]=0;for(let i=0,b=1;i<30;i++){DX[i]=i<2?0:(i>>1)-1;DB[i]=b;b+=1<<DX[i];}
// A table by 15 bits read from the low end: value<<4 | length.
function table(L){const c=new Uint16Array(16),next=new Uint16Array(16);let max=1;for(const l of L)if(l){c[l]++;if(l>max)max=l;}for(let i=1,v=0;i<16;i++){v=(v+(i>1?c[i-1]:0))<<1;next[i]=v;}
  const T=new Uint16Array(1<<max);for(let s=0;s<L.length;s++){const l=L[s];if(!l)continue;let v=next[l]++,r=0;for(let i=0;i<l;i++){r=r<<1|v&1;v>>=1;}for(;r<T.length;r+=1<<l)T[r]=s<<4|l;}return {T,m:(1<<max)-1};}
let fixed;
export function slow(z,n){
  const out=new Uint8Array(n);let p=0,h=0,k=0,o=0,last=0;
  const need=b=>{while(k<b){h|=(p<z.length?z[p++]:0)<<k;k+=8;}},bits=b=>{if(!b)return 0;need(b);const v=h&(1<<b)-1;h>>>=b;k-=b;return v;},sym=t=>{need(15);const e=t.T[h&t.m],l=e&15;h>>>=l;k-=l;return e>>4;};
  while(!last){last=bits(1);const type=bits(2);
    if(type===0){const r=k&7;h>>>=r;k-=r;const len=bits(16);bits(16);for(let i=0;i<len;i++)out[o++]=bits(8);continue;}
    let A,B;if(type===1){fixed??=[table(Array.from({length:288},(_,i)=>i<144?8:i<256?9:i<280?7:8)),table(Array(30).fill(5))];[A,B]=fixed;}
    else{const a=bits(5)+257,b=bits(5)+1,c=bits(4)+4,C=Array(19).fill(0);for(let i=0;i<c;i++)C[ORD[i]]=bits(3);const t=table(C),L=[];
      while(L.length<a+b){const s=sym(t);if(s<16)L.push(s);else{const v=s===16?L[L.length-1]:0;for(let q=s===16?3+bits(2):s===17?3+bits(3):11+bits(7);q>0;q--)L.push(v);}}A=table(L.slice(0,a));B=table(L.slice(a));}
    for(;;){const s=sym(A);if(s<256)out[o++]=s;else if(s===256)break;else{const l=LB[s-257]+bits(LX[s-257]),q=sym(B),d=DB[q]+bits(DX[q]);for(let i=0;i<l;i++,o++)out[o]=out[o-d];}}
  }
  if(o!==n)throw new Error(`inflate ${o} of ${n}`);return out;
}
