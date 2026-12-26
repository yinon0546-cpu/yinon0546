// קלפי DOGGO: מנוע חוקים לשני שחקנים. צבעים 0-3; סוגים: n מספר, p2 +2, st עצור, rv שינוי כיוון, pl פלוס, rn רצף, wc שינוי צבע, wr רצף צבעוני
const TK=(()=>{
  const rnd=n=>Math.floor(Math.random()*n),shuf=a=>{for(let i=a.length;--i>0;){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
  function deck(){const d=[];let id=0;const add=(k,c,n)=>d.push({id:id++,k,c,n});for(let c=0;c<4;c++)for(let r=0;r<2;r++){for(const n of[1,3,4,5,6,7,8,9])add('n',c,n);for(const k of['p2','st','rv','pl','rn'])add(k,c)}for(let i=0;i<4;i++)add('wc',-1);for(let i=0;i<2;i++)add('wr',-1);return shuf(d)}
  function start(mode,level){const d=deck(),h=[d.splice(0,8),d.splice(0,8)],i=d.findIndex(c=>c.k==='n'),t=d.splice(i,1)[0];return{deck:d,pile:[t],hands:h,turn:0,color:t.c,draw:0,run:false,plus:false,mode,level,over:-1}}
  const top=g=>g.pile[g.pile.length-1],wild=c=>c.k==='wc'||c.k==='wr';
  function can(g,c){const t=top(g);if(g.draw)return c.k==='p2';if(g.run)return c.c===g.color;if(wild(c))return true;return c.c===g.color||(c.k==='n'?t.k==='n'&&t.n===c.n:c.k===t.k)}
  const legal=(g,p=g.turn)=>g.hands[p].filter(c=>can(g,c));
  function take(g,p,n){const got=[];for(let i=0;i<n;i++){if(!g.deck.length){const t=g.pile.pop();g.deck=shuf(g.pile);g.pile=[t]}if(!g.deck.length)break;const c=g.deck.pop();g.hands[p].push(c);got.push(c)}return got}
  const pass=g=>{g.turn=1-g.turn;g.plus=false};
  function effect(g,c){g.plus=false;if(c.k==='p2'){g.draw+=2;pass(g)}else if(c.k==='st'||c.k==='rv'){}else if(c.k==='pl')g.plus=true;else pass(g)}
  function win(g,p){if(!g.hands[p].length){g.run=false;g.over=p;return true}return false}
  function play(g,id,col){const p=g.turn,h=g.hands[p],i=h.findIndex(c=>c.id===id),c=h[i];if(!c||!can(g,c)||(wild(c)&&!(col>=0)))return false;h.splice(i,1);g.pile.push(c);g.color=wild(c)?+col:c.c;
    if(!h.length&&c.k==='pl'){take(g,p,1);g.run=false;pass(g);return true}
    if(win(g,p))return true;
    if(g.run)return true;if(c.k==='rn'||c.k==='wr'){g.run=true;g.first=c.id;g.plus=false;return true}effect(g,c);return true}
  function close(g){if(!g.run)return false;g.run=false;const c=top(g);if(c.k==='rn'||c.k==='wr')pass(g);else effect(g,c);return true}
  function draw(g){if(g.run)return[];const n=g.draw||1,p=g.turn,got=take(g,p,n);g.draw=0;pass(g);return got}
  function think(g){const p=g.turn,h=g.hands[p],L=legal(g),hard=g.level==='hard',cnt=[0,0,0,0];h.forEach(c=>c.c>=0&&cnt[c.c]++);const best=cnt.indexOf(Math.max(...cnt)),W=c=>({n:1,rv:3,st:3,pl:2,p2:4,rn:0,wc:-3,wr:0})[c.k];
    if(g.run){if(!L.length)return{t:'close'};const o=L.sort((a,b)=>({n:0,rn:0,pl:1,rv:2,st:3,p2:4})[a.k]-({n:0,rn:0,pl:1,rv:2,st:3,p2:4})[b.k]);return{t:'play',id:o[0].id}}
    if(!L.length)return{t:'draw'};if(!hard)return{t:'play',id:L[rnd(L.length)].id,col:cnt[best]?best:rnd(4)};
    const opp=g.hands[1-p].length,sc=c=>{let s=W(c);if(c.k==='rn')s=cnt[c.c]>1?4+cnt[c.c]*2:-1;if(c.k==='wr')s=cnt[best]>1?3+cnt[best]*2:-2;if(c.k==='p2'&&opp<4)s+=5;if((c.k==='st'||c.k==='rv')&&h.length>1&&cnt[c.c]<2)s-=2;if(c.k==='pl'&&cnt[c.c]<2)s-=5;if(c.k==='n')s+=cnt[c.c]*.4;return s};
    const c=L.sort((a,b)=>sc(b)-sc(a))[0];return{t:'play',id:c.id,col:best}}
  return{start,can,legal,play,close,draw,think,top,wild};
})();
if(typeof module!=='undefined')module.exports=TK;
