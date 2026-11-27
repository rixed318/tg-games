'use strict';
function createHex(seed=Date.now(),stage=1){
 let s=seed>>>0;function rand(){s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296}
 const W=9,H=9,N=W*H,colors=6;
 const adj=Array.from({length:N},(_,i)=>{const r=Math.floor(i/W),c=i%W;const a=[[r,c-1],[r,c+1],[r-1,c],[r+1,c],[r-1,c+(r%2?1:-1)],[r+1,c+(r%2?1:-1)]];return a.filter(([y,x])=>x>=0&&x<W&&y>=0&&y<H).map(([y,x])=>y*W+x)});
 const g={W,H,N,stage,seed,adj,board:Array.from({length:N},()=>Math.floor(rand()*colors)),owner:Array(N).fill(0),team:[-1,0,3],turn:1,round:0,passes:0,ended:false,winner:0,last:[],limit:32,counts:[N-2,1,1]};
 g.board[0]=0;g.board[N-1]=3;g.owner[0]=1;g.owner[N-1]=2;
 function candidates(a,p){return Array.from({length:colors},(_,c)=>c).filter(c=>c!==a.team[p]&&c!==a.team[3-p]);}
 function captures(a,p,c){const seen=new Set(),q=[];for(let i=0;i<N;i++)if(a.owner[i]===p)q.push(i);for(let j=0;j<q.length;j++)for(const n of adj[q[j]])if(a.owner[n]===0&&a.board[n]===c&&!seen.has(n)){seen.add(n);q.push(n);}return [...seen];}
 function apply(a,p,c){const cells=captures(a,p,c);a.team[p]=c;for(const i of cells)a.owner[i]=p;return cells;}
 function tally(a){const counts=[0,0,0];for(const o of a.owner)counts[o]++;return counts;}
 function clone(a){return {board:a.board,owner:a.owner.slice(),team:a.team.slice()};}
 function frontier(a,p){const set=new Set();for(let i=0;i<N;i++)if(a.owner[i]===p)for(const j of adj[i])if(a.owner[j]===0)set.add(j);return set.size;}
 function bestGain(a,p){return Math.max(0,...candidates(a,p).map(c=>captures(a,p,c).length))}
 function choose(){const cs=candidates(g,2);let best=-Infinity,selected=cs[0];for(const c of cs){const a=clone(g),gain=apply(a,2,c).length;let evalScore=gain+rand()*.05;
 if(stage>=2)evalScore+=frontier(a,2)*.10-bestGain(a,1)*.38;
 if(stage>=4){let worst=Infinity;for(const h of candidates(a,1)){const b=clone(a),loss=apply(b,1,h).length;worst=Math.min(worst,gain-loss+bestGain(b,2)*.6+frontier(b,2)*.12-frontier(b,1)*.08);}evalScore=worst+gain*.25+rand()*.03;}
 if(stage>=7)evalScore+=gain*.2-bestGain(a,1)*.3;
 if(evalScore>best){best=evalScore;selected=c;}}return selected;}
 function finish(){g.counts=tally(g);if(g.counts[1]>N/2||g.counts[2]>N/2||g.counts[0]===0||g.round>=g.limit||g.passes>=8){g.ended=true;g.winner=g.counts[1]===g.counts[2]?0:g.counts[1]>g.counts[2]?1:2;}}
 function move(c){if(g.ended||!Number.isInteger(c)||!candidates(g,g.turn).includes(c))return false;const p=g.turn;g.last=apply(g,p,c);g.passes=g.last.length?0:g.passes+1;if(p===2)g.round++;g.turn=3-p;finish();return true;}
 for(const p of [1,2])apply(g,p,g.team[p]);g.counts=tally(g);finish();
 return Object.assign(g,{candidates:()=>candidates(g,g.turn),preview:c=>candidates(g,g.turn).includes(c)?captures(g,g.turn,c):[],move,choose});
}
