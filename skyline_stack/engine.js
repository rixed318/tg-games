'use strict';
function makeStack(rng=Math.random){
 const W=360,BASE=164,TOL=4;
 const g={floors:[{x:98,w:BASE,color:0}],active:null,score:0,combo:0,maxCombo:0,perfects:0,stabilizers:0,level:0,ended:false,event:null,elapsed:0};
 function spawn(){const prev=g.floors[g.floors.length-1],dir=g.level%2===0?1:-1;g.active={x:dir===1?0:W-prev.w,w:prev.w,dir,speed:Math.min(390,125+g.level*5.2),color:g.level+1};}
 function tick(dt){if(g.ended)return;g.elapsed+=dt;const a=g.active,limit=W-a.w;a.x+=a.dir*a.speed*dt;while(a.x<0||a.x>limit){if(a.x<0){a.x=-a.x;a.dir=1}else{a.x=2*limit-a.x;a.dir=-1}}}
 function place(){if(g.ended)return null;const a=g.active,p=g.floors[g.floors.length-1],left=Math.max(a.x,p.x),right=Math.min(a.x+a.w,p.x+p.w),overlap=right-left;
 if(overlap<=0){g.ended=true;g.event={type:'miss',x:a.x,w:a.w};return g.event}
 const perfect=Math.abs(a.x-p.x)<=TOL;let x=left,w=overlap,bonus=0,restored=false;
 if(perfect){x=p.x;w=p.w;g.combo++;g.perfects++;g.maxCombo=Math.max(g.maxCombo,g.combo);bonus=40*g.combo;if(g.combo%3===0){g.stabilizers=Math.min(3,g.stabilizers+1);restored=true;}}
 else g.combo=0;
 const cut=perfect?null:{x:a.x<left?a.x:right,w:a.w-w};g.level++;g.score+=100+Math.floor(w)+bonus;g.floors.push({x,w,color:a.color});g.event={type:perfect?'perfect':'land',cut,restored,bonus};spawn();return g.event;
 }
 function repair(){if(g.ended||!g.stabilizers)return false;const p=g.floors[g.floors.length-1];if(p.w>=BASE-1)return false;const w=Math.min(BASE,p.w+28);p.x=Math.max(0,Math.min(W-w,p.x+(p.w-w)/2));p.w=w;g.stabilizers--;g.active.w=w;g.active.x=Math.max(0,Math.min(W-w,g.active.x));g.event={type:'repair'};return true}
 spawn();return Object.assign(g,{tick,place,repair});
}
if(typeof module!=='undefined')module.exports=makeStack;
