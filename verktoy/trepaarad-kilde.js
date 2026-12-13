// Kilde for spillet i trepaarad/index.html.
// Ikke rediger skriptet i index.html direkte: endre her og kjør  sh verktoy/bygg-trepaarad.sh
// Bygget gjøres om til gammel JavaScript (ES5), så spillet virker på eldre iPader.
(function(){
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const COL=['#2f6fe4','#e8434b'];
const ICON={
esel:`<path d="M24 58 Q10 60 12 76" stroke="#7d7d88" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="12" cy="78" r="4" fill="#555"/><rect x="28" y="66" width="7" height="24" rx="3" fill="#7d7d88"/><rect x="38" y="68" width="7" height="22" rx="3" fill="#8a8a96"/><rect x="56" y="68" width="7" height="22" rx="3" fill="#8a8a96"/><rect x="64" y="66" width="7" height="24" rx="3" fill="#7d7d88"/><ellipse cx="48" cy="58" rx="27" ry="16" fill="#9a9aa6"/><path d="M62 54 L72 30" stroke="#9a9aa6" stroke-width="14" stroke-linecap="round"/><path d="M60 44 L68 24" stroke="#555" stroke-width="4" stroke-linecap="round"/><ellipse cx="70" cy="8" rx="4" ry="13" fill="#9a9aa6" transform="rotate(-12 70 8)"/><ellipse cx="80" cy="9" rx="4" ry="13" fill="#9a9aa6" transform="rotate(14 80 9)"/><ellipse cx="80" cy="30" rx="13" ry="10" fill="#9a9aa6"/><ellipse cx="89" cy="35" rx="8" ry="7" fill="#e0dbd2"/><circle cx="77" cy="26" r="2.4" fill="#222"/><circle cx="92" cy="34" r="1.3" fill="#555"/>`,
bil:`<path d="M24 48 Q30 26 48 26 L62 26 Q74 26 82 48Z" fill="#ff4d4d"/><rect x="6" y="46" width="88" height="26" rx="11" fill="#ff4d4d"/><path d="M31 46 Q35 32 47 32 L47 46Z" fill="#cdefff"/><path d="M52 46 L52 32 L61 32 Q71 32 76 46Z" fill="#cdefff"/><circle cx="90" cy="56" r="3.5" fill="#ffe066"/><rect x="40" y="54" width="10" height="3" rx="1.5" fill="#b3262b"/><circle cx="28" cy="74" r="11" fill="#222"/><circle cx="28" cy="74" r="4.5" fill="#ccc"/><circle cx="72" cy="74" r="11" fill="#222"/><circle cx="72" cy="74" r="4.5" fill="#ccc"/>`,
dino:`<path d="M26 60 Q8 64 3 80 Q18 72 32 70Z" fill="#3fae5c"/><rect x="33" y="70" width="10" height="18" rx="4" fill="#3fae5c"/><rect x="52" y="70" width="10" height="18" rx="4" fill="#3fae5c"/><polygon points="26,50 31,38 37,48" fill="#f7a62b"/><polygon points="36,46 42,33 48,44" fill="#f7a62b"/><polygon points="47,45 53,33 58,46" fill="#f7a62b"/><ellipse cx="45" cy="62" rx="24" ry="16" fill="#4cc36b"/><ellipse cx="47" cy="67" rx="15" ry="8" fill="#a8eab6"/><path d="M58 54 Q62 30 76 26 Q94 24 94 36 Q94 46 78 46 L68 58Z" fill="#4cc36b"/><circle cx="80" cy="33" r="3" fill="#fff"/><circle cx="81" cy="33" r="1.6" fill="#222"/><path d="M80 42 Q86 44 91 40" stroke="#1f6b33" stroke-width="2" fill="none" stroke-linecap="round"/>`,
katt:`<polygon points="20,44 26,8 46,30" fill="#ff9f43"/><polygon points="80,44 74,8 54,30" fill="#ff9f43"/><polygon points="26,36 29,18 40,30" fill="#ffc9a8"/><polygon points="74,36 71,18 60,30" fill="#ffc9a8"/><circle cx="50" cy="56" r="32" fill="#ff9f43"/><path d="M40 28 L42 38 M50 26 L50 37 M60 28 L58 38" stroke="#d9711a" stroke-width="4" stroke-linecap="round"/><ellipse cx="38" cy="52" rx="5" ry="7" fill="#5fd068"/><ellipse cx="62" cy="52" rx="5" ry="7" fill="#5fd068"/><ellipse cx="38" cy="53" rx="2" ry="5" fill="#222"/><ellipse cx="62" cy="53" rx="2" ry="5" fill="#222"/><polygon points="45,63 55,63 50,69" fill="#ff6b9a"/><path d="M50 69 Q46 75 42 72 M50 69 Q54 75 58 72" stroke="#7a3a12" stroke-width="2" fill="none"/><path d="M14 62 L34 65 M14 70 L34 68 M86 62 L66 65 M86 70 L66 68" stroke="#7a3a12" stroke-width="1.6"/>`,
rakett:`<path d="M40 70 Q50 98 60 70Z" fill="#ff9f1c"/><path d="M44 70 Q50 88 56 70Z" fill="#ffe066"/><polygon points="32,52 18,74 34,70" fill="#e8434b"/><polygon points="68,52 82,74 66,70" fill="#e8434b"/><path d="M50 4 Q74 28 68 72 L32 72 Q26 28 50 4Z" fill="#f4f4f8" stroke="#5a5a78" stroke-width="2.5"/><path d="M50 4 Q60 13 64 22 L36 22 Q40 13 50 4Z" fill="#e8434b"/><circle cx="50" cy="40" r="10" fill="#4cc9f0" stroke="#5a5a78" stroke-width="3"/><circle cx="46" cy="37" r="3" fill="#fff" opacity=".8"/>`,
pizza:`<path d="M50 94 L10 16 Q50 2 90 16Z" fill="#ffd166"/><path d="M10 16 Q50 2 90 16" stroke="#d08c3e" stroke-width="9" fill="none" stroke-linecap="round"/><circle cx="40" cy="34" r="7" fill="#e8434b"/><circle cx="62" cy="38" r="7" fill="#e8434b"/><circle cx="50" cy="60" r="6" fill="#e8434b"/><circle cx="30" cy="22" r="1" fill="#fff"/><ellipse cx="54" cy="24" rx="4" ry="2" fill="#3fae5c" transform="rotate(30 54 24)"/><ellipse cx="44" cy="48" rx="4" ry="2" fill="#3fae5c" transform="rotate(-20 44 48)"/><circle cx="58" cy="52" r="2.5" fill="#333"/>`
};
const PIECES=[['esel','Esel'],['bil','Bil'],['dino','Dinosaur'],['katt','Katt'],['rakett','Rakett'],['pizza','Pizza'],['x','Kryss'],['o','Ring'],['L','L'],['M','M'],['V','V'],['K','K'],['Ø','Ø'],['G','G']];
const PIDS=PIECES.map(p=>p[0]);
function pieceSVG(id,col){
  const inner=ICON[id]||(id==='x'?`<path d="M22 22L78 78M78 22L22 78" stroke="${col}" stroke-width="15" stroke-linecap="round"/>`:id==='o'?`<circle cx="50" cy="50" r="30" fill="none" stroke="${col}" stroke-width="14"/>`:`<text x="50" y="75" text-anchor="middle" font-size="80" font-weight="700" font-family="Fredoka,sans-serif" fill="${col}">${id}</text>`);
  return `<svg viewBox="0 0 100 100" aria-hidden="true">${inner}</svg>`;
}
const MOUTH={smile:['M32 44 Q40 51 48 44','none'],open:['M32 43 Q40 57 48 43Z','#7a2e2e'],frown:['M32 50 Q40 43 48 50','none'],angry:['M31 48 L35 45 L40 48 L45 45 L49 48','none']};
function figSVG(kind,shirt,hair){
  if(kind==='robot') return `<svg class="fig" viewBox="0 0 80 150"><g class="all">
  <g class="arm armB"><rect x="14" y="60" width="9" height="36" rx="4" fill="#8794a8"/><circle class="handB" cx="18.5" cy="97" r="6" fill="#5c6a80"/></g>
  <rect x="29" y="102" width="9" height="38" rx="3" fill="#5c6a80"/><rect x="42" y="102" width="9" height="38" rx="3" fill="#5c6a80"/>
  <rect x="25" y="138" width="16" height="7" rx="3" fill="#333"/><rect x="40" y="138" width="16" height="7" rx="3" fill="#333"/>
  <rect x="21" y="56" width="38" height="50" rx="8" fill="#a8b6c9"/><rect x="29" y="66" width="22" height="16" rx="3" fill="#2b3550"/><circle cx="34" cy="74" r="3" fill="#ffc93c" class="ant"/><circle cx="44" cy="74" r="3" fill="#4cc36b"/>
  <g class="head"><line x1="40" y1="4" x2="40" y2="14" stroke="#5c6a80" stroke-width="3"/><circle class="ant" cx="40" cy="4" r="4" fill="#e8434b"/>
  <rect class="skin" x="19" y="13" width="42" height="40" rx="9" fill="#c8d2de"/><rect x="24" y="22" width="32" height="26" rx="6" fill="#2b3550"/>
  <circle cx="33" cy="32" r="4" fill="#7ff0ff"/><circle cx="47" cy="32" r="4" fill="#7ff0ff"/>
  <path class="brow" d="M28 25 L37 28 M52 25 L43 28" stroke="#ff5a5f" stroke-width="2.5"/>
  <path class="mouth" d="${MOUTH.smile[0]}" fill="none" stroke="#7ff0ff" stroke-width="2.5" stroke-linecap="round"/></g>
  <g class="arm armF"><rect x="57" y="60" width="9" height="36" rx="4" fill="#8794a8"/><circle class="hand" cx="61.5" cy="97" r="6" fill="#5c6a80"/></g></g></svg>`;
  const hairP=`<path d="M19 36 Q17 12 40 12 Q63 12 61 36 Q56 22 40 21 Q25 22 19 36Z" fill="${hair}"/>`+(kind==='b'?`<circle cx="17" cy="40" r="7" fill="${hair}"/><circle cx="63" cy="40" r="7" fill="${hair}"/>`:'');
  return `<svg class="fig" viewBox="0 0 80 150"><g class="all">
  <g class="arm armB"><rect x="14" y="60" width="10" height="36" rx="5" fill="${shirt}"/><circle cx="19" cy="97" r="5.5" fill="#f5c6a0"/></g>
  <rect x="30" y="100" width="9" height="40" rx="4" fill="#3b4a6b"/><rect x="42" y="100" width="9" height="40" rx="4" fill="#3b4a6b"/>
  <ellipse cx="33" cy="142" rx="8" ry="4" fill="#222"/><ellipse cx="48" cy="142" rx="8" ry="4" fill="#222"/>
  <rect x="22" y="56" width="37" height="50" rx="13" fill="${shirt}"/><circle cx="40" cy="74" r="5" fill="#fff" opacity=".5"/>
  <g class="head"><circle class="skin" cx="40" cy="34" r="20" fill="#f5c6a0"/>${hairP}
  <circle cx="33" cy="32" r="2.7" fill="#222"/><circle cx="47" cy="32" r="2.7" fill="#222"/>
  <circle class="cheek" cx="28" cy="40" r="3.6" fill="#ff8f9a" opacity=".6"/><circle class="cheek" cx="52" cy="40" r="3.6" fill="#ff8f9a" opacity=".6"/>
  <path class="brow" d="M28 25 L37 28 M52 25 L43 28" stroke="#222" stroke-width="2.6" stroke-linecap="round"/>
  <path class="mouth" d="${MOUTH.smile[0]}" fill="none" stroke="#7a2e2e" stroke-width="2.5" stroke-linecap="round"/></g>
  <g class="arm armF"><rect x="56" y="60" width="10" height="36" rx="5" fill="${shirt}"/><circle class="hand" cx="61" cy="97" r="5.5" fill="#f5c6a0"/></g></g></svg>`;
}
$('#logo').innerHTML=pieceSVG('esel')+pieceSVG('dino')+pieceSVG('bil');

/* ---------- settings ---------- */
let S={who:'',mode:'cpu',n:3,theme:'bord',lvl:'mid',p:[{name:'',piece:'esel'},{name:'',piece:'dino'}],sound:true};
try{const s=JSON.parse(localStorage.getItem('lr-trepa')||'null');if(s)S=Object.assign(S,s)}catch(e){}
const save=()=>{try{localStorage.setItem('lr-trepa',JSON.stringify(S))}catch(e){}};
function renderPicks(){
  for(const w of [0,1]){
    $('#pk'+w).innerHTML=PIECES.map(([id,lbl])=>`<button class="pick" data-w="${w}" data-p="${id}" aria-label="${lbl}" aria-pressed="${S.p[w].piece===id}" ${S.mode!=='online'&&S.p[w^1].piece===id?'disabled':''}>${pieceSVG(id,COL[w])}</button>`).join('');
  }
}
function renderMenu(){
  $$('.mode').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===S.mode));
  $$('[data-n]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.n===S.n));
  $$('[data-t]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.t===S.theme));
  $('#qCpu').hidden=S.mode!=='cpu';$('#qLocal').hidden=S.mode!=='local';$('#qOn').hidden=S.mode!=='online';
  $('#pl1').hidden=S.mode==='online';
  $('#n1').hidden=S.mode==='cpu';
  $('#n0').hidden=S.mode==='online';
  $('#p1t').textContent=S.mode==='cpu'?'Roboten':'Spiller 2';
  $('#onNote').textContent=$('#onNote').dataset.t||($('#onNote').dataset.t=$('#onNote').textContent);
  $('#n0').value=S.p[0].name;$('#n1').value=S.p[1].name;
  renderPicks();
}
$('#menu').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.go){if(b.dataset.go!=='local'){S.mode='cpu';S.lvl=b.dataset.go}else S.mode='local';save();return go()}
  if(b.dataset.gowho){S.mode='online';S.who=b.dataset.gowho;save();return seek()}
  if(b.dataset.m)S.mode=b.dataset.m;
  else if(b.dataset.n)S.n=+b.dataset.n;
  else if(b.dataset.t)S.theme=b.dataset.t;
  else if(b.dataset.p){S.p[+b.dataset.w].piece=b.dataset.p;beep(b.dataset.p)}
  else return;
  save();renderMenu();
});
for(const w of [0,1])$('#n'+w).addEventListener('input',e=>{S.p[w].name=e.target.value.slice(0,14);save()});

