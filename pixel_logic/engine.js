'use strict';
function clues(line){const out=[];let run=0;for(const v of line){if(v)run++;else if(run){out.push(run);run=0}}if(run)out.push(run);return out}
function masks(n,c){const out=[];for(let m=0;m<(1<<n);m++){const a=Array.from({length:n},(_,i)=>(m>>i)&1);if(clues(a).join(',')===c.join(','))out.push(m)}return out}
function solve(rows,cols,limit=2,budget=40000){const n=rows.length,R=rows.map(c=>masks(n,c)),C=cols.map(c=>masks(n,c));let count=0,nodes=0,aborted=false,first=null;const stack=[];
function dfs(i,opts){if(count>=limit||aborted)return;if(++nodes>budget){aborted=true;return}if(i===n){count++;if(!first)first=stack.slice();return}for(const m of R[i]){const next=opts.map((a,j)=>a.filter(v=>((v>>i)&1)===((m>>j)&1)));if(next.some(a=>!a.length))continue;stack.push(m);dfs(i+1,next);stack.pop();if(count>=limit||aborted)return}}
dfs(0,C);return {count,aborted,solution:first?.map(m=>Array.from({length:n},(_,j)=>(m>>j)&1))||null}}
function describe(solution){const n=solution.length;return {n,solution,rows:solution.map(clues),cols:Array.from({length:n},(_,j)=>clues(solution.map(r=>r[j])))}}
function generate(n,rng=Math.random){if(![5,6,7,8].includes(n))throw Error('size');for(let t=0;t<80;t++){const density=.42+rng()*.28;const s=Array.from({length:n},()=>Array.from({length:n},()=>+(rng()<density)));const p=describe(s);if(p.rows.some(r=>!r.length)||p.cols.some(r=>!r.length)||p.rows.filter(r=>r[0]===n).length>2)continue;const r=solve(p.rows,p.cols);if(r.count===1&&!r.aborted)return p}
const order=Array.from({length:n},(_,i)=>i);for(let i=n-1;i>0;i--){const j=Math.floor(rng()*(i+1));[order[i],order[j]]=[order[j],order[i]]}
const order2=order.slice();for(let i=n-1;i>0;i--){const j=Math.floor(rng()*(i+1));[order2[i],order2[j]]=[order2[j],order2[i]]}
return describe(Array.from({length:n},(_,i)=>Array.from({length:n},(_,j)=>+(order[i]+order2[j]<n))))}
function createGame(rng=Math.random){const g={level:1,score:0,rounds:0,time:0,hints:3,used:0,puzzle:null,marks:[],done:false};
function load(){const n=Math.min(8,5+Math.floor((g.level-1)/2));g.puzzle=generate(n,rng);g.marks=Array.from({length:n},()=>Array(n).fill(0));g.time=0;g.used=0;g.done=false}
function check(){if(g.done)return true;const s=g.puzzle.solution;if(!g.marks.every((row,i)=>row.every((v,j)=>(v===1)===!!s[i][j])))return false;g.done=true;g.rounds++;const n=s.length;g.score+=n*n*40+Math.max(0,600-Math.floor(g.time)*3)+Math.max(0,300-g.used*100);return true}
function mark(i,j,v){if(g.done||!Number.isInteger(i)||!Number.isInteger(j)||!g.marks[i]||j<0||j>=g.puzzle.n||![0,1,2].includes(v))return false;g.marks[i][j]=v;check();return true}
function hint(){if(g.done||!g.hints)return null;const s=g.puzzle.solution;const wrong=[];for(let i=0;i<s.length;i++)for(let j=0;j<s.length;j++)if((g.marks[i][j]===1)!==!!s[i][j])wrong.push([i,j]);if(!wrong.length)return null;const [i,j]=wrong[Math.floor(rng()*wrong.length)];g.hints--;g.used++;mark(i,j,s[i][j]?1:2);return {i,j}}
function next(){if(!g.done)return false;g.level++;g.hints=Math.min(3,g.hints+1);load();return true}
function tick(dt){if(!g.done&&Number.isFinite(dt)&&dt>0)g.time+=dt}
load();return Object.assign(g,{mark,hint,next,tick,check})}
if(typeof module!=='undefined')module.exports={clues,solve,generate,createGame};
