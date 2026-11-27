'use strict';
function createEngine(rng=Math.random,mode='marathon'){
 const shapes={I:['....','IIII','....','....'],J:['J..','JJJ','...'],L:['..L','LLL','...'],O:['OO','OO'],S:['.SS','SS.','...'],T:['.T.','TTT','...'],Z:['ZZ.','.ZZ','...']};
 const rotations={};for(const [k,s] of Object.entries(shapes)){rotations[k]=[s.map(r=>[...r])];for(let i=1;i<4;i++){const m=rotations[k][i-1];rotations[k].push(m[0].map((_,x)=>m.map(r=>r[x]).reverse()));}}
 const kicks={
 '01':[[0,0],[-1,0],[-1,1],[0,-2],[-1,-2]],'10':[[0,0],[1,0],[1,-1],[0,2],[1,2]],'12':[[0,0],[1,0],[1,-1],[0,2],[1,2]],'21':[[0,0],[-1,0],[-1,1],[0,-2],[-1,-2]],'23':[[0,0],[1,0],[1,1],[0,-2],[1,-2]],'32':[[0,0],[-1,0],[-1,-1],[0,2],[-1,2]],'30':[[0,0],[-1,0],[-1,-1],[0,2],[-1,2]],'03':[[0,0],[1,0],[1,1],[0,-2],[1,-2]]};
 const ik={'01':[[0,0],[-2,0],[1,0],[-2,-1],[1,2]],'10':[[0,0],[2,0],[-1,0],[2,1],[-1,-2]],'12':[[0,0],[-1,0],[2,0],[-1,2],[2,-1]],'21':[[0,0],[1,0],[-2,0],[1,-2],[-2,1]],'23':[[0,0],[2,0],[-1,0],[2,1],[-1,-2]],'32':[[0,0],[-2,0],[1,0],[-2,-1],[1,2]],'30':[[0,0],[1,0],[-2,0],[1,-2],[-2,1]],'03':[[0,0],[-1,0],[2,0],[-1,2],[2,-1]]};
 const blank=()=>Array(10).fill(null);
 const g={board:Array.from({length:22},blank),queue:[],piece:null,hold:null,canHold:true,score:0,lines:0,level:1,combo:-1,b2b:false,elapsed:0,gravity:0,lockTime:0,resets:0,rotated:false,ended:false,won:false,events:[],mode,pieces:0};
 function refill(){while(g.queue.length<7){const b=Object.keys(shapes);for(let i=b.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[b[i],b[j]]=[b[j],b[i]];}g.queue.push(...b);}}
 function cells(p=g.piece){return rotations[p.k][p.r].flatMap((row,y)=>row.flatMap((v,x)=>v==='.'?[]:[{x:p.x+x,y:p.y+y,k:p.k}]));}
 function fits(p){return cells(p).every(({x,y})=>x>=0&&x<10&&y>=0&&y<22&&!g.board[y][x]);}
 function finish(won=false){if(g.ended)return;g.ended=true;g.won=won;g.events.push({type:'end',won});}
 function spawn(k){refill();g.piece={k:k||g.queue.shift(),r:0,x:3+(k==='O'?1:0),y:0};if(g.piece.k==='O')g.piece.x=4;g.gravity=g.lockTime=g.resets=0;g.rotated=false;refill();if(!fits(g.piece))finish();}
 function grounded(){return !fits({...g.piece,y:g.piece.y+1});}
 function resetLock(was){if(was&&g.resets<15){g.lockTime=0;g.resets++;}}
 function move(dx){if(g.ended)return false;const was=grounded(),p={...g.piece,x:g.piece.x+dx};if(!fits(p))return false;g.piece=p;g.rotated=false;resetLock(was);return true;}
 function rotate(dir=1){if(g.ended)return false;const old=g.piece;if(old.k==='O')return false;const r=(old.r+dir+4)%4,was=grounded();for(const [x,y] of (old.k==='I'?ik:kicks)[''+old.r+r]){const p={...old,r,x:old.x+x,y:old.y-y};if(fits(p)){g.piece=p;g.rotated=true;resetLock(was);return true;}}return false;}
 function down(manual=false){if(g.ended)return false;const p={...g.piece,y:g.piece.y+1};if(!fits(p))return false;g.piece=p;if(manual)g.score++;g.lockTime=0;return true;}
 function ghost(){let p={...g.piece};while(fits({...p,y:p.y+1}))p.y++;return p;}
 function lock(){if(g.ended)return;const p=g.piece;let spin=false;if(p.k==='T'&&g.rotated){let n=0;for(const dx of [0,2])for(const dy of [0,2]){const x=p.x+dx,y=p.y+dy;if(x<0||x>=10||y<0||y>=22||g.board[y][x])n++;}spin=n>=3;}
 const placed=cells();for(const c of placed)g.board[c.y][c.x]=c.k;g.pieces++;
 const rows=[];g.board.forEach((r,y)=>{if(r.every(Boolean))rows.push(y);});const n=rows.length;
 const erased=rows.flatMap(y=>g.board[y].map((k,x)=>({x,y,k})));
 g.board=g.board.filter((_,y)=>!rows.includes(y));while(g.board.length<22)g.board.unshift(blank());
 const difficult=n>0&&(spin||n===4);let points=(spin?[400,800,1200,1600][n]||0:[0,100,300,500,800][n]||0)*g.level;
 const chain=difficult&&g.b2b;if(chain)points=Math.floor(points*1.5);
 if(n){g.combo++;points+=Math.max(0,g.combo)*50*g.level;g.b2b=difficult;g.lines+=n;const perfect=g.board.every(r=>r.every(v=>!v));if(perfect)points+=2000*g.level;g.events.push({type:'clear',n,spin,chain,combo:g.combo,perfect,points,erased});}else{g.combo=-1;if(spin)g.events.push({type:'spin',points});else g.events.push({type:'lock',placed});}
 g.score+=points;g.level=mode==='marathon'?1+Math.floor(g.lines/10):1;
 if(mode==='sprint'&&g.lines>=40){finish(true);return;}if(g.board[0].some(Boolean)||g.board[1].some(Boolean)){finish();return;}g.canHold=true;spawn();}
 function drop(){if(g.ended)return;const p=ghost();g.score+=2*(p.y-g.piece.y);g.piece=p;lock();}
 function hold(){if(g.ended||!g.canHold)return false;const k=g.piece.k,old=g.hold;g.hold=k;spawn(old);g.canHold=false;return true;}
 function tick(dt){if(g.ended)return;g.elapsed+=dt;if(mode==='ultra'&&g.elapsed>=120000){g.elapsed=120000;finish(true);return;}const interval=Math.max(55,850*Math.pow(.78,g.level-1));g.gravity+=dt;while(g.gravity>=interval){g.gravity-=interval;if(!down())break;}if(grounded()){g.lockTime+=dt;if(g.lockTime>=500)lock();}else g.lockTime=0;}
 spawn();return Object.assign(g,{cells,fits,move,rotate,down,ghost,drop,holdPiece:hold,tick});
}