/* ---------- sound ---------- */
let AC=null;
function tone(f1,f2,d,type,at){if(!S.sound)return;try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();const t=AC.currentTime+at,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f1,t);o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(.09,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(AC.destination);o.start(t);o.stop(t+d+.02)}catch(e){}}
const SFX={esel:[[950,900,.16,'triangle',0],[420,360,.3,'triangle',.2]],bil:[[440,440,.1,'square',0],[440,440,.12,'square',.16]],dino:[[170,60,.5,'sawtooth',0]],katt:[[500,850,.15,'sine',0],[850,450,.28,'sine',.15]],rakett:[[150,1400,.45,'sawtooth',0]],pizza:[[660,990,.12,'sine',0],[990,1320,.1,'sine',.12]]};
const beep=id=>(SFX[id]||[[600,760,.1,'sine',0]]).forEach(a=>tone(...a));
const fanfare=()=>[523,659,784,1046].forEach((f,i)=>tone(f,f,.18,'triangle',i*.12));
const grr=()=>{tone(120,60,.6,'sawtooth',0);tone(90,50,.5,'square',.5)};

/* ---------- game ---------- */
let G=null; // game state
const sides=[$('#s0'),$('#s1')], board=$('#board');
function mkLines(n,k){const L=[];for(let r=0;r<n;r++)for(let c=0;c<n;c++)for(const[dr,dc]of[[0,1],[1,0],[1,1],[1,-1]]){const er=r+dr*(k-1),ec=c+dc*(k-1);if(er<0||er>=n||ec<0||ec>=n)continue;const l=[];for(let i=0;i<k;i++)l.push((r+dr*i)*n+c+dc*i);L.push(l)}return L}
function winner(b){for(const l of G.lines){const v=b[l[0]];if(v!=null&&l.every(i=>b[i]===v))return{v,l}}return null}
const full=b=>b.every(x=>x!=null);
const empties=b=>b.map((x,i)=>x==null?i:-1).filter(i=>i>=0);
const rnd=a=>a[Math.floor(Math.random()*a.length)];

function startGame(players,opts={}){
  const n=opts.n||S.n;
  G={n,k:n===3?3:4,players,b:Array(n*n).fill(null),score:[0,0,0],round:0,starter:0,turn:0,over:false,busy:false,online:!!opts.online,me:opts.me==null?0:opts.me};
  G.lines=mkLines(n,G.k);
  $('#stage').dataset.t=S.theme;
  players.forEach((p,i)=>{
    sides[i].innerHTML=figSVG(p.fig,i?'#e8434b':'#2f6fe4',i?'#f2c14e':'#6b3e1e')+'<div class="tag"></div>';
    sides[i].querySelector('.tag').textContent=p.name;
    const sc=$('#sc'+i);sc.innerHTML=pieceSVG(p.piece,COL[i])+'<span class="nm"></span><span class="pt">0</span>';
    sc.querySelector('.nm').textContent=p.name;
  });
  show('game');newRound(0);setTimeout(fitBoard,50);
}
function show(id){for(const s of ['menu','lobby','game'])$('#'+s).hidden=s!==id}
function fitBoard(){if(window.CSS&&CSS.supports&&CSS.supports('aspect-ratio','1'))return;board.style.height=board.offsetWidth+'px'}
addEventListener('resize',()=>{if(G)fitBoard()});
function drawBoard(){
  board.style.gridTemplateColumns=`repeat(${G.n},minmax(0,1fr))`;board.style.gridTemplateRows=`repeat(${G.n},minmax(0,1fr))`;
  fitBoard();board.innerHTML=G.b.map((_,i)=>`<button class="cell" data-i="${i}" aria-label="Rute ${i+1}"></button>`).join('');
}
function drawCell(i){const c=board.children[i],v=G.b[i];c.className='cell'+(v!=null?' p'+v:'');c.innerHTML=v!=null?pieceSVG(G.players[v].piece,COL[v]):''}
function setMood(i,m){const p=sides[i].querySelector('.mouth');if(!p)return;p.setAttribute('d',MOUTH[m][0]);p.setAttribute('fill',MOUTH[m][1])}
const MOODS=['go','cheer','sad','rage','dance','stomp','hide','shrug','five'];
function calm(){sides.forEach((s,i)=>{s.classList.remove(...MOODS);setMood(i,'smile');s.querySelectorAll('.bub').forEach(b=>b.remove())});$$('.cf').forEach(c=>c.remove())}
function bubble(i,t){const b=document.createElement('div');b.className='bub';b.textContent=t;sides[i].appendChild(b);setTimeout(()=>b.remove(),2600)}
function setStatus(t){$('#status').textContent=t}
function marks(){
  for(const i of [0,1]){$('#sc'+i).querySelector('.pt').textContent=G.score[i];$('#sc'+i).classList.toggle('turn',!G.over&&G.turn===i)}
  $('#dr').textContent=G.score[2];
}
function newRound(r){
  calm();
  G.round=r==null?G.round+1:r;G.b=Array(G.n*G.n).fill(null);G.over=false;G.busy=false;
  G.starter=G.round%2;G.turn=G.starter;
  board.classList.remove('thrown','shake');drawBoard();
  board.classList.remove('drop');void board.offsetWidth;board.classList.add('drop');
  $('#again').classList.remove('pulse');
  if(G.online){G.applied=0;G.queue=Promise.resolve()}
  next();
}
function next(){
  marks();if(G.over)return;
  const p=G.players[G.turn];
  if(G.online)setStatus(G.turn===G.me?'Din tur!':`Venter på ${p.name}…`);
  else setStatus(p.kind==='cpu'?`${p.name} tenker…`:`${p.name} sin tur`);
  if(p.kind==='cpu')setTimeout(cpuMove,700);
}
function fly(who,i){return new Promise(res=>{
  const h=sides[who].querySelector('.hand').getBoundingClientRect(),c=board.children[i].getBoundingClientRect();
  const sz=c.width*.85,hx=h.left+h.width/2,hy=h.top+h.height/2;
  const f=document.createElement('div');f.className='fly';
  f.style.cssText=`width:${sz}px;height:${sz}px;left:${hx-sz/2}px;top:${hy-sz/2}px;transform:scale(.5)`;
  f.innerHTML=pieceSVG(G.players[who].piece,COL[who]);document.body.appendChild(f);f.getBoundingClientRect();
  f.style.transform=`translate(${c.left+c.width/2-hx}px,${c.top+c.height/2-hy}px) scale(1) rotate(${who?-360:360}deg)`;
  setTimeout(()=>{f.remove();res()},520);
})}
async function place(i,who){
  const g=G;g.busy=true;const s=sides[who];s.classList.add('go');
  await wait(260);if(G!==g)return false;beep(g.players[who].piece);await fly(who,i);
  s.classList.remove('go');if(G!==g)return false;
  g.b[i]=who;drawCell(i);await wait(120);g.busy=false;return G===g;
}
function after(){
  const w=winner(G.b);
  if(w){G.over=true;G.score[w.v]++;w.l.forEach(i=>board.children[i].classList.add('win'));setStatus(`${G.players[w.v].name} vant! 🎉`);fanfare();endAnim(w.v)}
  else if(full(G.b)){G.over=true;G.score[2]++;setStatus('Uavgjort!');endAnim(-1)}
  else{G.turn^=1}
  if(G.over)$('#again').classList.add('pulse');
  next();
}
board.addEventListener('click',async e=>{
  const c=e.target.closest('.cell');if(!c||!G||G.busy||G.over)return;
  const i=+c.dataset.i;if(G.b[i]!=null)return;
  const p=G.players[G.turn];if(p.kind!=='human')return;
  if(G.online)sendMove(i);
  G.busy=true;if(await place(i,G.turn))after();
});
function endAnim(w){
  const k=Math.random();
  if(w<0){
    if(k<.5){sides.forEach((s,i)=>{s.classList.add('shrug');bubble(i,'Hmm…')})}
    else{sides.forEach(s=>s.classList.add('five'));setMood(0,'open');setMood(1,'open');bubble(0,'Klask!');tone(1200,300,.15,'square',0)}
    return;
  }
  const W=sides[w],L=sides[w^1],l=w^1,style=['cheer','rage','dance','confetti'][Math.floor(k*4)];
  if(style==='cheer'){W.classList.add('cheer');setMood(w,'open');bubble(w,'Jippi!');L.classList.add('sad');setMood(l,'frown')}
  if(style==='rage'){
    L.classList.add('rage');setMood(l,'angry');bubble(l,'GRRR!');grr();board.classList.add('shake');
    setTimeout(()=>{board.classList.remove('shake');board.classList.add('thrown');tone(300,40,.5,'sawtooth',0)},950);
    setTimeout(()=>{setMood(w,'open');bubble(w,'Oi!')},1400);
  }
  if(style==='dance'){W.classList.add('dance');setMood(w,'open');bubble(w,'Hehe!');L.classList.add('stomp');setMood(l,'angry')}
  if(style==='confetti'){W.classList.add('cheer');setMood(w,'open');bubble(w,'Hurra!');L.classList.add('hide');setMood(l,'frown');confetti()}
}
function confetti(){const st=$('#stage');for(let i=0;i<50;i++){const c=document.createElement('i');c.className='cf';c.style.left=Math.random()*100+'%';c.style.background=rnd(['#ffc93c','#e8434b','#2f6fe4','#4cc36b','#ff7eb6','#fff']);c.style.animationDuration=(1.2+Math.random()*1.4)+'s';c.style.animationDelay=Math.random()*.4+'s';st.appendChild(c);setTimeout(()=>c.remove(),3200)}}

/* ---------- robot ---------- */
function findWin(b,who){for(const i of empties(b)){b[i]=who;const w=winner(b);b[i]=null;if(w)return i}return -1}
function heur(b,me){
  let best=-1,bs=-1;
  for(const i of empties(b)){let s=Math.random();for(const l of G.lines){if(!l.includes(i))continue;let m=0,o=0;for(const j of l){if(b[j]===me)m++;else if(b[j]!=null)o++}if(!o)s+=Math.pow(10,m);if(!m)s+=.9*Math.pow(10,o)}if(s>bs){bs=s;best=i}}
  return best;
}
function mm(b,me,cur,d,a,be){
  const w=winner(b);if(w)return w.v===me?10-d:d-10;if(full(b))return 0;
  let best=cur===me?-99:99;
  for(const i of empties(b)){b[i]=cur;const s=mm(b,me,cur^1,d+1,a,be);b[i]=null;
    if(cur===me){best=Math.max(best,s);a=Math.max(a,s)}else{best=Math.min(best,s);be=Math.min(be,s)}if(be<=a)break}
  return best;
}
function cpuPick(){
  const b=G.b.slice(),me=G.turn,op=me^1,E=empties(b);
  if(S.lvl==='easy'){if(Math.random()<.5){const w=findWin(b,me);if(w>=0)return w}return rnd(E)}
  let w=findWin(b,me);if(w>=0)return w;
  w=findWin(b,op);if(w>=0&&(S.lvl==='hard'||Math.random()<.85))return w;
  if(S.lvl==='hard'&&G.n===3){let bs=-99,mv=[];for(const i of E){b[i]=me;const s=mm(b,me,op,1,-99,99);b[i]=null;if(s>bs){bs=s;mv=[i]}else if(s===bs)mv.push(i)}return rnd(mv)}
  if(S.lvl==='mid'&&Math.random()<.25)return rnd(E);
  return heur(b,me);
}
async function cpuMove(){if(!G||G.over||G.busy||G.players[G.turn].kind!=='cpu')return;const i=cpuPick();if(await place(i,G.turn))after()}

/* ---------- buttons ---------- */
$('#again').addEventListener('click',()=>{if(!G||G.busy)return;if(G.online&&!G.over)return;newRound();if(G.online)sendAgain()});
$('#toMenu').addEventListener('click',()=>{leaveOnline();G=null;calm();show('menu');renderMenu()});
$('#snd').addEventListener('click',e=>{S.sound=!S.sound;save();e.target.textContent=S.sound?'Lyd på':'Lyd av';e.target.setAttribute('aria-pressed',S.sound)});
$('#snd').textContent=S.sound?'Lyd på':'Lyd av';
function go(){
  if(S.mode!=='online'&&S.p[0].piece===S.p[1].piece)S.p[1].piece=S.p[0].piece==='dino'?'esel':'dino';
  const nm=(w,d)=>(S.p[w].name||'').trim()||d;
  if(S.mode==='online')return seek();
  if(S.mode==='cpu')startGame([{name:nm(0,'Spiller 1'),piece:S.p[0].piece,kind:'human',fig:'a'},{name:'Robo '+{easy:'(lett)',mid:'(middels)',hard:'(vanskelig)'}[S.lvl],piece:S.p[1].piece,kind:'cpu',fig:'robot'}]);
  else startGame([{name:nm(0,'Spiller 1'),piece:S.p[0].piece,kind:'human',fig:'a'},{name:nm(1,'Spiller 2'),piece:S.p[1].piece,kind:'human',fig:'b'}]);
}

/* ---------- online (via /api/trepa) ---------- */
let ON={state:'off',timer:null};
async function api(op,x={}){
  const r=await fetch('/api/trepa',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(Object.assign({p:S.who,op},x)),keepalive:op==='leave'});
  if(!r.ok)throw new Error('http '+r.status);
  return r.json();
}
function showTop(score){
  const sc=score||{},e=Object.keys(sc).map(k=>[k,sc[k]]).filter(([,v])=>v>0).sort((a,b)=>b[1]-a[1]);
  $('#lobbyTop').textContent=e.length?'Seiere på nett: '+e.map(([p,v])=>p+' '+v).join(', '):'';
}
async function seek(){
  if(!S.who)return;
  show('lobby');$('#lobbyMsg').textContent='Kobler til lobbyen…';$('#lobbyWho').innerHTML='';$('#lobbyTop').textContent='';
  clearTimeout(ON.timer);ON={state:'wait',timer:null,fails:0};
  const tick=async()=>{
    if(ON.state!=='wait')return;
    try{
      const j=await api('wait',{z:S.n,pc:S.p[0].piece});ON.fails=0;
      if(ON.state!=='wait')return;
      showTop(j.score);
      if(j.g&&j.g.st==='play')return startOnline(j.g);
      const others=(j.lobby||[]).filter(e=>e.p!==S.who);
      const ul=$('#lobbyWho');ul.innerHTML='';
      others.forEach(e=>{const li=document.createElement('li');li.textContent=`${e.p} venter (${e.z}×${e.z})`;ul.appendChild(li)});
      $('#lobbyMsg').textContent=`Du er ${S.who} med brettet ${S.n}×${S.n}. Når en til kommer inn med samme brett, starter spillet.`;
    }catch(e){ON.fails++;$('#lobbyMsg').textContent=navigator.onLine?'Får ikke kontakt med lobbyen. Prøver igjen…':'Du trenger nett for å spille på nett.'}
    ON.timer=setTimeout(tick,1200);
  };
  tick();
}
function startOnline(g){
  ON.state='play';clearTimeout(ON.timer);
  const me=g.a===S.who?0:1;
  const players=[{name:g.a,piece:g.pa,kind:me===0?'human':'remote',fig:'a'},{name:g.b,piece:g.pb,kind:me===1?'human':'remote',fig:'b'}];
  if(!PIDS.includes(players[0].piece))players[0].piece='x';
  if(!PIDS.includes(players[1].piece))players[1].piece='o';
  if(players[1].piece===players[0].piece)players[1].piece=players[0].piece==='o'?'x':'o';
  startGame(players,{online:true,me,n:g.z});
  G.gid=g.id;if(g.r)newRound(g.r);
  applyServer(g);
  const poll=async()=>{
    if(ON.state!=='play'||!G||!G.online)return;
    try{const j=await api('poll');if(ON.state!=='play')return;if(j.g&&j.g.id===G.gid)applyServer(j.g);else if(!j.g)gone()}catch(e){}
    ON.timer=setTimeout(poll,900);
  };
  ON.timer=setTimeout(poll,900);
}
function gone(){if(G.gone)return;G.gone=true;G.over=true;marks();setStatus(`${G.players[G.me^1].name} gikk ut av spillet.`)}
function applyServer(g){
  if(!G||!G.online||G.gone)return;
  if(g.st==='quit'){gone();return}
  if(g.r>G.round&&!G.busy)newRound(g.r);
  if(g.r!==G.round)return;
  const m=Array.isArray(g.m)?g.m:[],st=g.r%2,round=G.round;
  while(G.applied<m.length){
    const k=G.applied++,cell=m[k],who=(st+k)%2;
    if(G.b[cell]===who)continue; // eget trekk som alt er satt
    G.queue=G.queue.then(async()=>{
      if(!G||G.round!==round||G.over)return;
      while(G.busy)await wait(50);
      if(!Number.isInteger(cell)||cell<0||cell>=G.b.length||G.b[cell]!=null||G.turn!==who)return;
      if(await place(cell,who))after();
    });
  }
  const other=G.me?g.ta:g.tb;
  if(!G.over&&other&&g.now&&g.now-other>20000)setStatus(`${G.players[G.me^1].name} svarer ikke…`);
}
function sendMove(i){api('move',{c:i,r:G.round}).catch(()=>{})}
function sendAgain(){api('again',{r:G.round-1}).catch(()=>{})}
function leaveOnline(){
  if(ON.state!=='off'&&S.who)api('leave').catch(()=>{});
  clearTimeout(ON.timer);ON.state='off';
}
addEventListener('pagehide',()=>{if(ON.state!=='off')leaveOnline()});
$('#lobbyBack').addEventListener('click',()=>{leaveOnline();show('menu');renderMenu()});

renderMenu();
})();
