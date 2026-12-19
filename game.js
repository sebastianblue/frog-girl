/* Quest mode for FROG_GIRL//FISH_BOY.
   The "quests" button (or Q) turns the yard into a story told the way Life Simulator Online would tell it: twelve quests in
   five chapters plus an epilogue, built from what the two of them do in the show (mail, leaves, paperwork, frogs, fishing,
   the DMV, the paper, the water rising) and from the fight at its heart: whether anything is worth saving.
   - Each chapter has its own light. The last one brings rain, and water that climbs from the far edges toward the fence.
   - Dialogue has choices. They move the friendship and change what gets said later.
   - Quests give XP; levels unlock two-person actions. Friendship fills with anything done together.
   - Odd jobs and badges are scattered through the yard for anyone who pokes around.
   Props are Sims (PS2) objects drawn by the scene's own rasterizer; small things are pixel sprites. Progress stays in this browser. */
(()=>{
'use strict';
const KEY='fgfb.quests.3',OLDKEY='fgfb.quests.2',PLAYLIST='https://open.spotify.com/playlist/1C1iqs2iAcU9Vh9XLZ4Fw1';
function start(){
const G=window.__game,W=G.world,P=W.players,touch=matchMedia('(pointer: coarse)').matches,CLICK=touch?'tap':'click',HOLD=touch?'hold':'right-click';
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- saved progress ----------
let st={on:false,xp:0,fr:0,m:0,odd:{},badges:{},flags:{},cool:{},seenCh:-1};
try{const raw=localStorage.getItem(KEY);if(raw)Object.assign(st,JSON.parse(raw));else{const old=JSON.parse(localStorage.getItem(OLDKEY)||'null');if(old){Object.assign(st,old);if(st.m>=10)st.m+=6;st.seenCh=-1}}}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}};

// ---------- levels and friendship ----------
const LEVELS=[[0,'new player'],[30,'neighbor'],[90,'pen pal'],[170,'regular'],[270,'close friend'],[390,'player two'],[530,'saved contact'],[690,'mutual'],[870,'still logged in'],[1070,'coastal'],[1290,'high water'],[1530,'same time tomorrow']];
const lvl=()=>{let n=1;LEVELS.forEach(([x],i)=>{if(st.xp>=x)n=i+1});return n};
const UNLOCK={joke:2,comp:3,rps:3,pdance:4,flirt:5};
const UNLOCK_NAME={joke:'Tell a joke',comp:'Compliment',rps:'Rock paper scissors',pdance:'Dance together',flirt:'Flirt'};
const TIER=()=>st.fr<15?'strangers':st.fr<35?'acquaintances':st.fr<55?'friends':st.fr<75?'good friends':st.fr<92?'close':'same time tomorrow';

// ---------- images ----------
const fromCanvas=c=>{const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;return {w:c.width,h:c.height,d:new Uint32Array(d.buffer.slice(0))}};
const loadImg=src=>new Promise(ok=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>ok(null);i.src=src});
const toEngine=img=>{const c=document.createElement('canvas');c.width=img.width;c.height=img.height;c.getContext('2d').drawImage(img,0,0);return fromCanvas(c)};
function pix(rows,pal,outline='#1a1a16'){
 const h=rows.length+2,w=rows[0].length+2,c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');
 const at=(i,j)=>rows[j-1]&&rows[j-1][i-1]&&rows[j-1][i-1]!=='.';
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  if(at(i,j)){x.fillStyle=pal[rows[j-1][i-1]];x.fillRect(i,j,1,1)}
  else if(outline&&(at(i-1,j)||at(i+1,j)||at(i,j-1)||at(i,j+1))){x.fillStyle=outline;x.fillRect(i,j,1,1)}
 }
 return fromCanvas(c)
}
const FROGPAL={G:'#6fae35',Y:'#ffe36b',L:'#4c8a24',K:'#1b2a12'};
const SPR={
 letter:pix(['WWWWWWWWW','WEWWWWWEW','WWEWWWEWW','WWWEWEWWW','WWWWRWWWW','WWWWWWWWW'],{W:'#f4ecd6',E:'#b8a47e',R:'#c23b2b'}),
 form:pix(['WWWWWWW','WKKKKWW','WWWWWWW','WKKKKKW','WKKKWWW','WWWWWWW','WKKKKKW','WWWWRRW','WWWWWWW'],{W:'#f2f2ea',K:'#8a93a6',R:'#d0402e'}),
 frog:pix(['.G...G.','GYG.GYG','GGGGGGG','LGGGGGL','L.LLL.L'],FROGPAL),
 frogUp:pix(['.G...G.','GYG.GYG','GGGGGGG','LGGGGGL','L.....L'],FROGPAL),
 bobber:pix(['.R.','RRR','WWW','.W.'],{R:'#e0402e',W:'#f4f0e6'}),
 fish:pix(['..SSSS..S','.SSSSSSSS','SKSSSSS.S','.SSSS....'],{S:'#9fb7c6',K:'#1b2a33'}),
 boot:pix(['BB...','BB...','BB...','BBBBB','BBBBB'],{B:'#5a3b24'}),
 leaf:pix(['.O.','OOO','.O.'],{O:'#d9772b'},''),
 leaf2:pix(['OO','OO'],{O:'#b8561f'},''),
 drop:pix(['B','B'],{B:'#9fd3ff'},''),
 heart:pix(['.R.R.','RRRRR','RRRRR','.RRR.','..R..'],{R:'#e0405a'})
};
function leafPile(seed){let r=seed*9301+49297;const rnd=()=>((r=(r*9301+49297)%233280)/233280);
 const rows=[],cols='OBYD';for(let j=0;j<7;j++){let row='';for(let i=0;i<15;i++){const dx=(i-7)/7.5,top=1-dx*dx;row+=(6-j)/6.2<top*(.85+rnd()*.25)?cols[rnd()*4|0]:'.'}rows.push(row)}
 return pix(rows,{O:'#d9772b',B:'#9c4a1e',Y:'#e8b23a',D:'#7a3a18'})}
SPR.bottle=pix(['.G.','.G.','GGG','GWG','GGG'],{G:'#5f9e6e',W:'#f4ecd6'});SPR.fly=pix(['YY','YY'],{Y:'#fff3a0'},'');
const ICON={},MESH={};let ready=false;
async function loadAssets(){
 const names=['thought','plus','minus','love','idea','star','mailbox','leaves','bills','puddle','marlin','computer','flowers','newspaper','roses','sprinkler'];
 const imgs=await Promise.all(names.map(n=>loadImg('game/ui/'+n+'.png')));
 names.forEach((n,i)=>{if(imgs[i])ICON[n]=imgs[i]});
 for(const n of ['plus','minus','love','idea','star'])if(ICON[n])SPR[n]=toEngine(ICON[n]);
 try{
  const data=await (await fetch('game/props.json')).json(),texCache={};
  for(const [name,m] of Object.entries(data)){
   MESH[name]=await Promise.all(m.g.map(async g=>{
    if(!texCache[g.tex]){const im=await loadImg('game/'+g.tex);texCache[g.tex]=im?toEngine(im):{w:1,h:1,d:new Uint32Array([0xff808080])}}
    return {tex:texCache[g.tex],p:new Float32Array(g.p),t:new Float32Array(g.t),i:new Uint16Array(g.i)}
   }));MESH[name].h=m.h
  }
 }catch(e){}
 ready=true
}
const bubbleCache={};
function thought(icon){
 if(bubbleCache[icon])return bubbleCache[icon];if(!ICON.thought||!ICON[icon])return null;
 const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');x.imageSmoothingEnabled=false;
 x.drawImage(ICON.thought,0,0,64,64);x.drawImage(ICON[icon],14,6,36,36);return bubbleCache[icon]=fromCanvas(c)
}

// ---------- sound ----------
const bufs={};
function sfx(n,vol=.6,rate=1){try{const ac=G.getAC();(bufs[n]||(bufs[n]=G.loadBuf('game_'+n,'game/sfx/'+n+'.wav'))).then(b=>{if(!b)return;const s=ac.createBufferSource(),g=ac.createGain();s.buffer=b;s.playbackRate.value=rate;g.gain.value=vol;s.connect(g).connect(G.uiOut||ac.destination);s.start()})}catch(e){}}
const fanfare=()=>{G.blip([523,659,784,1047,1319],{type:'square',gap:.09,dur:.16,vol:.05});setTimeout(()=>sfx('money',.7),420)};
const ding=()=>G.blip([988,1319],{type:'triangle',gap:.07,dur:.12,vol:.07});
// A soft held chord under the story's turns: warm for good moments, unresolved for the bad ones.
const CHORDS={warm:[261.6,329.6,392,523.3],hope:[293.7,370,440,587.3],sad:[220,261.6,329.6,392],storm:[196,233.1,293.7,349.2],home:[349.2,440,523.3,659.3]};
function pad(kind='warm',len=3.2,vol=.028){
 if(!G.soundOn)return;try{const ac=G.getAC(),t=ac.currentTime+.02,out=ac.createGain(),lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=1400;out.gain.setValueAtTime(0,t);out.gain.linearRampToValueAtTime(vol,t+.9);out.gain.setTargetAtTime(0,t+len,.9);out.connect(lp).connect(ac.destination);
  for(const f of CHORDS[kind])for(const d of [-4,4]){const o=ac.createOscillator();o.type='triangle';o.frequency.value=f;o.detune.value=d;o.connect(out);o.start(t);o.stop(t+len+4)}}catch(e){}
}
// Rain: filtered noise that follows the weather; thunder now and then while it pours.
let rainNode=null,rainLevel=0,thunderT=0;
function rainSound(level){
 rainLevel=level;if(!G.soundOn&&level>0)return;
 try{const ac=G.getAC();if(!rainNode){const b=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate),d=b.getChannelData(0);let l=0;for(let i=0;i<d.length;i++){l=(l+.02*(Math.random()*2-1))/1.02;d[i]=(Math.random()*2-1)*.6+l*3}
  const s=ac.createBufferSource(),bp=ac.createBiquadFilter(),g=ac.createGain();s.buffer=b;s.loop=true;bp.type='bandpass';bp.frequency.value=1600;bp.Q.value=.5;g.gain.value=0;s.connect(bp).connect(g).connect(ac.destination);s.start();rainNode=g}
  rainNode.gain.setTargetAtTime(level*.05,ac.currentTime,1.2)}catch(e){}
}
function thunder(){try{const ac=G.getAC(),t=ac.currentTime,b=ac.createBuffer(1,ac.sampleRate*3,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/d.length,2);
 const s=ac.createBufferSource(),lp=ac.createBiquadFilter(),g=ac.createGain();s.buffer=b;lp.type='lowpass';lp.frequency.value=180;g.gain.value=.25;s.connect(lp).connect(g).connect(ac.destination);s.start(t)}catch(e){}}

// ---------- HUD ----------
const hud=document.querySelector('.hud'),tools=document.querySelector('.tools');
const btn=document.createElement('button');btn.id='gameBtn';btn.type='button';btn.className='txt';btn.setAttribute('aria-pressed','false');btn.title='Quests (Q)';btn.textContent='quests';tools.prepend(btn);
const card=document.createElement('section');card.className='quest';card.id='quest';card.hidden=true;card.setAttribute('aria-live','polite');
card.innerHTML=`<button class="qhead" type="button" aria-expanded="true"><span class="lv"></span><span class="xp"><i></i></span></button>
<div class="qbody"><div class="fr" title="friendship"><img class="px" src="avatars/frog.png" alt="Frog Girl"><span class="bar"><i></i></span><img class="px" src="avatars/fish.png" alt="Fish Boy"></div><div class="tier"></div>
<div class="ch"></div><h4></h4><ul class="obj"></ul><div class="extra"></div><div class="odd"></div><div class="badges"></div></div>`;
hud.append(card);
const toasts=document.createElement('div');toasts.className='toasts';toasts.setAttribute('aria-live','polite');hud.append(toasts);
const chatEl=document.createElement('div');chatEl.className='chatlog';chatEl.setAttribute('aria-live','polite');hud.append(chatEl);
const choiceEl=document.createElement('div');choiceEl.className='choices';choiceEl.hidden=true;hud.append(choiceEl);
const cardEl=document.createElement('div');cardEl.className='chapcard';cardEl.hidden=true;hud.append(cardEl);
const paperEl=document.createElement('div');paperEl.className='paper';paperEl.hidden=true;hud.append(paperEl);
const credEl=document.createElement('div');credEl.className='credits';credEl.hidden=true;hud.append(credEl);
const $=q=>card.querySelector(q);
let collapsed=innerWidth<640;
$('.qhead').addEventListener('click',e=>{e.stopPropagation();collapsed=!collapsed;draw()});
for(const el of [card,choiceEl,paperEl,credEl])el.addEventListener('click',e=>e.stopPropagation());
function toast(html,big=false){const t=document.createElement('div');t.className='toast'+(big?' big':'');t.innerHTML=html;toasts.append(t);setTimeout(()=>t.remove(),big?4200:2600)}
// Server chat, bottom left: what they type to each other while they play.
const CHATNAME={1:'frog_girl',2:'fish_boy',3:'server'};
function chat(who,text){if(!st.on)return;const l=document.createElement('div');l.className='cl w'+who;l.innerHTML=`<b>${CHATNAME[who]}</b> ${text}`;chatEl.append(l);while(chatEl.children.length>4)chatEl.firstChild.remove();setTimeout(()=>l.classList.add('old'),9000);setTimeout(()=>l.remove(),14000);if(who<3)G.chatter(who,Math.min(6,1+text.length/9|0),110)}

// ---------- world helpers ----------
const props=W.props,goals=W.goals,mine=[],decor=[],fx=[];
const add=(q,list=mine)=>{props.push(q);list.push(q);return q};
const drop=q=>{const i=props.indexOf(q);if(i>=0)props.splice(i,1);for(const L of [mine,decor,fx]){const j=L.indexOf(q);if(j>=0)L.splice(j,1)}};
const clearList=L=>{while(L.length)drop(L[0])};
const dist=(a,u,v)=>Math.hypot(a.u-u,a.v-v);
const still=a=>!a.target&&a.speed<.05;
const headH=id=>id===1?1.66:1.98;
const atFence=()=>{const [a,b]=P;return Math.abs(a.u)<.85&&Math.abs(b.u)<.85&&Math.abs(a.v-b.v)<.75&&still(a)&&still(b)};
const setGoals=list=>{goals.length=0;for(const g of list)goals.push(g)};
const fenceV=()=>Math.max(-1.6,Math.min(1.6,(P[0].v+P[1].v)/2));
const fenceGoals=()=>{const v=fenceV();setGoals([[-.5,v,.2],[.5,v,.2]])};
function wetSpot(side,nu,nv){let best=null,bd=1e9;for(let u=.8;u<=5;u+=.1)for(let v=-3.2;v<=3.2;v+=.1){const U=u*side;if(W.wet(U,v)>150){const d=Math.hypot(U-nu,v-nv);if(d<bd){bd=d;best=[U,v]}}}return best||[side*2,1.5]}
function dry(u,v){if(W.wet(u,v)<20)return [u,v];for(let r=.2;r<2;r+=.2)for(let a=0;a<6.3;a+=.6){const U=u+Math.cos(a)*r,V=v+Math.sin(a)*r;if(Math.sign(U)===Math.sign(u)&&Math.abs(U)>.6&&W.wet(U,V)<20)return [U,V]}return [u,v]}
function pop(id,kind='plus',size=.28){const a=P[id-1];if(!SPR[kind])return;add({img:SPR[kind],size,u:a.u,v:a.v,h:headH(id)+.05,life:1.4,rise:.45,who:id},fx)}
function burst(u,v,h,img,n=9,size=.06,up=1){for(let i=0;i<n;i++){const an=Math.random()*6.3,sp=.3+Math.random()*.6;add({img,size,u,v,h,vu:Math.cos(an)*sp,vv:Math.sin(an)*sp,vh:up*(1+Math.random()),life:1.2},fx)}}
function fly(q,to,done){q.held=0;q.fly={t:0,from:[q.u,q.v,q.h],to,done};sfx('place',.35,1.3)}
let thoughts=[];
function think(list){for(const t of thoughts)drop(t);thoughts=[];for(const [id,icon] of list){const img=thought(icon);if(img)thoughts.push(add({img,size:.46,who:id,bubble:true},fx))}}
function friendship(n,who=0){if(!n)return;st.fr=Math.max(0,Math.min(100,st.fr+n));save();if(n>0){pop(1,'plus');pop(2,'plus')}else{pop(1,'minus');pop(2,'minus')}draw()}

// ---------- atmosphere ----------
const GRADE={day:[.9,.88,.8,16,12,22],gold:[.99,.86,.66,24,12,6],grey:[.8,.84,.84,20,22,26],office:[.84,.92,.95,8,16,26],dusk:[.74,.68,.84,12,8,30],storm:[.56,.62,.74,8,12,28],dawn:[1.02,.86,.76,30,16,14],night:[.5,.56,.78,6,10,34]};
let leafFall=false,leafT=0;
function weather(w){W.setGrade(GRADE[w.grade||'day']);W.setRain(w.rain||0);rainSound(w.rain||0);W.setFlood(w.flood||0);leafFall=!!w.leaves}

// ---------- story ----------
// Lines are [speaker, text]. A choice is {who, ask:[{t, fr, then:[lines], flag}]}; the picked option's lines play, then the story goes on.
const SYS=3,FG=1,FB=2,NAME={1:'Frog Girl',2:'Fish Boy'};
let inStory=false;
function chain(lines,head,done){
 const items=[];for(const l of lines){if(Array.isArray(l)){const g=items[items.length-1];if(g&&Array.isArray(g)&&g[0]===l[0])g[1].push(l[1]);else items.push([l[0],[l[1]]])}else items.push(l)}
 let i=0;inStory=true;
 const next=()=>{
  if(!st.on){inStory=false;W.hold(false);return}
  if(i>=items.length){inStory=false;W.hold(false);done&&done();return}
  const it=items[i++];W.hold(true);
  if(typeof it==='function'){it();next();return}
  if(Array.isArray(it)){const [w,ts]=it;G.say(w,head,ts.map(t=>t.startsWith('<')?t:`<p>${typeof t==='function'?t():t}</p>`),next);return}
  if(it.ask)ask(it,()=>{},picked=>{chain(picked.then||[],head,next)})
 };next()
}
function ask(it,_,pick){
 choiceEl.innerHTML=`<span class="who">${NAME[it.who]}</span>`+it.ask.map((o,k)=>`<button type="button" data-k="${k}"><i>${k+1}</i>${o.t}</button>`).join('');choiceEl.hidden=false;
 const done=k=>{const o=it.ask[k];choiceEl.hidden=true;removeEventListener('keydown',key,true);if(o.flag)st.flags[o.flag]=1;save();G.SFX.pick();if(o.fr)setTimeout(()=>friendship(o.fr),300);pick(o)};
 const key=e=>{const n=parseInt(e.key,10);if(n>=1&&n<=it.ask.length){e.preventDefault();e.stopImmediatePropagation();done(n-1)}else if(e.code==='Space'||e.key==='Enter'){if(!(e.target.closest&&e.target.closest('.choices button'))){e.preventDefault();e.stopImmediatePropagation()}}};
 addEventListener('keydown',key,true);
 choiceEl.querySelectorAll('button').forEach(b=>b.onclick=e=>{e.stopPropagation();done(+b.dataset.k)});
 setTimeout(()=>choiceEl.querySelector('button')?.focus({preventScroll:true}),50);G.SFX.page()
}
// A chapter opens on a title card, the light shifts behind it, and a chord holds.
function chapterCard(n,name,line,done){
 cardEl.innerHTML=`<div><span class="n">chapter ${n}</span><b>${name}</b><i>${line}</i></div>`;cardEl.hidden=false;cardEl.classList.remove('out');pad(n===5?'storm':n===3?'sad':'hope',3.4);
 setTimeout(()=>cardEl.classList.add('out'),calm?1800:2600);setTimeout(()=>{cardEl.hidden=true;done()},calm?2100:3300)
}
function newspaper(head,lines,done){
 paperEl.innerHTML=`<div class="sheet2"><div class="mast">THE SERVER LEDGER</div><div class="date">Life Simulator Online · server edition</div><h5>${head}</h5>${lines.map(l=>`<p>${l}</p>`).join('')}<button type="button">fold it up</button></div>`;paperEl.hidden=false;sfx('place',.4,.8);
 const close=()=>{paperEl.hidden=true;removeEventListener('keydown',key,true);done()};const key=e=>{if(['Escape','Enter',' '].includes(e.key)){e.preventDefault();e.stopImmediatePropagation();close()}};
 addEventListener('keydown',key,true);paperEl.querySelector('button').onclick=e=>{e.stopPropagation();close()};paperEl.querySelector('button').focus({preventScroll:true})
}
function credits(){
 credEl.innerHTML=`<div class="roll"><b class="t">FROG_GIRL//FISH_BOY</b><i>a new musical</i>
 <p><span>directed by</span>Da-Hee Kim</p><p><span>created by</span>Lana Tleimat &amp; Sebastian Blue</p><p><span>book</span>Lana Tleimat</p><p><span>music and lyrics</span>Sebastian Blue &amp; Emily Saletan</p><p><span>produced by</span>Crystal Peng &amp; Nic Chesterman</p><p><span>with support from</span>TAPS and TheaterLab</p>
 <p class="you"><span>and starring</span>you, as both of them</p><p class="end">${flag('tax_fixed')?'one boat, a vessel · ':''}${flag('ron_invited')?'one dad, at the pier · ':''}${flag('nonprofit')?'one frog rescue, registered · ':''}${flag('release')?'one frog, released · ':flag('keep')?'one frog, kept · ':''}friendship ${st.fr}/100 · level ${lvl()}</p>
 <a href="${PLAYLIST}" target="_blank" rel="noopener">listen to the songs ↗</a><button type="button">keep playing</button></div>`;
 credEl.hidden=false;pad('home',6,.03);const close=()=>{credEl.hidden=true;begin(st.m)};credEl.querySelector('button').onclick=e=>{e.stopPropagation();close()}
}

// ---------- quests ----------
const S=s=>typeof s==='function'?s():s;
const flag=k=>!!st.flags[k];
const CH={1:['new on the server','two strangers, one fence'],2:['chores','the boring parts are the parts you share'],3:['rescue','how do organisms adapt to an inhospitable world?'],4:['the DMV','time passes faster with someone in line'],5:['route 0','the farthest from the house in two years'],6:['census','count what’s still here'],7:['low tide','the water keeps its own schedule'],8:['high water','the oceans keep rising']};
const Q=[
// ---- chapter 1
{n:1,title:'Hello, neighbor',xp:20,w:{grade:'day'},
 intro:[[SYS,'Welcome to Life Simulator Online. You are playing as two people at once. They have never met.'],[FG,'Oh! Someone finally moved in next door.'],[FG,'Okay. Be normal. Be normal.']],
 objs:[{t:'Wave across the fence',hint:()=>`${CLICK} one of them, then the other, to wave`}],
 setup(){think([[1,'computer']]);setTimeout(()=>chat(1,'is this thing on'),2500)},
 on(type,e){if(type==='act'&&(e.k==='wave'||e.k==='bye'))prog(0)},
 outro:[[FB,'…hey.'],{who:FG,ask:[{t:'“Hi!! Hi. Sorry. Hi.”',fr:6,then:[[FB,'You said hi three times.'],[FG,'I’m very welcoming.']]},{t:'“Nice fence.”',fr:3,then:[[FB,'It came with the house.'],[FG,'So did I, kind of.']]},{t:'(wave again, harder)',fr:4,flag:'wavey',then:[[FB,'Okay. Okay, hi.']]}]}],
 barks:[[2,'who is this'],[1,'hello neighbor!!'],[2,'do u always wave like that']]},
{n:1,title:'Mail call',xp:40,w:{grade:'day'},
 intro:[[SYS,'Frog Girl, your server job is mail carrier. There is mail for the house next door.'],[FG,'My first delivery! I’m a public servant now.']],
 objs:[{t:'Get the letter from the mailbox',hint:()=>`walk Frog Girl to the mailbox`},{t:'Meet at the fence',hint:()=>`bring them both to the fence, face to face`},{t:'Hand it over',hint:()=>'…'}],
 setup(){const [u,v]=dry(-2.1,-1.25);D.box=add({mesh:MESH.mailbox,u,v,h:0,yaw:Math.PI/2,sh:.16});D.letter=add({img:SPR.letter,size:.2,u:u+.05,v,h:1.22,sh:0});setGoals([[u+.3,v,.24]]);think([[1,'mailbox']])},
 tick(){const a=P[0];
  if(cur()===0&&dist(a,D.box.u+.3,D.box.v)<.42&&still(a)){D.letter.held=1;sfx('place',.4);prog(0);fenceGoals();think([[2,'mailbox']]);chat(1,'got it!! coming')}
  else if(cur()===1){fenceGoals();if(atFence()){prog(1);fly(D.letter,2,()=>{prog(2);W.act(2,'shrug')})}}},
 outro:[[FB,'It’s from the tax office. Rejected. Again.'],[FG,'What did you claim?'],[FB,'My dad’s boat. As a dependent.'],{who:FG,ask:[{t:'“That’s actually kind of genius.”',fr:6,then:[[FB,'Thank you. The IRS disagrees.']]},{t:'“Is the boat okay?”',fr:8,flag:'boat',then:[[FB,'…nobody’s ever asked about the boat.'],[FB,'It’s fine. It doesn’t go anywhere anymore.']]},{t:'“That’s fraud.”',fr:1,then:[[FB,'It’s a video game.'],[FG,'It’s still fraud.']]}]}],
 barks:[[1,'neither snow nor rain nor gloom of night'],[2,'is it a check. please be a check']]},
{n:1,title:'Small talk',xp:30,w:{grade:'day'},
 intro:[[SYS,'Tip: people who talk become friends. People who don’t, don’t.'],[FG,'So… do you come here often?'],[FB,'I live here.']],
 objs:[{t:'Have a chat',hint:()=>`${HOLD} someone → ${NAME[2]} › → Chat`},{t:'Make the other one laugh',hint:()=>`${HOLD} someone → Tell a joke (or just Laugh)`}],
 setup(){think([[1,'idea']])},
 on(type,e){if(type!=='act')return;if(cur()===0&&e.k==='chat')prog(0);else if(cur()===1&&(e.k==='joke'||e.k==='laugh'))prog(1)},
 outro:[{who:FB,ask:[{t:'“What do you do, like, in real life?”',fr:6,flag:'askedLife',then:[[FG,'I’m getting a PhD. Biomedical.'],[FG,'Also I run a frog rescue out of my basement. That part is probably illegal.']]},{t:'“Why are you playing this?”',fr:3,then:[[FG,'Because out there everything is on fire, and in here there’s mail.']]},{t:'(say nothing, stay at the fence)',fr:4,then:[[FG,'…'],[FG,'This is nice. Quiet.']]}]}],
 barks:[[2,'lol'],[1,'ok that was funny'],[2,'i have like four jokes. that was one of them']]},
// ---- chapter 2
{n:2,title:'Raking leaves',xp:40,w:{grade:'gold',leaves:1},
 intro:[[SYS,'Seasonal event: autumn. Leaves have fallen in yards near you.'],[FB,'Do I have to.'],[FG,'I’ll keep you company!']],
 objs:[{t:'Rake the leaf piles',n:5,hint:()=>`walk Fish Boy into each pile`}],
 setup(){D.piles=[[1.35,-1.35],[2.15,-.45],[1.7,.75],[2.65,1.25],[1.1,1.7]].map(([u,v],i)=>{[u,v]=dry(u,v);return add({img:leafPile(i+1),size:.42,u,v,h:0,sh:.18})});setGoals(D.piles.map(p=>[p.u,p.v,.2]));think([[2,'leaves']])},
 tick(){const a=P[1];for(const p of D.piles){if(!p.hidden&&dist(a,p.u,p.v)<.3){p.hidden=true;burst(p.u,p.v,.05,SPR.leaf);G.blip([420+Math.random()*80],{type:'triangle',dur:.08,vol:.06});prog(0);setGoals(D.piles.filter(q=>!q.hidden).map(q=>[q.u,q.v,.2]));
  const left=D.piles.filter(q=>!q.hidden).length;if(left===3)chat(1,'GO GO GO');if(left===1)chat(2,'my back')}}},
 outro:[[FB,'That’s the most I’ve moved all year.'],{who:FG,ask:[{t:'“I’m so proud of you.”',fr:6,then:[[FB,'Don’t be. It was leaves.']]},{t:'“Want to jump in a pile?”',fr:8,flag:'jumped',then:[[FB,'I just raked them.'],[FB,'…okay, one pile.']]}]}],
 barks:[[1,'crunch crunch crunch'],[2,'why does the game have chores'],[1,'it’s realistic!!']]},
{n:2,title:'Paperwork',xp:50,w:{grade:'gold',leaves:1},
 intro:[[SYS,'Wind advisory in effect.'],[FB,'My forms. They blew over the fence.'],[FG,'I’ve got them!']],
 objs:[{t:'Catch the forms',n:3,hint:()=>`walk Frog Girl to the forms`},{t:'Hand them back over the fence',hint:()=>`bring them both to the fence`}],
 setup(){D.forms=[[-1.55,1.25],[-2.3,.25],[-1.25,-1.55]].map(([u,v])=>{[u,v]=dry(u,v);return add({img:SPR.form,size:.16,u,v,h:.25,sh:.07,flutter:Math.random()*6})});setGoals(D.forms.map(p=>[p.u,p.v,.18]));think([[1,'bills']])},
 tick(dt){const a=P[0];
  for(const f of D.forms)if(!f.held&&!f.fly){f.u+=Math.sin(W.clock*.7+f.flutter)*dt*.05;f.v+=Math.cos(W.clock*.5+f.flutter)*dt*.04;if(perk('logic',1)){f.u+=(a.u-f.u)*dt*.35;f.v+=(a.v-f.v)*dt*.35}}
  if(cur()===0)for(const f of D.forms){if(!f.held&&!f.fly&&dist(a,f.u,f.v)<.32){practice('logic');f.held=1;f.stack=D.forms.filter(q=>q.held).length;sfx('place',.35,1.2);prog(0);setGoals(D.forms.filter(q=>!q.held).map(q=>[q.u,q.v,.18]));if(cur()===1){fenceGoals();think([[2,'bills']])}}}
  if(cur()===1){fenceGoals();if(atFence()&&!D.sent){D.sent=1;D.forms.forEach((f,i)=>setTimeout(()=>fly(f,2,i===2?()=>prog(1):null),i*260))}}},
 outro:[[FB,'Form 1040-LSO. Page two of thirty-one.'],[FB,'My dad does his on paper. Real paper. He still lives like it’s 1994.'],[FG,'Do you live with him?'],[FB,'In his house. With my grandparents’ furniture. Two years now.'],{who:FG,ask:[{t:'“That sounds kind of cozy.”',fr:5,then:[[FB,'It’s cozy like a museum is cozy.']]},{t:'“Do you want to leave?”',fr:7,flag:'leave',then:[[FB,'I want to want to.']]},{t:'“I could help you file.”',fr:6,then:[[FB,'Nobody’s good at forms.'],[FG,'I am. I’m very good at forms.']]}]}],
 barks:[[2,'there goes schedule C'],[1,'got one!'],[2,'they’re all the same form. they’re all bad']]},
{n:2,title:'Keep something alive',xp:50,w:{grade:'gold'},
 intro:[[FG,'My garden looks thirsty.'],[FB,'It’s a game. They can’t die.'],[FG,'Everything can die. That’s the point of watering it.']],
 objs:[{t:'Water the plants',n:3,hint:()=>`walk Frog Girl to each plant and wait a moment`}],
 setup(){const sap=dry(-1.15,.95);D.sap=add({mesh:MESH.RoseBush,u:sap[0],v:sap[1],h:0,scale:.45,sh:.12});D.plants=[decorOf('roses'),decorOf('flowers'),D.sap].filter(Boolean);D.plants.forEach(p=>p.wet=0);setGoals(D.plants.map(p=>[p.u+.35,p.v,.2]));think([[1,'sprinkler']])},
 tick(dt){const a=P[0];for(const p of D.plants){if(p.done)continue;const near=dist(a,p.u+.35,p.v)<.45&&still(a);p.wet=near?p.wet+dt:0;
  if(near&&Math.random()<.5)add({img:SPR.drop,size:.03,u:a.u+Math.cos(a.heading)*.15,v:a.v+Math.sin(a.heading)*.15,h:.7,vu:(p.u-a.u)*1.4,vv:(p.v-a.v)*1.4,vh:.6,life:.7},fx);
  if(p.wet>1.4){practice('garden');p.done=1;p.grow=1;pop(1,'love');ding();prog(0);setGoals(D.plants.filter(q=>!q.done).map(q=>[q.u+.35,q.v,.2]))}}
  for(const p of D.plants)if(p.grow){p.grow=Math.max(0,p.grow-dt);p.scale=(p===D.sap?.45:1)*(1+.18*Math.sin((1-p.grow)*Math.PI))}
  if(D.sap.done&&!D.sap.big){D.sap.big=1;let s=.45;const g=()=>{s=Math.min(.8,s+.01);D.sap.scale=s;if(s<.8)setTimeout(g,40)};g()}},
 outro:[[FB,'It got bigger.'],[FG,'Things grow if you pay attention to them.'],[FB,'That’s a very Frog Girl thing to say.'],[FG,'Thank you.']],
 barks:[[2,'u named the rosebush didn’t u'],[1,'her name is Ms. Ribbons'],[2,'of course it is']]},
// ---- chapter 3
{n:3,title:'Amphibian rescue',xp:60,w:{grade:'grey'},
 intro:[[FG,'There are frogs stuck on the dry grass.'],[FG,'They’ll dry out if they stay there. Their skin breathes.'],[SYS,'Amphibian rescue: catch four frogs and get them to water.']],
 objs:[{t:'Scoop up the frogs',n:4,hint:()=>`walk Frog Girl into the frogs (they hop)`},{t:'Release them in a puddle',hint:()=>`walk Frog Girl into the water`}],
 setup(){D.frogs=[[-1.7,-1.2],[-2.5,.4],[-1.4,1.3],[-2.9,-.5]].map(([u,v])=>{[u,v]=dry(u,v);return add({img:SPR.frog,size:.15,u,v,h:0,sh:.06,hop:1+Math.random()*2,base:[u,v]})});D.pool=wetSpot(-1,-2,0);setGoals(D.frogs.map(f=>[f.u,f.v,.16]));think([[1,'puddle']])},
 tick(dt){const a=P[0];
  for(const f of D.frogs){if(f.held||f.free)continue;
   f.hop-=dt;if(f.hop<=0&&!f.jump){const d=dist(a,f.u,f.v),away=Math.atan2(f.v-a.v,f.u-a.u),an=d<.8&&!perk('herp',1)?away+(Math.random()-.5):Math.random()*6.3;
    let tu=f.u+Math.cos(an)*.35,tv=f.v+Math.sin(an)*.35;tu=Math.max(-3.2,Math.min(-.55,tu));tv=Math.max(-2.2,Math.min(2.2,tv));if(Math.hypot(tu-f.base[0],tv-f.base[1])>1.1){tu=f.base[0];tv=f.base[1]}
    f.jump={t:0,from:[f.u,f.v],to:[tu,tv]};f.flip=tu>f.u;f.hop=1.2+Math.random()*1.8;if(Math.random()<.3)G.blip([1400+Math.random()*300],{type:'sine',dur:.04,vol:.02})}
   hopStep(f,dt,2.2);
   if(cur()===0&&dist(a,f.u,f.v)<.3){practice('herp');f.held=1;f.jump=null;f.img=SPR.frog;f.h=0;f.stack=D.frogs.filter(q=>q.held).length;G.blip([660,880],{type:'triangle',gap:.05,dur:.07,vol:.06});prog(0);const n=D.frogs.filter(q=>q.held).length;chat(1,['gotcha','hi baby','two!!','last one, come here'][n-1])}}
  if(cur()===0)setGoals(D.frogs.filter(q=>!q.held).map(q=>[q.u,q.v,.16]));
  if(cur()===1){setGoals([[D.pool[0],D.pool[1],.26]]);if(still(a)&&W.wet(a.u,a.v)>110){D.frogs.forEach((f,i)=>{f.held=0;f.free=1;const an=i*1.6;f.u=a.u+Math.cos(an)*.12;f.v=a.v+Math.sin(an)*.12;f.jump={t:0,from:[f.u,f.v],to:[a.u+Math.cos(an)*.5,a.v+Math.sin(an)*.5]}});prog(1)}}
  for(const f of D.frogs)if(f.free&&f.jump)hopStep(f,dt,1.4)},
 outro:[[FG,'There you go. Breathe.'],[FG,'Everyone thinks it’s weird. The basement. The frogs. Me.'],{who:FB,ask:[{t:'“It’s not weird.”',fr:6,then:[[FG,'You don’t have to say that.'],[FB,'I know. I’m not.']]},{t:'“It’s a little weird. I like it.”',fr:9,flag:'likeweird',then:[[FG,'…'],[FG,'Okay. Okay, good.']]},{t:'“Why frogs?”',fr:5,then:[[FG,'They were here before the dinosaurs. They’re still here. They know how to adapt.'],[FG,'I want to know how they do it.']]}]}],
 barks:[[1,'careful careful careful'],[2,'they’re fast'],[1,'they’re scared. so would u be']]},
{n:3,title:'Gone fishing',xp:60,w:{grade:'grey'},
 intro:[[FB,'My dad says a man should know how to fish.'],[FG,'Do you know how to fish?'],[FB,'In the game, yeah. Out there I just watch him.']],
 objs:[{t:'Wade Fish Boy into a puddle',hint:()=>`walk Fish Boy into the water on his side`},{t:'Catch three things',n:3,hint:()=>D.bite?`${CLICK} anywhere, now!`:D.cast?'wait for the bobber to dip…':`${HOLD} Fish Boy and pick Cast`}],
 setup(){D.pool=wetSpot(1,1.6,0);setGoals([[D.pool[0],D.pool[1],.26]]);think([[2,'marlin']])},
 pie(who){return who===2&&cur()===1&&!D.cast&&!D.decide&&W.wet(P[1].u,P[1].v)>90?[['Cast','g:cast']]:[]},
 on(type,e){if(type==='pick'&&e.k==='cast'){const a=P[1];D.cast=1;D.wait=1.6+Math.random()*2.6;D.bob=add({img:SPR.bobber,size:.07,u:a.u+Math.cos(a.heading)*.42,v:a.v+Math.sin(a.heading)*.42,h:0,sh:0});G.blip([520,360],{type:'triangle',gap:.09,dur:.1,vol:.06})}
  if(type==='click'&&D.cast){e.used=true;if(D.bite)catchIt();else{G.SFX.cancel();toast('too early. it swam off');endCast()}}},
 tick(dt){const a=P[1];
  if(cur()===0){if(still(a)&&W.wet(a.u,a.v)>110){prog(0);setGoals([]);G.refreshPie();chat(2,'ok im in. its cold')}}
  else if(D.cast){D.wait-=dt;
   if(!D.bite&&D.wait<=0){D.bite=1;D.biteT=perk('fish',1)?1.8:1;G.blip([180,150],{type:'sawtooth',gap:.06,dur:.07,vol:.05})}
   if(D.bite){D.biteT-=dt;D.bob.h=-Math.abs(Math.sin(W.clock*28))*.03;if(D.biteT<=0){toast('it got away');endCast()}}
   else D.bob.h=.01*Math.sin(W.clock*4)}},
 outro:()=>flag('release')?[[FG,'You let it go.'],[FB,'It looked like it had somewhere to be.'],[FG,'…thank you.']]:[[FG,'You kept the frog.'],[FB,'It’s a video game frog.'],[FG,'Still.']],
 barks:[[1,'patience!!'],[2,'my dad would be so disappointed in this cast'],[1,'ur dad isn’t here']]},
// ---- chapter 4
{n:4,title:'Take a number',xp:70,w:{grade:'office'},
 intro:[[SYS,'Department of Motor Vehicles (Online). Your number is 52. Now serving 44.'],[FB,'They made the DMV a video game. And the game is the line.'],[FG,'We could wait together?'],[FB,'…I guess.']],
 objs:[{t:'Get in line at the fence',hint:()=>`bring them both to the fence`},{t:'Pass the time together',n:3,hint:()=>`${HOLD} someone → do something together`}],
 setup(){D.now=44;fenceGoals();think([[1,'bills'],[2,'bills']])},
 tick(){if(cur()===0){fenceGoals();if(atFence()){prog(0);setGoals([]);think([]);chat(3,'now serving 44')}}},
 on(type,e){if(cur()===1&&type==='act'&&e.soc){D.now=Math.min(52,D.now+(objs[1].c===2?52:3));prog(1);if(D.now<52)chat(3,'now serving '+D.now);draw()}},
 extra:()=>cur()>=1||phase==='outro'?`<span class="tix"><img class="px" src="game/ui/bills.png" alt=""> now serving <b>${D.now}</b> · your number <b>52</b></span>`:'',
 outro:[[SYS,'Now serving 52.'],[FB,'That was the best time I’ve ever had at the DMV.'],[FG,'Pretty sure no one has ever said that.'],[FB,'I haven’t really left the house in two years. This is the most I’ve gone anywhere.'],{who:FG,ask:[{t:'“This counts as going somewhere.”',fr:8,then:[[FB,'Does it?'],[FG,'I’m here. You’re here. That’s somewhere.']]},{t:'“Why not?”',fr:5,then:[[FB,'Everything out there is ending. Why get attached to it?']]},{t:'(lean on the fence, closer)',fr:9,flag:'lean',then:[[FB,'…'],[FB,'Hi.'],[FG,'Hi.']]}]}],
 barks:[[2,'number 44 has been at the window for nine minutes'],[1,'i love it here'],[2,'nobody loves it here'],[1,'i love it here with u']]},
{n:4,title:'Read the paper',xp:50,w:{grade:'office'},
 intro:[[SYS,'The paper has been delivered to Fish Boy’s yard.'],[FB,'Nobody reads the paper.'],[FG,'Read me the headlines!']],
 objs:[{t:'Pick up the paper',hint:()=>`walk Fish Boy to the newspaper`},{t:'Read it',hint:()=>''}],
 setup(){const [u,v]=dry(2.3,1.55);D.paper=add({mesh:MESH.prop_newspaper_closed,u,v,h:0,yaw:.6,sh:.08,scale:1.4});setGoals([[u,v,.2]]);think([[2,'newspaper']])},
 tick(){const a=P[1];if(cur()===0&&dist(a,D.paper.u,D.paper.v)<.35&&still(a)){D.paper.hidden=true;prog(0);sfx('place',.4,.9);W.act(2,'shrug');
  setTimeout(()=>newspaper('Sea level up again; coastal servers to merge',['Admins confirmed Tuesday that low-lying yards will be <i>consolidated</i> as water rises. Players are advised to back up their houses.','Also inside: local woman rescues 4 frogs, refuses interview · DMV wait times hit record low, “weirdly fun,” says man · Autumn event extended'],()=>prog(1)),900)}},
 outro:[[FB,'Coastal servers to merge. They’re flooding the map.'],[FG,'In the game too?'],[FB,'Of course in the game too. Even in here it’s ending.'],[FG,'Hey. Local woman rescues four frogs.'],[FB,'…yeah. I saw that one.']],
 barks:[[2,'the crossword is just the word FLOOD over and over'],[1,'that can’t be true'],[2,'it’s a little true']]},
// ---- chapter 5
{n:8,title:'Worth saving',xp:100,w:{grade:'storm',rain:.9,flood:.45},
 intro:[[SYS,'Server notice: sea level is rising. Coastal yards may flood.'],()=>{thunder();W.setFlood(.6)},[FB,'See? Why save anything. It all goes under anyway.'],[FG,'That’s not true.'],[FB,'It’s literally happening. Look at the yard.'],
  {who:FG,ask:[{t:'“Things adapt. Frogs did. Three hundred million years of it.”',fr:4,flag:'adapt',then:[[FB,'You’re not a frog.'],[FG,'I’m trying to be.']]},{t:'“Then why are you still here?”',fr:-6,flag:'harsh',then:[[FB,'…'],[FB,'Good question.']]},{t:'“Because you’re in it.”',fr:6,flag:'youre',then:[[FB,'Don’t.'],[FB,'Don’t make it about that.']]}]},
  [FB,'I need to log off for a minute.'],()=>{W.go(2,3.1,-2.1);W.setFlood(.78);pad('sad',4)}],
 objs:[{t:'Wait for him at the fence',hint:()=>`walk Frog Girl to the fence`},{t:'Call him back',hint:()=>`${CLICK} Frog Girl, then Fish Boy, to wave`},{t:'Say something kind',hint:()=>`${HOLD} someone → ${NAME[2]} › → Compliment`}],
 setup(){setGoals([[-.5,-1.4,.22]]);think([[1,'flowers']])},
 tick(){const a=P[0];if(cur()===0&&Math.abs(a.u)<.8&&still(a)){prog(0);setGoals([]);chat(1,'i’m still here');setTimeout(()=>chat(2,'…'),3000)}
  if(D.back&&cur()===2)fenceGoals();
  if(Math.random()<.002)thunder()},
 on(type,e){if(type!=='act')return;
  if(cur()===1&&(e.k==='wave'||e.k==='bye')){prog(1);D.back=1;setTimeout(()=>{W.go(2,.5,P[0].v);chat(2,'ok. ok i’m back');pad('hope',3)},900)}
  else if(cur()===2&&e.k==='comp')prog(2)},
 outro:()=>[[FB,flag('harsh')?'Sorry I left.':'You waited.'],[FG,'I’ll always wait at the fence.'],...(flag('ron_invited')?[[FB,'My dad’s supposed to come to the pier tomorrow. If there’s a pier.']]:[]),...(flag('tax_fixed')?[[FG,'The boat’s a vessel now. Vessels float.']]:[]),...(flag('yardfrogs')?[[FG,'The yard frogs made it to the pond. Four servers. Nobody carried them.']]:[]),...(flag('because')?[[FB,'You keep showing up.']]:[]),[FB,'I don’t know if anything is worth saving.'],[FB,'But I don’t want to log off.']],
 barks:[[1,'the water’s at the gnome'],[2,'i know'],[1,'my frogs are fine. they love this'],[2,'of course they do']]},
{n:8,title:'Dance in the rain',xp:120,w:{grade:'storm',rain:1,flood:.78},
 intro:[[FG,'Dance with me.'],[FB,'It’s pouring. The map is flooding.'],[FG,'So dance with me while it floods.']],
 objs:[{t:'Dance together',hint:()=>`${HOLD} someone → ${NAME[2]} › → Dance together`}],
 setup(){think([[1,'love'],[2,'love']]);if(Math.abs(P[1].u)>.9)W.go(2,.5,P[0].v);if(Math.abs(P[0].u)>.9)W.go(1,-.5,P[1].v)},
 on(type,e){if(type==='act'&&e.k==='pdance'&&cur()===0){think([]);pad('home',7,.034);setTimeout(()=>{W.setFlood(0);W.setRain(0);rainSound(0);W.setGrade(GRADE.dawn);pop(1,'love');pop(2,'love')},2200);setTimeout(()=>prog(0),6500)}},
 outro:()=>[[SYS,'The water is going down.'],[FG,'Same time tomorrow?'],{who:FB,ask:[{t:'“Same time tomorrow.”',fr:6,then:[]},{t:'“…yeah. Same time tomorrow.”',fr:6,then:[]},{t:'“Earlier. I’ll log on earlier.”',fr:9,flag:'earlier',then:[[FG,'Okay. Earlier.']]}]},[SYS,`<p>Chapter complete. The rest of the story happens on stage.</p>`]],
 end:true,barks:[[1,'!!!!'],[2,'i can’t dance'],[1,'nobody can. do it anyway']]}
];
// Odd jobs: small things to do with the yard objects, once each.
const ODD=[
 {k:'flamingo',who:2,label:'Kick the flamingo',done:'kicked the flamingo',xp:10,say:[2,'sorry flamingo']},
 {k:'roses',who:1,label:'Smell the roses',done:'smelled the roses',xp:10,say:[1,'ms. ribbons smells amazing today']},
 {k:'gnome',who:1,label:'Pat the gnome',done:'patted the gnome',xp:10,say:[1,'good gnome']},
 {k:'trash',who:2,label:'Take out the trash',done:'took out the trash',xp:10,say:[2,'look at me. contributing']},
 {k:'mailbox',who:1,label:'Check for more mail',done:'checked the mail',xp:10,say:[1,'just a coupon for frog food. score']},
 {k:'puddle',who:2,label:'Stomp in the puddle',done:'stomped in a puddle',xp:10,say:[2,'ok i get why she likes this']},
 {k:'ficus',place:'dmv',mesh:'Rubber_Tree_Plant',who:1,label:'Water the plastic ficus',done:'watered a plastic plant',xp:10,say:[1,'it’s the thought that counts']},
 {k:'chairs',place:'dmv',mesh:'Workbunnst_All_Purpose_Chair',who:2,label:'Sit in a different chair',done:'changed chairs',xp:10,say:[2,'this one has a better view of the clock. it’s still 2:40']},
 {k:'clock',place:'dmv',mesh:'Grandfather_Clock',who:1,label:'Wind the clock',done:'wound the clock',xp:10,say:[1,'it’s 2:41!! it’s 2:41!!']},
 {k:'fountain',place:'square',mesh:'Fountain_of_Tranquility',who:1,label:'Toss a coin in the fountain',done:'made a wish',xp:10,say:[1,'not telling what i wished']},
 {k:'jukebox',place:'square',mesh:'Whirl_N_Hurl_Retro_Jukebox',who:1,label:'Play the jukebox',done:'played the one record',xp:10,say:[1,'it’s the same record. i love it']},
 {k:'bus',place:'square',mesh:'School_Bus',who:2,label:'Read the bus timetable',done:'read the timetable',xp:10,say:[2,'the dunes stop is crossed out in pen. june did that']},
 {k:'scope',place:'pond',mesh:'Horrorwitz_Star_Track_Backyard_Telescope',who:2,label:'Look through the telescope',done:'looked at the old server',xp:10,say:[2,'you can see where the coast used to be']},
 {k:'bench',place:'pond',mesh:'Parque_Fresco_del_Aire_Bench',who:2,label:'Sit on the bench a while',done:'sat a while',xp:10,say:[2,'ok it’s nice here. don’t tell her']},
 {k:'daffodils',place:'pond',mesh:'Daffodils',who:1,label:'Count the daffodils',done:'counted daffodils',xp:10,say:[1,'eleven. one is a weed. i’m counting it']},
 {k:'boombox',place:'pier',mesh:'Down_Wit_Dat_BoomBox',who:1,label:'Turn on the boombox',done:'played a beach song',xp:10,say:[1,'the tape is called SUMMER FOREVER. ok']},
 {k:'deckchair',place:'pier',mesh:'Deckchair_By_Survival',who:1,label:'Lie in a deckchair',done:'sunbathed in a flood',xp:10,say:[1,'i’m a lizard now. cold-blooded. adapting']},
 {k:'bait',place:'pier',mesh:'prop_bag_fish',who:2,label:'Check the bait bag',done:'checked the bait',xp:10,say:[2,'it’s just one sad minnow. i’m releasing him']}
];
const BADGES=[
 ['first','first contact','wave across the fence','computer'],['mail','postal service','deliver the mail','mailbox'],['garden','green thumb','water three plants','sprinkler'],
 ['frogs','four frogs, one basement','rescue the frogs','puddle'],['boot','angler','catch a boot','marlin'],['odd','odd job','do every odd job','idea'],
 ['friends','close','reach 75 friendship','love'],['story','same time tomorrow','finish the story','flowers']];
const decorOf=n=>decor.find(d=>d.name===n);
let D={},objs=[],phase='off';
const cur=()=>objs.findIndex(o=>o.c<(o.n||1));
function hopStep(f,dt,sp){if(!f.jump)return;f.jump.t+=dt*sp;const k=Math.min(1,f.jump.t);f.u=f.jump.from[0]+(f.jump.to[0]-f.jump.from[0])*k;f.v=f.jump.from[1]+(f.jump.to[1]-f.jump.from[1])*k;f.h=Math.sin(k*Math.PI)*.18;f.img=k<1?SPR.frogUp:SPR.frog;if(k>=1){f.jump=null;f.h=0}}
function badge(k){if(st.badges[k])return;const b=BADGES.find(x=>x[0]===k);if(!b)return;st.badges[k]=1;save();setTimeout(()=>{toast(`<img class="px bi" src="game/ui/${b[3]}.png" alt=""> badge · <b>${b[1]}</b>`);sfx('accept',.4,1.2)},1600);draw()}
function prog(i,amount=1){
 const o=objs[i];if(!o||o.c>=(o.n||1)||i!==cur())return;
 o.c=Math.min(o.n||1,o.c+amount);
 if(o.c>=(o.n||1)){sfx('accept',.55);if(cur()<0)setTimeout(finish,800);else{const n=objs[cur()];if(n&&n.hint)setTimeout(draw,50)}}else ding();
 draw()
}
let barkT=0;
function begin(i){
 clearList(mine);setGoals([]);think([]);D={};objs=[];choiceEl.hidden=true;
 if(i>=Q.length){phase='free';if(here==='yard')weather({grade:'dawn'});draw();return}
 const q=Q[i];phase='intro';objs=q.objs.map(o=>({...o,c:0}));draw();
 const go=()=>{weather(q.w||{});chain(S(q.intro),q.title,()=>{if(!st.on)return;phase='play';q.setup&&q.setup();draw();G.wake();barkT=12})};
 const open=()=>{if(st.seenCh!==q.n){st.seenCh=q.n;save();weather(q.w||{});const [name,line]=CH[q.n];chapterCard(q.n,name,line,go)}else go()};
 const pl=q.place||'yard';if(pl!==here)travel(pl,open);else open()
}
function finish(){
 const q=Q[st.m];if(phase!=='play')return;phase='outro';setGoals([]);think([]);draw();
 const k=['first','mail','','','','garden','frogs','','','','',''][st.m];if(k)badge(k);
 chain(S(q.outro),q.title,()=>{
  clearList(mine);reward(q.xp,4,`quest complete · ${q.title}`);st.m++;save();
  if(q.end){badge('story');setTimeout(()=>{if(st.on)credits()},4800);return}
  setTimeout(()=>{if(st.on)begin(st.m)},1100)
 })
}
function reward(xp,fr,label){const before=lvl();st.xp+=xp;st.fr=Math.min(100,st.fr+fr);save();toast(`${label} <b>+${xp} XP</b>`);sfx('money',.45);levelCheck(before);if(st.fr>=75)badge('friends');draw()}
function levelCheck(before){
 const now=lvl();if(now<=before)return;st.pts=(st.pts||0)+(now-before);save();setTimeout(()=>{drawSkills();toast(`skill point${now-before>1?'s':''} · <b>K</b> to spend`)},2600);
 const opened=Object.entries(UNLOCK).filter(([k,n])=>n===now).map(([k])=>UNLOCK_NAME[k]);
 setTimeout(()=>{fanfare();toast(`<span class="big1">level ${now}</span><span>${LEVELS[now-1][1]}${opened.length?' · new: '+opened.join(', '):''}</span>`,true);pop(1,'star');pop(2,'star')},900)
}
function endCast(){if(D.bob)drop(D.bob);D.bob=null;D.cast=0;D.bite=0;G.refreshPie()}
function catchIt(){
 const n=objs[1].c,a=P[1];
 if(n===2){ // the last bite is a frog: keep it, or let it go for her
  const fr=add({img:SPR.frog,size:.15,u:D.bob.u,v:D.bob.v,h:0,sh:0});fr.fly={t:0,from:[fr.u,fr.v,0],to:2};endCast();D.decide=1;
  setTimeout(()=>chain([[FB,'Oh. It’s a frog.'],{who:FB,ask:[{t:'Keep it',flag:'keep',fr:-3,then:[[FB,'Dinner.'],[FG,'…']]},{t:'Let it go, for her',flag:'release',fr:9,then:[[FB,'Go on. She’d want you in the water.']]}]}],'Gone fishing',()=>{
   if(flag('release')){fr.held=0;fr.free=1;fr.fly=null;fr.u=a.u+.3;fr.v=a.v;fr.h=0;fr.jump={t:0,from:[fr.u,fr.v],to:[fr.u+.5,fr.v+.2]};D.frog=fr}else drop(fr);D.decide=0;prog(1)}),900);return}
 const [name,img]=n===0?['an old boot',SPR.boot]:['a fish',SPR.fish];if(n===0)badge('boot');
 const q=add({img,size:.2,u:D.bob.u,v:D.bob.v,h:0,sh:0});q.fly={t:0,from:[q.u,q.v,0],to:2,done:()=>setTimeout(()=>drop(q),1100)};
 practice('fish');toast(`caught ${name}!`);sfx('place',.4,1.4);chat(2,n===0?'a boot. classic':'A FISH');endCast();prog(1)
}

// ---------- the yard objects ----------
function placeDecor(){
 if(decor.length||!ready)return;
 const spots=[['flamingo','Pink_Flamingo',2.45,-1.85,2.6],['roses','RoseBush',-2.75,-.35,0],['gnome','prop_gnome',-1.35,2.05,.6],['trash','outdoor_trash_can',3.15,-2.35,-1.57],['flowers','Wildflowers',-2.35,1.55,0],['mailbox','mailbox',-2.1,-1.25,Math.PI/2],['lamp1','Garden_Lamp_by_Lunatech',-.55,-2.1,0],['lamp2','Garden_Lamp_by_Lunatech',.55,2.3,0],['tulips','Tulips',-1.05,-2.3,0],['hedge1','Boxwood_Hedge',1.9,-2.9,0],['hedge2','Boxwood_Hedge',2.7,-2.9,0],['llama','Surplus_Llama_Lawn_Ornament',3.6,1.4,-.6],['sprinkler','Sprinkler',-1.9,.35,0]];
 for(const [name,mesh,u0,v0,yaw] of spots){if(!MESH[mesh])continue;const [u,v]=dry(u0,v0),sc=name==='llama'?.62:1;add({name,mesh:MESH[mesh],u,v,h:0,yaw,scale:sc,sh:Math.min(.5,(MESH[mesh].h||.4)*.45*sc)},decor)}
}
const oddNear=(o,who)=>{if(o.place){if(o.place!==here)return null;const a=P[who-1];let best=null,bd=1.05;for(const q of scenery)if(q.mesh&&!q.hidden&&meshName(q)===o.mesh){const d=Math.hypot(q.u-a.u,q.v-a.v);if(d<bd){bd=d;best=q}}return best}if(o.k==='puddle')return W.wet(P[1].u,P[1].v)>110?P[1]:null;const d=decorOf(o.k);return d&&dist(P[who-1],d.u+(o.k==='mailbox'?.3:0),d.v)<.95?d:null};

// =====================================================================================================================
// ---------- the town: places, townspeople, skills, dialogue trees ----------
// Built from docs/game-design-mda.md. Ranked aesthetics: narrative, fellowship, expression, discovery, submission.
// Places are spokes off the Route 0 bus stop. Townspeople are Sims bodies baked from Create-a-Sim parts.
// Skills grow with use and with a free point per level. Every perk adds a verb or a line, never a percentage.
// =====================================================================================================================
const SKILLS=[
 {k:'herp',name:'Herpetology',who:1,icon:'puddle',perks:[['Slow hands','frogs stop fleeing when she walks, so you scoop instead of chase'],['Field notes','inspect animals and places; her field notes start talking in conversations'],['Relocate','carry a colony between places, and show him the pond']]},
 {k:'fish',name:'Fishing',who:2,icon:'marlin',perks:[['Patient cast','a longer bite window, and a quiet “(wait)” in conversations'],['Catch and release','a Release verb that she notices'],['Read the water','see where the water will reach next, and wade out without logging off']]},
 {k:'garden',name:'Gardening',who:0,icon:'sprinkler',perks:[['Regulars','water any plant in any place'],['Cuttings','take a cutting from Ms. Ribbons and plant it anywhere'],['Marsh line','plant salt grass that holds the water back']]},
 {k:'charisma',name:'Charisma',who:0,icon:'love',perks:[['Try again','retry one failed conversation each day'],['Read the room','see moods, and which answers will land'],['Bring someone','invite a townsperson to another place']]},
 {k:'logic',name:'Logic / Forms',who:0,icon:'bills',perks:[['Clean copy','loose forms drift to you'],['Appeal','reopen a rejected outcome'],['New form','file something that doesn’t exist yet']]},
 {k:'music',name:'Creativity / Music',who:0,icon:'star',perks:[['Hum','hum the fence song; people stop and listen'],['Songbook','sing a line back to someone who said it'],['Duet','a two-person song that pulls the weather toward dawn']]}
];
const SKNAME=Object.fromEntries(SKILLS.map(s=>[s.k,s.name]));
const TIERS=[2,5,8];
if(!st.sk){st.sk={herp:2,fish:1,garden:2,charisma:1,logic:3,music:2};st.pts=Math.max(0,lvl()-1)}st.prac=st.prac||{};st.pts=st.pts||0;
st.places=st.places||{yard:1};st.npc=st.npc||{};st.planted=st.planted||{};st.day=st.day||'';st.retry=st.retry||0;st.met=st.met||{};st.songs=st.songs||[];
const sk=k=>st.sk[k]||0, perk=(k,t)=>sk(k)>=TIERS[t-1];
function practice(k,n=1){
 if(sk(k)>=10)return;st.prac[k]=(st.prac[k]||0)+n;const need=3+sk(k);
 if(st.prac[k]>=need){st.prac[k]-=need;raise(k,'practice')}save();drawSkills()
}
function raise(k,why){
 const before=sk(k);st.sk[k]=Math.min(10,before+1);const t=TIERS.indexOf(st.sk[k]);save();
 const s=SKILLS.find(x=>x.k===k);
 if(t>=0){fanfare();toast(`<span class="big1">${s.perks[t][0]}</span><span>${s.name} ${st.sk[k]} · ${s.perks[t][1]}</span>`,true);G.refreshPie()}
 else{ding();toast(`<img class="px bi" src="game/ui/${s.icon}.png" alt=""> ${s.name} <b>${st.sk[k]}</b>${why==='practice'?' · from practice':''}`)}
 drawSkills()
}
const today=()=>new Date().toISOString().slice(0,10);
function newDay(){if(st.day!==today()){st.day=today();st.retry=0;save()}}

// ---------- places ----------
// [name in the chat, ground, grade, flood, props [mesh,u,v,yaw,(scale)], who lives there]
const PLACES={
 yard:{name:'the yard',line:'home server · two houses, one fence',ground:'yard',grade:'day',flood:0,props:[],npcs:['ron']},
 dmv:{name:'DMV (Online)',line:'window 4 · it is always 2:40 pm',ground:'dmv',grade:'office',flood:0,
  props:[['Mesquite_Desk_Table',-2.5,-.6,Math.PI/2],['Moneywell_Computer',-2.5,-.95,-Math.PI/2,1,.78],['Posture_Plus_Office_Chair',-3.5,-.6,-Math.PI/2],['Monochrome_TV',-2.6,1.4,Math.PI/2],['Grandfather_Clock',-3.1,-1.9,Math.PI/2],['Rubber_Tree_Plant',-1.4,-2.2,0],
   ['Workbunnst_All_Purpose_Chair',1.6,-1.6,Math.PI],['Workbunnst_All_Purpose_Chair',1.6,-.95,Math.PI],['Workbunnst_All_Purpose_Chair',1.6,-.3,Math.PI],['Workbunnst_All_Purpose_Chair',1.6,.35,Math.PI],['Workbunnst_All_Purpose_Chair',1.6,1,Math.PI],
   ['NuMica_Folding_Card_Table',2.7,1.9,0],['Jade_Plant',2.7,1.9,0,.8,.75],['Spider_Plant',2.9,-2.3,0]],npcs:['bern','gus']},
 square:{name:'Route 0',line:'the bus stop in the middle of everything',ground:'square',grade:'grey',flood:0,
  props:[['School_Bus',3.6,-.6,Math.PI/2],['Parque_Fresco_del_Aire_Bench',1.7,-1.9,Math.PI],['Garden_Lamp_by_Lunatech',1.1,-2.2,0],['Garden_Lamp_by_Lunatech',-1.1,-2.2,0],
   ['Fountain_of_Tranquility',-2.4,.4,0],['Boxwood_Hedge',-1.3,2.2,0],['Boxwood_Hedge',-2.1,2.2,0],['Boxwood_Hedge',-2.9,2.2,0],['Whirl_N_Hurl_Retro_Jukebox',-3.2,-1.6,Math.PI/2],['mailbox',-1.6,-1.7,Math.PI/2],['Standard_Car',-4.4,2.8,0],['Tulips',1.4,2,0],['outdoor_trash_can',2.4,1.9,0]],npcs:['june','priya','busker']},
 pond:{name:'the night pond',line:'behind the sorting facility · forty-one frogs, give or take',ground:'pond',grade:'night',flood:0,
  props:[['Parque_Fresco_del_Aire_Bench',1.8,1.4,0],['Horrorwitz_Star_Track_Backyard_Telescope',2.4,-1.4,2.4],['Garden_Lamp_by_Lunatech',1.1,1.9,0],['Garden_Lamp_by_Lunatech',-1.2,-1.9,0],
   ['Daffodils',-1.4,1.7,0],['Nasturtium',-1.2,-1.1,0],['Pink_Flamingo',-3.4,1.3,.9],['Moneywell_Computer',-3.35,1.6,1.4]],npcs:['vas']},
 pier:{name:'Low Tide Pier',line:'the merged coastal server · the water is up to the pilings',ground:'beach',grade:'gold',flood:.5,
  props:[['Deckchair_By_Survival',-1.4,-1.5,.4],['Deckchair_By_Survival',-1.4,-.7,.4],['Down_Wit_Dat_BoomBox',-1,-1.1,0],['Diving_Board',2.25,.9,Math.PI/2,1.2,.05],
   ['Echinopsis_Maximus_Cactus',-1.6,1.8,0],['outdoor_trash_can',1.2,-2.2,0],['prop_bag_fish',1.4,-1.6,0]],npcs:['teodor','ron@pier']}
};
const ORDER=['yard','square','dmv','pond','pier'];
const NEED={square:'finish “Window 4”',dmv:'finish “Read the paper”',pond:'finish “Route 0”',pier:'finish “Frog census”'};
let here='yard',scenery=[],travelling=false;

// ---------- townspeople ----------
// voice: [rate, pitch range] on the vocal chops; female voices use her loop, male voices his.
const PEOPLE={
 ron:{name:'Ron Ferrante',home:'yard',spot:[3.2,-1.2],side:2,voice:[.74,.03],mood:'tired',
  barks:['The gutters won’t clean themselves.','Your mother would’ve liked the frogs.','I fixed the bilge pump. No reason.','You eat today?']},
 bern:{name:'Bernadette',home:'dmv',spot:[-3.05,-.6],side:1,voice:[1.02,.04],face:0,mood:'flat',
  barks:['Number?','The kiosk goes in Thursday.','Pen’s on a chain for a reason.','Next.']},
 gus:{name:'gus_fromthe_2000s',home:'dmv',spot:[2.05,.35],side:2,voice:[.9,.05],mood:'afk',wander:[[2.05,.35],[2.05,-.95],[2.4,1.4]],
  barks:['brb','still here','is it still 2:40','lol i’ve been in this line since launch']},
 june:{name:'June',home:'square',spot:[2.5,-.3],side:2,voice:[.92,.02],mood:'calm',wander:[[2.5,-.3],[2.2,.9],[2.8,-1.2]],
  barks:['Route 0. One loop. Always has been.','Pier stop’s wet again.','The dunes stop isn’t there anymore.','Exact change or a good story.']},
 priya:{name:'Priya',home:'square',spot:[-1.9,-1.1],side:1,voice:[1.1,.06],mood:'wry',wander:[[-1.9,-1.1],[-1.5,.6],[-2.6,1.3]],
  barks:['I have a whole box of letters with nowhere to go.','The group chat is just flood pics now.','You’re on mail today, right?','Sorting is a love language.']},
 busker:{name:'luis_plays_sometimes',home:'square',spot:[-3,-.9],side:1,voice:[.86,.05],mood:'hum',
  barks:['Requests? I know four songs.','This jukebox only plays one record.','I play here till the bus comes.']},
 vas:{name:'Dr. Imogen Vas',home:'pond',spot:[-3,1.55],side:1,voice:[1.04,.03],mood:'busy',
  barks:['Data first, feelings in the discussion section.','Is that a new one? Log it.','Grant’s due Friday. Frogs don’t care.']},
 teodor:{name:'Teodor',home:'pier',spot:[1.9,-1.5],side:2,voice:[.82,.05],mood:'hopeful',wander:[[1.9,-1.5],[1.8,-2.3],[2.1,-.9]],
  barks:['No swimming past the pilings! …There are no pilings.','One more summer. That’s all I want.','Water’s warm. That’s the problem.']}
};
let people={};let tagsEl=null;
async function loadPeople(){
 if(Object.keys(people).length)return;
 try{
  const buf=await (await fetch('game/npcs.bin')).arrayBuffer();
  const data=await new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('deflate'))).json();
  for(const [k,d] of Object.entries(data)){const P0=PEOPLE[k];if(!P0)continue;const im=await loadImg('game/'+d.tex);if(!im)continue;
   const n=W.addNpc({...d,tex:toEngine(im),key:k,u:P0.spot[0],v:P0.spot[1],hidden:true,size:1});
   const [rate,range]=P0.voice,male=d.body==='ma';
   G.voice(n.aid,P0.name,male,{rate,range,lilt:.05,pool:male?[0,21]:[0,16],vol:.2},{base:male?120:260,range:.08,every:3,wave:male?'sawtooth':'triangle',vol:.12});
   people[k]=n;n.P=P0;n.wT=3+Math.random()*6;n.barkT=8+Math.random()*20
  }
 }catch(e){console.warn('townspeople',e)}
 tagsEl=document.createElement('div');tagsEl.className='ntags';hud.append(tagsEl);
 for(const [k,n] of Object.entries(people)){const t=document.createElement('div');t.className='tag ntag';t.textContent=n.P.name;tagsEl.append(t);n.tagEl=t}
 showPeople()
}
function inPlace(k){
 const n=people[k];if(!n)return false;
 if(k==='ron')return (here==='yard'&&st.m>=10)||(here==='pier'&&flag('ron_invited'));
 if(k==='gus'&&flag('gus_left'))return false;
 if(here==='pier'&&k==='ron')return flag('ron_invited');
 if(st.inviting===k)return true;
 return n.P.home===here
}
function showPeople(){
 for(const [k,n] of Object.entries(people)){
  const vis=st.on&&inPlace(k);n.hidden=!vis;
  if(vis){let [u,v]=n.P.spot;if(k==='ron'&&here==='pier')[u,v]=[2.1,1.5];if(st.inviting===k&&n.P.home!==here)[u,v]=[n.P.side===1?-1.6:1.6,1.2];n.u=u;n.v=v;n.target=null;n.look=0;n.face=n.P.face}
 }
}
function mood(n){const m=st.npc[n.key]||0;return m>=60?'love':m>=30?'plus':m<0?'minus':'idea'}
function npcTick(dt){
 if(!tagsEl)return;
 const r=G.canvas.getBoundingClientRect(),kx=r.width/G.canvas.width,ky=r.height/G.canvas.height;
 for(const [k,n] of Object.entries(people)){
  if(n.hidden||!st.on||travelling){n.tagEl.style.display='none';continue}
  const [x,y]=W.screen(n.u,n.v,(n.body==='fa'?1.72:1.9)*n.size+.12);n.tagEl.style.display='';n.tagEl.style.transform=`translate(${r.left+x*kx}px,${r.top+y*ky}px) translate(-50%,-100%)`;
  n.tagEl.classList.toggle('m',perk('charisma',2));n.tagEl.dataset.mood=perk('charisma',2)?({love:'♥',plus:'+',minus:'−',idea:'·'})[mood(n)]:'';
  // look at whoever is close; wander between their spots; say something in the chat now and then
  const near=[P[0],P[1]].map((a,i)=>[Math.hypot(a.u-n.u,a.v-n.v),i+1]).sort((a,b)=>a[0]-b[0])[0];
  n.look=near[0]<1.6?near[1]:0;
  if(!inStory&&!talking){n.wT-=dt;if(n.wT<=0&&n.P.wander){n.wT=6+Math.random()*9;const w=n.P.wander[Math.random()*n.P.wander.length|0];n.target=[w[0],w[1]]}
   n.idleT=(n.idleT??(5+Math.random()*12))-dt;if(n.idleT<=0&&!n.target){n.idleT=10+Math.random()*16;n.act={k:Math.random()<.5?'shrug':'laugh',t:0,dur:2.4}}
   n.barkT-=dt;if(n.barkT<=0){n.barkT=24+Math.random()*30;if(near[0]<3.2)chatNpc(n,n.P.barks[Math.random()*n.P.barks.length|0])}}
 }
}
function chatNpc(n,text){if(!st.on)return;const l=document.createElement('div');l.className='cl wn';l.innerHTML=`<b>${n.P.name}</b> ${text}`;chatEl.append(l);while(chatEl.children.length>4)chatEl.firstChild.remove();setTimeout(()=>l.classList.add('old'),9000);setTimeout(()=>l.remove(),14000);G.chatter(n.aid,Math.min(5,1+text.length/10|0),120)}

// ---------- travel ----------
function placeScenery(){
 for(const q of scenery)drop(q);scenery=[];
 const pl=PLACES[here];
 for(const [mesh,u,v,yaw,scale,h] of pl.props){if(!MESH[mesh])continue;scenery.push(add({mesh:MESH[mesh],u,v,h:h||0,yaw,scale:scale||1,sh:Math.min(.6,(MESH[mesh].h||.4)*.4*(scale||1)),scen:1},fx))}
 for(const [u,v] of (st.planted[here]||[]))if(MESH.RoseBush)scenery.push(add({mesh:MESH.RoseBush,u,v,h:0,scale:.7,sh:.2,planted:1},fx));
 if(here==='pond')for(let i=0;i<22;i++)scenery.push(add({img:SPR.fly,size:.025,u:(Math.random()-.5)*6,v:(Math.random()-.5)*5,h:.3+Math.random()*1.2,ff:Math.random()*6.3,ffly:1},fx));
 if(here==='yard'&&st.flags.colony)for(let i=0;i<5;i++)scenery.push(add({img:SPR.frog,size:.13,u:-3.3-Math.random()*1,v:-2+i*.95+(Math.random()-.5)*.4,h:0,sh:.05,yfrog:1,hop:1+Math.random()*4},fx));
 if(here==='pier'&&perk('garden',3)&&st.flags.marsh)W.setFlood(.36);
 for(const d of decor)d.hidden=!st.on||here!=='yard';
}
function arrive(k){
 here=k;st.here=k;save();const pl=PLACES[k];
 W.setPlace(pl.ground);
 W.setGrade(GRADE[pl.grade]);W.setFlood(pl.flood,true);W.setRain(0);rainSound(0);leafFall=false;
 for(const [i,a] of [[0,P[0]],[1,P[1]]]){a.u=i?1.02:-1.02;a.v=0;a.target=null;a.heading=i?Math.PI-.31:.34}
 if(st.inviting&&PEOPLE[st.inviting]&&PEOPLE[st.inviting].home===k)st.inviting=null;
 placeScenery();showPeople();ambience(k);draw();
 if(st.inviting&&people[st.inviting])setTimeout(()=>chatNpc(people[st.inviting],({ron:'Huh. So this is where you go.',bern:'I haven’t been outside the DMV in nineteen years. It’s bright.',june:'Feels weird not driving.',priya:'I’m adding this to the group chat.',vas:'Fine. Field trip. Data still due Friday.',teodor:'No lifeguard here. I’m on duty anyway.',busker:'Good acoustics.',gus:'whoa. outside-ish.'})[st.inviting]||'Hi.'),3200);
}
function travel(k,done){
 if(travelling)return;if(k===here){done&&done();return}
 travelling=true;G.closePie();const pl=PLACES[k];
 cardEl.innerHTML=`<div><span class="n">route 0 · next stop</span><b>${pl.name}</b><i>${pl.line}</i></div>`;cardEl.hidden=false;cardEl.classList.remove('out');
 G.blip([392,330,262],{type:'triangle',gap:.16,dur:.2,vol:.05});setTimeout(()=>sfx('place',.3,.6),500);
 setTimeout(()=>{arrive(k);if(!st.met[k]){st.met[k]=1;save();practice('charisma')}},700);
 setTimeout(()=>cardEl.classList.add('out'),calm?1500:2200);
 setTimeout(()=>{cardEl.hidden=true;travelling=false;G.wake();if(k!=='yard'&&!st.badges['tourist']&&ORDER.every(p=>st.met[p]||p==='yard'))badge('tourist');done&&done()},calm?1800:2900)
}
function ambience(k){if(k==='pond')pad('sad',4,.018);else if(k==='pier')pad('hope',4,.018);else if(k==='dmv')G.blip([1046],{type:'sine',dur:.4,vol:.02})}
// The bus timetable: where you can go, and what it takes to open the rest.
const mapEl=document.createElement('div');mapEl.className='routes';mapEl.hidden=true;hud.append(mapEl);mapEl.addEventListener('click',e=>e.stopPropagation());
const mapBtn=document.createElement('button');mapBtn.type='button';mapBtn.className='txt';mapBtn.textContent='route 0';mapBtn.title='Places (M)';mapBtn.hidden=true;tools.prepend(mapBtn);
function drawMap(){
 mapEl.innerHTML=`<div class="rhead"><b>Route 0</b><i>one loop · every stop on the server</i><button class="x" type="button" aria-label="Close">×</button></div><ol>`+ORDER.map(k=>{const p=PLACES[k],open=st.places[k],now=k===here;
  return `<li class="${now?'now':open?'':'shut'}"><span class="dot"></span><button type="button" data-k="${k}" ${!open||now?'disabled':''}><b>${p.name}</b><i>${now?'you are here':open?p.line:'closed · '+NEED[k]}</i></button></li>`}).join('')+`</ol>`;
 mapEl.querySelector('.x').onclick=()=>{mapEl.hidden=true};
 mapEl.querySelectorAll('button[data-k]').forEach(b=>b.onclick=()=>{mapEl.hidden=true;G.SFX.pick();travel(b.dataset.k)})
}
mapBtn.addEventListener('click',e=>{e.stopPropagation();if(inStory||talking)return;drawMap();mapEl.hidden=!mapEl.hidden;G.SFX.page()});
function openPlace(k){if(st.places[k])return;st.places[k]=1;save();setTimeout(()=>{toast(`<img class="px bi" src="game/ui/idea.png" alt=""> new stop on Route 0 · <b>${PLACES[k].name}</b>`);sfx('accept',.4,.9)},2200);drawMap()}

// ---------- skills panel ----------
const skEl=document.createElement('div');skEl.className='skills';skEl.hidden=true;hud.append(skEl);skEl.addEventListener('click',e=>e.stopPropagation());
const skBtn=document.createElement('button');skBtn.type='button';skBtn.className='txt';skBtn.textContent='skills';skBtn.title='Skills (K)';skBtn.hidden=true;tools.prepend(skBtn);
function drawSkills(){
 skBtn.classList.toggle('pts',st.pts>0);skBtn.textContent=st.pts>0?`skills · ${st.pts}`:'skills';
 if(skEl.hidden)return;
 skEl.innerHTML=`<div class="rhead"><b>Skills</b><i>${st.pts?`${st.pts} free point${st.pts>1?'s':''} · one per level`:'they grow when you use them'}</i><button class="x" type="button" aria-label="Close">×</button></div>`+
 SKILLS.map(s=>{const v=sk(s.k),pr=st.prac[s.k]||0,need=3+v;
  return `<section><header><img class="px" src="game/ui/${s.icon}.png" alt=""><b>${s.name}</b><span class="who">${s.who===1?'frog_girl':s.who===2?'fish_boy':'both'}</span><em>${v}/10</em>${st.pts&&v<10?`<button type="button" class="add" data-k="${s.k}" aria-label="Add a point to ${s.name}">+</button>`:''}</header>
  <div class="pips">${Array.from({length:10},(_,i)=>`<i class="${i<v?'on':''}${TIERS.includes(i+1)?' t':''}"></i>`).join('')}</div>
  <div class="prac" title="practice toward the next point"><i style="width:${v>=10?100:pr/need*100}%"></i></div>
  <ol>${s.perks.map(([n,d],t)=>`<li class="${v>=TIERS[t]?'got':''}"><span>${TIERS[t]}</span><b>${n}</b> · ${d}</li>`).join('')}</ol></section>`}).join('');
 skEl.querySelector('.x').onclick=()=>{skEl.hidden=true};
 skEl.querySelectorAll('.add').forEach(b=>b.onclick=()=>{if(st.pts<1)return;st.pts--;raise(b.dataset.k,'point');save();drawSkills()})
}
skBtn.addEventListener('click',e=>{e.stopPropagation();skEl.hidden=!skEl.hidden;drawSkills();G.SFX.page()});
addEventListener('keydown',e=>{if(!st.on||e.altKey||e.ctrlKey||e.metaKey||e.repeat||inStory||talking)return;if(e.target.closest&&e.target.closest('input,textarea'))return;
 const k=e.key.toLowerCase();if(k==='k'){skEl.hidden=!skEl.hidden;drawSkills()}else if(k==='m'){drawMap();mapEl.hidden=!mapEl.hidden}else if(k==='escape'){skEl.hidden=true;mapEl.hidden=true}});

// ---------- dialogue trees ----------
// A node: {who, line | branch:[{if,line,next}], aside:{skill,min,line}, opts:[{t,if,check,fx,next,pass,fail}], next, fx, sticky}
// who: 'me' (whichever lead is talking), 'npc', 1, 2, 3. check {skill,min} is a hard gate; {skill,dc} is a roll.
let talking=false;
const INNER={herp:4,fish:5,garden:6,charisma:7,logic:8,music:9};
for(const [k,id] of Object.entries(INNER))G.voice(id,SKNAME[k].toUpperCase(),false,null,null);
function cond(c,ctx){
 if(!c)return true;
 return c.split('&').every(p=>{p=p.trim();let neg=false;if(p[0]==='!'){neg=true;p=p.slice(1)}
  let m=p.match(/^(\w+)\s*(>=|<=|>|<)\s*(-?\d+)$/),r;
  if(m){const [_,a,op,b]=m;const v=a==='fr'?st.fr:a==='lv'?lvl():a==='npc'?(st.npc[ctx.npc]||0):a==='m'?st.m:a in st.sk?sk(a):0;r=op==='>='?v>=+b:op==='<='?v<=+b:op==='>'?v>+b:v<+b}
  else if(p[0]==='@')r=here===p.slice(1);else r=!!st.flags[p];return neg?!r:r})
}
const chance=c=>Math.max(.15,Math.min(.95,.6+(sk(c.skill)-c.dc)*.1));
function applyFx(f,ctx){
 if(!f)return;if(f.flag)for(const x of [].concat(f.flag))st.flags[x]=1;
 if(f.fr)setTimeout(()=>friendship(f.fr),200);if(f.npc){st.npc[ctx.npc]=(st.npc[ctx.npc]||0)+f.npc;if(people[ctx.npc]&&f.npc>0)pop(ctx.me,'plus')}
 if(f.xp){const before=lvl();st.xp+=f.xp;levelCheck(before);toast(`<b>+${f.xp} XP</b>`)}
 if(f.prac)practice(f.prac);if(f.run)f.run(ctx);save();draw()
}
function talk(tree,start,ctx,done){
 newDay();talking=true;inStory=true;W.hold(true);
 const T=Object.fromEntries(tree.map(n=>[n.id,n])),seen=ctx.seen||(ctx.seen={});
 const spk=w=>w==='npc'?people[ctx.npc].aid:w==='me'?ctx.me:w;
 if(people[ctx.npc]){people[ctx.npc].look=ctx.me;people[ctx.npc].target=null}
 const end=()=>{talking=false;inStory=false;W.hold(false);choiceEl.hidden=true;G.refreshPie();done&&done(ctx)};
 const go=id=>{
  if(!id||id==='END')return end();
  const n=T[id];if(!n)return end();seen[id]=(seen[id]||0)+1;
  let line=n.line,next=n.next;
  if(n.branch){const b=n.branch.find(b=>b.else||cond(b.if,ctx));line=b.line;next=b.next}
  if(n.fx)applyFx(n.fx,ctx);
  const after=()=>{
   if(n.aside&&sk(n.aside.skill)>=n.aside.min){G.say(INNER[n.aside.skill],'inner voice',[`<p>${n.aside.line}</p>`],()=>{practice(n.aside.skill);showOpts()});return}
   showOpts()
  };
  const showOpts=()=>{
   const opts=(n.opts||[]).filter(o=>cond(o.if,ctx)&&!(o.once&&seen['opt:'+id+o.t]));
   if(!opts.length)return go(next);
   choose(opts,ctx,o=>{seen['opt:'+id+o.t]=1;
    if(o.check&&o.check.dc!=null){const p=chance(o.check),ok=Math.random()<p;practice(o.check.skill);
     toast(`${SKNAME[o.check.skill]} check · <b>${ok?'success':'failed'}</b>`);if(ok){G.blip([660,990],{type:'triangle',gap:.06,dur:.1,vol:.06})}else G.SFX.cancel();
     if(!ok&&perk('charisma',1)&&st.retry<1){st.retry++;save();return G.say(INNER.charisma,'inner voice',['<p>TRY AGAIN: That didn’t land. You get one more go today.</p>'],()=>showOpts())}
     applyFx(o.fx,ctx);return go(ok?o.pass:o.fail)}
    if(o.check&&o.check.min)practice(o.check.skill);
    applyFx(o.fx,ctx);go(o.next||next)},n.optWho)
  };
  if(line){const who=spk(n.who||'npc');G.say(who,ctx.title,[`<p>${line}</p>`],after)}else after()
 };
 go(start)
}
function choose(opts,ctx,pick,who=ctx.me){
 choiceEl.innerHTML=`<span class="who">${NAME[who]}</span>`+opts.map((o,k)=>{
  let tag='',dis=false,hint='';
  if(o.check){const s=SKNAME[o.check.skill];
   if(o.check.min){dis=sk(o.check.skill)<o.check.min;tag=`<span class="chk${dis?' no':''}">${s} ${o.check.min}</span>`}
   else{const p=Math.round(chance(o.check)*100);tag=`<span class="chk roll">${s} · ${p}%</span>`;if(perk('charisma',2))hint=p>=60?' good':p<35?' bad':''}}
  return `<button type="button" data-k="${k}" class="${dis?'dis':''}${hint}" ${dis?'aria-disabled="true"':''}><i>${k+1}</i><span>${o.t}${tag}</span></button>`}).join('');
 choiceEl.hidden=false;
 const done=k=>{const o=opts[k];if(!o)return;const b=choiceEl.querySelector(`[data-k="${k}"]`);if(b&&b.classList.contains('dis')){G.SFX.cancel();return}choiceEl.hidden=true;removeEventListener('keydown',key,true);G.SFX.pick();pick(o)};
 const key=e=>{const n=parseInt(e.key,10);if(n>=1&&n<=opts.length){e.preventDefault();e.stopImmediatePropagation();done(n-1)}else if(e.code==='Space'||e.key==='Enter'){if(!(e.target.closest&&e.target.closest('.choices button'))){e.preventDefault();e.stopImmediatePropagation()}}};
 addEventListener('keydown',key,true);
 choiceEl.querySelectorAll('button').forEach(b=>b.onclick=e=>{e.stopPropagation();done(+b.dataset.k)});
 setTimeout(()=>choiceEl.querySelector('button:not(.dis)')?.focus({preventScroll:true}),50);G.SFX.page()
}
// Who talks to a townsperson: the lead on their side of the fence. Clicking someone on the far side calls them over.
function npcClick(n){
 if(!st.on||inStory||talking||travelling||!n||n.hidden)return;
 const me=n.u<0?1:2,a=P[me-1];
 if(Math.hypot(a.u-n.u,a.v-n.v)>1.2){W.go(me,n.u-Math.sign(n.u)*1,n.v);setTimeout(()=>npcClick(n),Math.min(4000,600+Math.hypot(a.u-n.u,a.v-n.v)*900));return}
 const q=Q[st.m],ctx={npc:n.key,me,title:n.P.name};
 if(phase==='play'&&q&&q.talkTo&&q.talkTo[n.key])return q.talkTo[n.key](ctx);
 const tree=TREES[n.key];if(!tree)return chatNpc(n,n.P.barks[0]);
 st.npc[n.key]=(st.npc[n.key]||0);talk(tree,tree[0].id,ctx,()=>{practice('charisma');st.npc[n.key]+=2;save()})
}

// ---------- what townspeople say (free talk, revisitable hubs) ----------
const HUM=[392,440,523,440,392,330,392];
function hum(who){G.blip(HUM,{type:'triangle',gap:.2,dur:.26,vol:.05});W.act(who,'laugh');practice('music');
 for(const n of Object.values(people))if(!n.hidden&&Math.hypot(n.u-P[who-1].u,n.v-P[who-1].v)<3){n.look=who;setTimeout(()=>chatNpc(n,({ron:'Your mother used to hum that.',bern:'…That’s not on any form.',gus:'whoa. ok. still here.',june:'I know that one. Don’t know from where.',priya:'Add it to the group chat.',busker:'Teach me that. I’ll play it on the hour.',vas:'Fine. Five minutes. Then data.',teodor:'That’s a beach song. I can tell.'})[n.key]||'…'),900)}}
const INVITE={t:'Come with us next time we take Route 0.',if:'!invited',check:{skill:'charisma',min:8},fx:{run:c=>{st.inviting=c.npc;st.flags.invited=1;toast(`${people[c.npc].P.name} will come along on the next trip`)},npc:5}};
const TREES={
 ron:[
  {id:'r0',who:'npc',branch:[{if:'@pier',line:'Water’s higher than I remember. Fish don’t mind. Hand me the green lure.',next:'rp0'},{if:'ron_invited',line:'Tackle box is by the door. Don’t make it a whole thing.',next:'rh'},{else:true,line:'You’re up before noon. Something wrong?',next:'rh'}]},
  {id:'rh',opts:[{t:'Can I ask about the boat?',next:'rBoat',once:1},{t:'The IRS rejected it again.',if:'!tax_fixed',next:'rTax',once:1},{t:'The appeal went through. The boat’s a vessel now.',if:'tax_fixed',next:'rFixed',once:1},
   {t:'(hum the fence song)',check:{skill:'music',min:2},next:'rHum',once:1},{t:'Tell me about Mom.',if:'npc>=15',next:'rMom',once:1},INVITE,{t:'Never mind.',next:'END'}]},
  {id:'rMom',who:'npc',line:'She talked to the fish. Out loud. Apologized when she caught one. You do that too, you know. Under your breath.',fx:{npc:4,fr:2},next:'rh'},
  {id:'rp0',who:'npc',line:'You still hold it like your mother. Wrist too loose.',opts:[{t:'Show me.',fx:{npc:5},next:'rp1'},{t:'(cast anyway)',next:'rp1'},{t:'(wait)',check:{skill:'fish',min:2},fx:{npc:6},next:'rp2'}]},
  {id:'rp1',who:'npc',line:'There. See? The water doesn’t care how high it is. It just wants you to be patient.',next:'rp2'},
  {id:'rp2',who:'npc',line:'…Thanks for getting me out of the garage. Don’t make it a whole thing.',fx:{flag:'ron_pier',xp:20,run:()=>badge('boat')},next:'END'},
  {id:'rBoat',who:'npc',line:'Your mother named her. She hasn’t been in the water since the marina closed.',opts:[{t:'Does it still run?',next:'rBoat2'},{t:'(put your hand on the hull)',fx:{flag:'hull',npc:4},next:'rBoat2'}]},
  {id:'rBoat2',who:'npc',line:'Engine’s fine. It’s the water that left. Then it came back wrong.',next:'rh'},
  {id:'rTax',who:'npc',line:'You put the boat down as a dependent.',opts:[{t:'She depends on us.',fx:{npc:3},next:'rTax2'},{t:'Frog Girl’s helping me fix it.',next:'rTax3'}]},
  {id:'rTax2',who:'npc',line:'…She does, a little.',next:'rh'},
  {id:'rTax3',who:'npc',line:'The mail carrier? Good. Get out of the house more.',fx:{flag:'ron_knows_fg'},next:'rh'},
  {id:'rFixed',who:'npc',line:'A vessel. Huh. Your mother would’ve framed that.',fx:{npc:5},next:'rh'},
  {id:'rHum',who:'npc',line:'Where’d you learn that? …Never mind. I know where.',fx:{npc:6},next:'rh'}],
 bern:[
  {id:'b0',who:'npc',branch:[{if:'tax_fixed',line:'The vessel people. Take a number anyway. It’s policy.',next:'bh'},{else:true,line:'Number?',next:'bh'}],
   aside:{skill:'logic',min:5,line:'FORMS: Her badge says 19 years. The kiosk on the counter is still in its plastic.'}},
  {id:'bh',opts:[{t:'How long have you worked window 4?',next:'bYears',once:1},{t:'What happens Thursday?',next:'bKiosk',once:1},
   {t:'File a frog rescue as a nonprofit.',if:'!nonprofit',check:{skill:'logic',min:8},fx:{flag:'nonprofit',xp:80,npc:5},next:'bNon'},{t:'Why do you stay, if the kiosk is coming?',if:'npc>=15',next:'bWhy',once:1},
   {t:'(slide her a cutting from Ms. Ribbons)',if:'cutting&!dmv_rose',check:{skill:'garden',min:5},fx:{flag:'dmv_rose',xp:15,npc:8,run:()=>{(st.planted.dmv=st.planted.dmv||[]).push([-2.4,-1.5]);placeScenery()}},next:'bRose'},
   INVITE,{t:'Thank you, Bernadette.',next:'END'}]},
  {id:'bYears',who:'npc',line:'Nineteen. Since the server was one county. People cried at this window. Some of them were happy.',fx:{npc:2},next:'bh'},
  {id:'bKiosk',who:'npc',line:'A kiosk. It doesn’t get tired and it doesn’t remember anybody.',opts:[{t:'We’ll remember you.',fx:{npc:4,flag:'bern_friend'},next:'bh'},{t:'Kiosks don’t take a cutting.',if:'cutting',next:'bh'}]},
  {id:'bWhy',who:'npc',line:'Because someone cried at this window once and I gave them a tissue and a stamp. A kiosk can only do one of those.',fx:{npc:4},next:'bh'},
  {id:'bNon',who:'npc',line:'Form 501-F. “Frog.” I made it up just now. Stamped. You’re a nonprofit.',next:'bh'},
  {id:'bRose',who:'npc',line:'…I’ll put it in the window. Don’t tell the kiosk.',next:'bh'}],
 gus:[
  {id:'g0',who:'npc',line:'oh. hi. ur talking to me? nobody talks to me. i’m kind of furniture now',opts:[
   {t:'How long have you been in line?',next:'g1',once:1},{t:'(sit with him)',fx:{npc:6,fr:2,flag:'sat_gus'},next:'g2',once:1},
   {t:'(wait)',check:{skill:'fish',min:2},fx:{npc:4},next:'gWait'},{t:'See you, Gus.',next:'END'}]},
  {id:'g1',who:'npc',line:'since launch. my number was 9. then i went afk for like. a while. now my number is a word',next:'g0'},
  {id:'g2',who:'npc',line:'this is nice. ok this is nice. i might log off soon. like for real. outside. idk',
   aside:{skill:'charisma',min:5,line:'READ THE ROOM: He keeps saying it so somebody will tell him not to. Or will.'},
   opts:[{t:'You should. Outside is still there.',fx:{flag:'gus_out',run:()=>setTimeout(()=>{st.flags.gus_left=1;save();const g=people.gus;if(g){g.target=[3.6,-2.6];setTimeout(()=>{g.hidden=true;toast('gus_fromthe_2000s has logged off');sfx('place',.3,.5)},4000)}},2500)},next:'g3'},{t:'Stay as long as you want.',next:'g3'}]},
  {id:'g3',who:'npc',line:'cool. cool cool. thx',next:'END'},
  {id:'gWait',who:'npc',line:'…ur good at that. the waiting. most people fidget',next:'g0'}],
 june:[
  {id:'j0',who:'npc',line:'Route 0. One loop. Where to?',opts:[{t:'What happens when the last stop goes?',if:'npc>=15',next:'jLast',once:1},{t:'Is the loop getting shorter?',next:'j1',once:1},{t:'What was at the dunes stop?',next:'j2',once:1},{t:'(hum the fence song)',check:{skill:'music',min:2},next:'jHum',once:1},INVITE,{t:'Just looking.',next:'END'}]},
  {id:'jLast',who:'npc',line:'Then I drive the loop anyway. Somebody has to know the way, for when it comes back.',fx:{npc:4,fr:1},next:'j0'},
  {id:'j1',who:'npc',line:'Every merge, a stop goes quiet. I still pull over there. Open the doors. Nobody gets on.',fx:{npc:3},next:'j0'},
  {id:'j2',who:'npc',line:'A snack bar and a guy who sold kites. Now it’s just water with a schedule.',next:'j0'},
  {id:'jHum',who:'npc',line:'Huh. My mother hummed on this route. Different song. Same shape.',fx:{npc:5},next:'j0'}],
 priya:[
  {id:'p0',who:'npc',line:'Mail carrier! You look like someone who hasn’t checked the group chat.',opts:[{t:'Is there a letter in the box for you?',if:'npc>=15',next:'pOwn',once:1},{t:'What’s in the box?',next:'p1',once:1},{t:'Do you like sorting?',next:'p2',once:1},INVITE,{t:'Later, Priya.',next:'END'}]},
  {id:'pOwn',who:'npc',line:'One. To my grandmother’s old flat. It merged into a parking lot on the coastal server. I keep it in my locker. It just says “I got the job.”',fx:{npc:5,fr:1},next:'p0'},
  {id:'p1',who:'npc',line:'Dead letters. Addresses that merged away. I can’t throw them out. Feels like hanging up on someone.',fx:{npc:3},next:'p0'},
  {id:'p2',who:'npc',line:'Everything goes somewhere. That’s the whole job. I find it really calming. Don’t tell anyone.',next:'p0'}],
 busker:[
  {id:'l0',who:'npc',line:'Requests? I know four songs. Three are this one.',opts:[{t:'Play the one that isn’t this one.',next:'l1',once:1},{t:'(hum the fence song)',check:{skill:'music',min:2},next:'lHum'},{t:'(sing his line back to him)',if:'songbook_l',check:{skill:'music',min:5},fx:{npc:6,xp:10},next:'lSong'},{t:'Keep playing.',next:'END'}]},
  {id:'l1',who:'npc',line:'Can’t. The jukebox only plays one record and I play along so it’s not lonely.',fx:{flag:'songbook_l'},next:'l0'},
  {id:'lHum',who:'npc',line:'Oh, I know that! Wait, I don’t. Hum it again sometime.',fx:{npc:4},next:'l0'},
  {id:'lSong',who:'npc',line:'“So it’s not lonely.” Ha. You kept that? Okay. That one’s yours now.',next:'l0'}],
 vas:[
  {id:'v0',who:'npc',line:'You’re here at night again. Is this for the dissertation or for you?',
   aside:{skill:'herp',min:5,line:'FIELD NOTES: Two chorus frogs by the bench have the yard’s spot pattern. They traveled.'},
   opts:[{t:'Why frogs, for you?',if:'npc>=15',next:'vWhy',once:1},{t:'Both.',next:'v1'},{t:'The frogs moved here from the yard.',check:{skill:'herp',min:5},fx:{flag:'yardfrogs',npc:6,xp:20},next:'v2'},{t:'Is it worth studying something that’s disappearing?',next:'v3',once:1},{t:'Goodnight, Dr. Vas.',next:'END'}]},
  {id:'vWhy',who:'npc',line:'There was a pond behind my school. Then there was a parking lot. I counted the last six frogs myself. I was nine. I’ve been counting ever since.',fx:{npc:5,fr:2},next:'v0'},
  {id:'v1',who:'npc',line:'Good answer. Bad for the timeline.',next:'v0'},
  {id:'v2',who:'npc',line:'They… traveled. That’s a chapter. That’s a whole chapter. Write it down before you get sentimental.',next:'v0'},
  {id:'v3',who:'npc',line:'It’s the only kind worth studying. Things that are staying don’t need us.',fx:{npc:3},next:'v0'}],
 teodor:[
  {id:'t0',who:'npc',line:'Hey! No swimming past the… well. There’s no past anymore. Hi.',opts:[{t:'What will you do when they move your chair?',if:'npc>=15',next:'tChair',once:1},{t:'Why are you still guarding this beach?',next:'t1',once:1},{t:'Things adapt. Frogs did.',next:'t2',once:1},INVITE,{t:'Stay dry, Teodor.',next:'END'}]},
  {id:'tChair',who:'npc',line:'Carry it to wherever the beach is next. A lifeguard chair doesn’t care where the water is. Neither do I.',fx:{npc:4},next:'t0'},
  {id:'t1',who:'npc',line:'Somebody should be watching when it goes. That feels like a job.',fx:{npc:3},next:'t0'},
  {id:'t2',who:'npc',line:'Yeah? I grew gills last summer. Kidding. I learned to like the cold. Same thing.',fx:{npc:3,fr:1},next:'t0'}]
};

// ---------- the new chapters ----------
const fenceHand=()=>{fenceGoals();return atFence()};
const near=(id,u,v,r=.45)=>{const a=P[id-1];return Math.hypot(a.u-u,a.v-v)<r&&still(a)};
const NEWQ=[
// ---- chapter 5: route 0
{n:5,title:'Window 4',xp:80,place:'dmv',w:{grade:'office'},
 intro:[[SYS,'Your appeal has been scheduled. Department of Motor Vehicles (Online), window 4.'],[FB,'They let you appeal in person. In the game. Which is the only kind of person I am anymore.'],[FG,'I’m very good at forms. I said that. I meant it.']],
 objs:[{t:'Take a number',hint:()=>'walk Fish Boy to the row of chairs'},{t:'Frog Girl: talk to Bernadette at window 4',hint:()=>`${CLICK} Bernadette, on Frog Girl’s side`},{t:'Hear back on the appeal',hint:()=>'…'}],
 setup(){openPlace('dmv');setGoals([[1.25,-.3,.24]]);think([[2,'bills']])},
 tick(){if(cur()===0&&near(2,1.25,-.3,.5)){prog(0);chat(3,'now serving 52');setGoals([[-1.95,-.6,.22]]);think([[1,'bills']])}},
 talkTo:{bern(c){if(cur()!==1)return talk(TREES.bern,'b0',c);c.title='Window 4';
  talk(BERN_Q,'d0',c,()=>{prog(1);setTimeout(()=>prog(2),600);if(flag('tax_fixed'))badge('appeal')})},
  gus(c){talk(TREES.gus,'g0',c)}},
 outro:()=>flag('tax_fixed')?[[FB,'A vessel. Not a child. She’s a vessel.'],[FG,'A vessel of historical significance.'],[FB,'My dad is going to make a face. A good face. I think.'],()=>openPlace('square')]
  :[[FB,'Page nineteen. There’s always a page nineteen.'],[FG,'We’ll come back. Wednesday. Before the kiosk.'],[FB,'You’d come back to the DMV. For me.'],[FG,'I’d come back to the DMV for a frog. You’re more than a frog.'],()=>openPlace('square')],
 barks:[[2,'it’s been 2:40 for an hour'],[1,'i love her. she’s so tired'],[2,'gus says hi. gus has been here since launch']]},
{n:5,title:'Route 0',xp:80,place:'square',w:{grade:'grey'},
 intro:[[SYS,'Route 0 bus stop. One loop. The bus comes when it comes.'],[FB,'This is the farthest from the house I’ve been in two years.'],[FG,'You took the bus! In a video game! It counts!'],[FB,'Everyone keeps saying it counts.']],
 objs:[{t:'Fish Boy: talk to June, the driver',hint:()=>`${CLICK} June, by the bus`},{t:'Frog Girl: Priya has mail for you',hint:()=>`${CLICK} Priya, on Frog Girl’s side`},{t:'Meet at the fence',hint:()=>'bring them both to the fence'}],
 setup(){openPlace('square');think([[2,'idea']])},
 talkTo:{june(c){if(cur()!==0)return talk(TREES.june,'j0',c);talk(JUNE_Q,'jq0',c,()=>prog(0))},
  priya(c){if(cur()!==1)return talk(TREES.priya,'p0',c);talk(PRIYA_Q,'pq0',c,()=>{prog(1);fenceGoals()})}},
 tick(){if(cur()===2&&fenceHand())prog(2)},
 outro:[[FG,'Priya gave me the dead letters. Mail with nowhere to go.'],[FB,'Like us.'],[FG,'Like everybody, lately. But I’m a mail carrier. Everything goes somewhere.'],()=>openPlace('pond')],
 barks:[[1,'route 0!! we’re on a ROUTE'],[2,'june drives like she has nowhere to be'],[1,'she doesn’t. that’s the point of a loop']]},
// ---- chapter 6: census
{n:6,title:'Dead letters',xp:90,place:'square',w:{grade:'grey'},
 intro:[[FG,'Three letters. One for June. One for “the guitar guy at the stop.” One for…'],[FG,'…Ron Ferrante, care of Low Tide Marina.'],[FB,'That’s my dad.'],[FB,'The marina’s been underwater for a year.']],
 objs:[{t:'Hand June’s letter across the fence',hint:()=>'bring them both to the fence'},{t:'Fish Boy: deliver it to June',hint:()=>`${CLICK} June`},{t:'Frog Girl: deliver one to luis',hint:()=>`${CLICK} luis, by the jukebox`},{t:'Decide about the last letter',hint:()=>'…'}],
 setup(){D.l=add({img:SPR.letter,size:.18,held:1,u:0,v:0,h:.8,sh:0});fenceGoals();think([[1,'mailbox']])},
 tick(){if(cur()===0&&fenceHand()&&!D.sent){D.sent=1;fly(D.l,2,()=>prog(0))}},
 talkTo:{june(c){if(cur()!==1)return talk(TREES.june,'j0',c);if(D.l)drop(D.l);
   talk([{id:'a',who:'npc',line:'For me? Nobody writes the driver.'},{id:'b',who:'npc',line:'A postcard. From the dunes stop. “Wish you were here.” Postmarked… before the merge.',opts:[{t:'Who sent it?',next:'c'},{t:'(let her read)',fx:{npc:4},next:'c'}]},{id:'c',who:'npc',line:'Me. I sent it to myself. Last summer the stop was there. I wanted proof.',fx:{npc:6,xp:10},next:'END'}],'a',c,()=>prog(1))},
  busker(c){if(cur()!==2)return talk(TREES.busker,'l0',c);
   talk([{id:'a',who:'npc',line:'A letter? For me? I’m just luis_plays_sometimes.'},{id:'b',who:'npc',line:'“Please play the one about the fence, the next time the bus is late.” No name.',opts:[{t:'(hum it for him)',check:{skill:'music',min:2},fx:{npc:6,flag:'songbook_l',run:()=>hum(1)},next:'c'},{t:'I don’t know that one.',next:'d'}]},{id:'c',who:'npc',line:'THAT one. Okay. Somebody remembered it. That’s enough for me.',next:'END'},{id:'d',who:'npc',line:'Me neither. I’ll make one up. That’s how songs start anyway.',next:'END'}],'a',c,()=>{prog(2);setTimeout(lastLetter,700)})}},
 outro:()=>flag('kept_letter')?[[FG,'I’m keeping your dad’s letter. Not opening it. Just keeping it safe.'],[FB,'You can’t deliver it. The address is gone.'],[FG,'The address is gone. He isn’t.']]
  :[[FG,'Return to sender. Even if the sender is the ocean.'],[FB,'That’s the saddest mail thing you’ve said.'],[FG,'I have sadder. I’m a professional.']],
 barks:[[1,'everything goes somewhere'],[2,'my dad doesn’t get mail. he gets bills and the weather']]},
{n:6,title:'Frog census',xp:100,place:'pond',w:{grade:'night'},
 intro:[[SYS,'Night pond, behind the sorting facility. Frog chorus: loud.'],[FG,'Dr. Vas wants a count. Every frog, every spot pattern.'],[FB,'It’s so loud. Is that all frogs?'],[FG,'That’s all frogs.']],
 objs:[{t:'Check in with Dr. Vas',hint:()=>`${CLICK} Dr. Vas, by her laptop`},{t:'Count the frogs',n:8,hint:()=>perk('herp',1)?'walk Frog Girl up to each frog (Slow hands: they stay put)':'walk Frog Girl up to each frog (they hop away)'},{t:'Sit by the water together',hint:()=>'bring them both to the fence'}],
 setup(){openPlace('pond');think([[1,'puddle']])},
 talkTo:{vas(c){if(cur()!==0)return talk(TREES.vas,'v0',c);
  talk([{id:'a',who:'npc',line:'You’re late. The frogs aren’t. Eight in the transect tonight. Count them, don’t catch them.'},{id:'b',who:'npc',line:'And don’t name them.',opts:[{t:'Okay.',next:'END'},{t:'(already named three)',fx:{flag:'named',npc:2},next:'c'}]},{id:'c',who:'npc',line:'Of course you did.',next:'END'}],'a',c,()=>{prog(0);spawnCensus()})}},
 tick(dt){const a=P[0];if(!D.frogs)return;
  for(const f of D.frogs){if(f.counted)continue;
   f.hop-=dt;if(f.hop<=0&&!f.jump){const d=Math.hypot(a.u-f.u,a.v-f.v),away=Math.atan2(f.v-a.v,f.u-a.u),flee=d<.9&&!perk('herp',1),an=flee?away+(Math.random()-.5):Math.random()*6.3;
    let tu=f.u+Math.cos(an)*.4,tv=f.v+Math.sin(an)*.4;tu=Math.max(-3.6,Math.min(-.6,tu));tv=Math.max(-2.4,Math.min(2.4,tv));f.jump={t:0,from:[f.u,f.v],to:[tu,tv]};f.flip=tu>f.u;f.hop=1+Math.random()*2.2}
   hopStep(f,dt,2);
   if(cur()===1&&Math.hypot(a.u-f.u,a.v-f.v)<.34){f.counted=1;pop(1,'plus',.2);G.blip([1200+objs[1].c*90],{type:'sine',dur:.06,vol:.04});prog(1);practice('herp');
    if(objs[1].c===8){badge('census');fenceGoals()}}}
  if(cur()===1)setGoals(D.frogs.filter(f=>!f.counted).map(f=>[f.u,f.v,.15]));
  if(cur()===2&&fenceHand()&&!D.talked){D.talked=1;setGoals([]);talk(NIGHT,'np0',{me:1,title:'Frog census'},()=>prog(2))}},
 outro:[[SYS,'Frog census submitted. 41 individuals. 2 transfers from another server.'],()=>openPlace('pier')],
 barks:[[2,'one of them is staring at me'],[1,'that’s Gerald'],[2,'you said you wouldn’t name them'],[1,'i said okay. that’s different']]},
// ---- chapter 7: low tide
{n:7,title:'Low Tide Pier',xp:110,place:'pier',w:{grade:'gold',flood:.5},
 intro:[[SYS,'Low Tide Pier. Merged coastal server. Water level: high.'],[FB,'My dad used to bring me here. There was a pier. There was a tide.'],[FG,'There’s still a tide. It just doesn’t go out anymore.']],
 objs:[{t:'Fish Boy: talk to Teodor, the lifeguard',hint:()=>`${CLICK} Teodor`},{t:'Fish from the shore',n:2,hint:()=>F.bite?`${CLICK} anywhere, now!`:F.cast?'wait for the bobber…':inSea(P[1])?`${HOLD} Fish Boy → Cast`:'walk Fish Boy out to where the water starts'},{t:'Meet at the fence',hint:()=>'bring them both to the fence'}],
 setup(){openPlace('pier');think([[2,'marlin']])},
 talkTo:{teodor(c){if(cur()!==0)return talk(TREES.teodor,'t0',c);
  talk([{id:'a',who:'npc',line:'You’re the kid who used to cry when you left. Ron’s kid.'},{id:'b',who:'npc',line:'He used to fish right there. Where the water is now.',opts:[{t:'Is it worth guarding a beach that’s going under?',next:'c'},{t:'(say nothing, look at the water)',fx:{npc:3,fr:2},next:'c'}]},{id:'c',who:'npc',line:'Somebody should see it while it’s still here. That’s not nothing. Go fish. The water likes company.',next:'END'}],'a',c,()=>prog(0))}},
 onCatch(kind){if(cur()===1){prog(1);if(objs[1].c>=2)fenceGoals()}},
 tick(){if(cur()===2&&fenceHand())prog(2)},
 outro:()=>[[FB,flag('bottle')?'There was a note in a bottle. From the admins. The merge is Thursday.':'The water’s up to where the pier was.'],[FG,'Thursday.'],[FB,'Everything ends Thursday.'],[FG,'Bernadette’s kiosk goes in Thursday too.'],[FB,'…So we go Wednesday.']],
 barks:[[2,'it smells like the ocean and also like the server lagging'],[1,'teodor is doing his best'],[2,'everybody’s doing their best. it’s so annoying']]},
{n:7,title:'The boat',xp:120,place:'yard',w:{grade:'dusk'},
 intro:[[FB,'My dad’s in the garage. He’s been in the garage since the marina closed.'],[FG,'Go talk to him.'],[FB,'And say what?'],[FG,'You’ll know. You’ve been practicing on everyone in town.']],
 objs:[{t:'Get the letter from Frog Girl',hint:()=>'bring them both to the fence'},{t:'Fish Boy: talk to your dad',hint:()=>`${CLICK} Ron, by the house`},{t:'Tell her how it went',hint:()=>'bring them both to the fence'}],
 setup(){if(!flag('kept_letter'))objs[0].c=1;else{D.l=add({img:SPR.letter,size:.18,held:1,u:0,v:0,h:.8,sh:0})}fenceGoals();think([[2,'thought']]);showPeople()},
 tick(){if(cur()===0&&fenceHand()&&!D.sent){D.sent=1;fly(D.l,2,()=>{prog(0);setGoals([])})}if(cur()===2&&fenceHand())prog(2)},
 talkTo:{ron(c){if(cur()!==1)return talk(TREES.ron,'r0',c);if(D.l)drop(D.l);c.title='The boat';talk(RON_Q,'q0',c,()=>{prog(1);fenceGoals();if(flag('ron_invited'))badge('boat')})}},
 outro:()=>flag('ron_invited')?[[FB,'He’s coming to the pier. With the tackle box. He said don’t make it a whole thing.'],[FG,'Are you making it a whole thing?'],[FB,'I’m making it a whole thing.']]
  :[[FB,'He didn’t say much.'],[FG,'Did he say anything?'],[FB,'He said “get out of the house more.” Which is the most he’s said since Mom.'],[FG,'That’s a lot.']],
 barks:[[2,'the garage smells like her'],[1,'take your time'],[2,'it’s been two years of taking my time']]}
];
// The quest conversations
const BERN_Q=[
 {id:'d0',who:'npc',line:'Number 52. Form?',aside:{skill:'logic',min:5,line:'FORMS: The 1040-LSO amendment needs Schedule B-oat. She’ll ask for it before you do.'},
  opts:[{t:'Hand over Schedule B-oat first.',check:{skill:'logic',min:5},fx:{xp:20},next:'dPass'},
   {t:'We’re appealing a rejected return.',check:{skill:'logic',dc:5},pass:'dPass',fail:'dFail'},
   {t:'You’ve had a long day, huh.',check:{skill:'charisma',dc:4},pass:'dWarm',fail:'dCold'},
   {t:'Last time we were in line here was the best day at the DMV.',if:'lean',next:'dRemember'}]},
 {id:'dRemember',who:'npc',line:'The fence people. You held up the line for nine minutes.',opts:[{t:'Sorry.',next:'dWarm'},{t:'Worth it.',fx:{fr:4},next:'dWarm'}]},
 {id:'dWarm',who:'npc',line:'The kiosk goes in Thursday. Then nobody asks me that.',opts:[{t:'Then we’ll come Wednesday.',fx:{flag:'bern_friend',npc:5},next:'dPass'},{t:'(slide her a cutting from Ms. Ribbons)',if:'cutting',check:{skill:'garden',min:5},fx:{flag:'dmv_rose',xp:15,npc:8},next:'dPass'}]},
 {id:'dPass',who:'npc',line:'Appeal accepted. The boat stays a vessel, not a child. Vessel of historical significance, if anybody asks.',fx:{flag:'tax_fixed',xp:50,prac:'logic'},next:'dNon'},
 {id:'dFail',who:'npc',line:'Missing page nineteen. Take a new number.',fx:{flag:'retry_dmv'},opts:[{t:'(sit with Gus and wait)',fx:{fr:3,flag:'sat_gus'},next:'END'},{t:'(sigh)',next:'END'}]},
 {id:'dCold',who:'npc',line:'It’s a day. Form?',next:'d0'},
 {id:'dNon',who:'npc',line:'Anything else?',opts:[{t:'File a frog rescue as a nonprofit.',check:{skill:'logic',min:8},fx:{flag:'nonprofit',xp:80},next:'END'},{t:'No. Thank you, Bernadette.',if:'bern_friend',fx:{xp:5},next:'END'},{t:'No.',next:'END'}]}
];
const JUNE_Q=[
 {id:'jq0',who:'npc',line:'Haven’t seen you on the route before.',opts:[{t:'I haven’t left the house in two years.',fx:{npc:5,fr:2},next:'jq1'},{t:'First time. Be gentle.',next:'jq1'},{t:'(wait)',check:{skill:'fish',min:2},fx:{npc:3},next:'jq1'}]},
 {id:'jq1',who:'npc',line:'Then welcome back. The loop goes everywhere that’s still there. Sit anywhere. Window seats are free since the merge.',fx:{flag:'rode_bus'},next:'END'}];
const PRIYA_Q=[
 {id:'pq0',who:'npc',line:'Mail carrier! I need a favor. You know the box.'},
 {id:'pq1',who:'npc',line:'Dead letters. Addresses that merged away. I can’t throw them out. Take three. See if anyone’s still here.',opts:[{t:'Everything goes somewhere.',fx:{npc:4,flag:'letters'},next:'pq2'},{t:'Why me?',next:'pq3'}]},
 {id:'pq2',who:'npc',line:'That’s the job. That’s literally the job. I love you. In a coworker way.',next:'END'},
 {id:'pq3',who:'npc',line:'Because you’re the only one who still walks the whole route.',fx:{flag:'letters'},next:'END'}];
const NIGHT=[
 {id:'np0',who:2,line:'Forty-one, she said. Last month it was thirty.',opts:[{t:'Things come back if you let them.',next:'np1'},{t:'(say nothing, listen)',fx:{fr:3},next:'np1'}]},
 {id:'np1',who:1,line:'Two of them are from the yard. I’d know those spots anywhere.',aside:{skill:'herp',min:5,line:'FIELD NOTES: They crossed four servers to get here. Nobody carried them.'},next:'np2'},
 {id:'np2',who:2,branch:[{if:'release',line:'So the one I let go. It made it?',next:'np3a'},{if:'keep',line:'I still feel weird about that frog.',next:'np3b'},{else:true,line:'Okay. Forty-one.',next:'np4'}]},
 {id:'np3a',who:1,line:'It made it. You did that.',opts:[{t:'(take his hand)',if:'fr>=55',fx:{fr:8,flag:'hands'},next:'np4'},{t:'Thank you. Again.',fx:{fr:4},next:'np4'}]},
 {id:'np3b',who:1,line:'You can still be someone who lets things go.',optWho:2,opts:[{t:'Teach me the census thing.',fx:{fr:5,flag:'census'},next:'np4'}]},
 {id:'np4',who:2,branch:[{if:'harsh',line:'You asked why I’m still here. I’ve been thinking about it.',next:'np5'},{if:'boat',line:'You asked about the boat once. Nobody asks about the boat.',next:'np5'},{else:true,line:'Can I ask you something? Why frogs. Really.',next:'np6'}]},
 {id:'np5',who:1,line:'And?',optWho:2,opts:[{t:'“I’m still here because you keep showing up.”',fx:{fr:6,flag:'because'},next:'END'},{t:'“I don’t know yet.”',fx:{fr:2},next:'END'},{t:'(hum the fence song)',check:{skill:'music',min:2},fx:{fr:7,flag:'hummed',run:()=>hum(2)},next:'END'}]},
 {id:'np6',who:1,line:'Because they’re the canary. If they make it, maybe we do. And they keep making it.',fx:{fr:4,flag:'because'},next:'END'}];
const RON_Q=[
 {id:'q0',who:'npc',line:'You’re out of your room. Twice in one week. Should I be worried?',opts:[{t:'I took the bus.',if:'rode_bus',next:'qBus'},{t:'I went to the pier.',next:'qPier'},{t:'Dad. I have something for you.',if:'kept_letter',next:'qLetter'}]},
 {id:'qBus',who:'npc',line:'…The bus. Where’d you go?',opts:[{t:'The pier. It’s mostly underwater.',next:'qPier'},{t:'Everywhere that’s still there.',fx:{npc:3},next:'qPier'}]},
 {id:'qPier',who:'npc',line:'I used to take you there. You cried when we left. Every time.',opts:[{t:'Come with me next time.',check:{skill:'charisma',min:8},fx:{flag:'ron_invited',xp:30},next:'qYes'},{t:'Come with me next time.',if:'kept_letter&!ron_invited',check:{skill:'charisma',dc:4},pass:'qYes2',fail:'qNo'},{t:'I didn’t cry.',next:'qNo'},{t:'Dad. I have something for you.',if:'kept_letter',next:'qLetter'}]},
 {id:'qLetter',who:'npc',line:'Care of Low Tide Marina. That’s… that’s your mother’s handwriting.',opts:[{t:'(let him read it)',fx:{flag:'letter_read',npc:10},next:'qRead'}]},
 {id:'qRead',who:'npc',line:'“Take him fishing when I can’t. Even when it’s hard. Especially then.” She mailed it to the boat. Of course she did.',next:'qPier'},
 {id:'qYes',who:'npc',line:'I’ll bring the tackle box. Don’t make it a whole thing.',fx:{flag:'ron_invited'},next:'END'},
 {id:'qYes2',who:'npc',line:'…She’d want that. Fine. I’ll bring the tackle box. Don’t make it a whole thing.',fx:{flag:'ron_invited',xp:30},next:'END'},
 {id:'qNo',who:'npc',line:'Get out of the house more. That’s all. Get out of the house more.',next:'END'}];
function lastLetter(){
 chain([[FG,'And the last one. Ron Ferrante, care of Low Tide Marina. The marina doesn’t exist.'],{who:FG,ask:[
  {t:'Keep it safe for Fish Boy to give him',flag:'kept_letter',fr:6,then:[[FB,'You’d do that?'],[FG,'Everything goes somewhere. Sometimes it takes the long way.']]},
  {t:'Return to sender',flag:'returned',fr:1,then:[[FG,'Return to sender.'],[FB,'The sender is the ocean.']]}]}],'Dead letters',()=>prog(3))
}
function spawnCensus(){D.frogs=[[-2.3,-.6],[-2.9,.5],[-2,1.1],[-3.3,-1.4],[-1.5,-1.6],[-1.3,.4],[-3.4,1.8],[-2.6,2]].map(([u,v])=>add({img:SPR.frog,size:.14,u,v,h:0,sh:.05,hop:Math.random()*2}))}

// ---------- free fishing (anywhere there is water, and at the pier) ----------
const F={cast:0,bite:0,bob:null};
const inSea=a=>here==='pier'&&Math.abs(a.u)>4.4-W.flood*3.9-.05;
const canFish=()=>(inSea(P[1])||W.wet(P[1].u,P[1].v)>110)&&!F.cast;
function castFree(){const a=P[1];F.cast=1;F.wait=1.6+Math.random()*2.4;F.bob=add({img:SPR.bobber,size:.07,u:a.u+Math.cos(a.heading)*.42,v:a.v+Math.sin(a.heading)*.42,h:0,sh:0},fx);G.blip([520,360],{type:'triangle',gap:.09,dur:.1,vol:.06})}
function endFree(){if(F.bob)drop(F.bob);F.bob=null;F.cast=0;F.bite=0;G.refreshPie()}
function fishTick(dt){if(!F.cast)return;F.wait-=dt;
 if(!F.bite&&F.wait<=0){F.bite=1;F.biteT=perk('fish',1)?1.8:1;G.blip([180,150],{type:'sawtooth',gap:.06,dur:.07,vol:.05})}
 if(F.bite){F.biteT-=dt;F.bob.h=-Math.abs(Math.sin(W.clock*28))*.03;if(F.biteT<=0){toast('it got away');endFree()}}else F.bob.h=.01*Math.sin(W.clock*4)}
const CATCH={pier:[['a mackerel','fish'],['a bottle with a note in it','bottle'],['a striped bass','fish'],['someone’s flip-flop','boot'],['a crab, very annoyed','fish']],other:[['a minnow','fish'],['an old boot','boot'],['a tadpole','fish']]};
function landFree(){
 const tbl=CATCH[here]||CATCH.other;let pick=tbl[Math.random()*tbl.length|0];
 if(here==='pier'&&!st.flags.bottle&&Q[st.m]&&Q[st.m].title==='Low Tide Pier')pick=objs[1]&&objs[1].c===1?tbl[1]:tbl[0];
 const a=P[1],img=pick[1]==='boot'?SPR.boot:pick[1]==='bottle'?SPR.bottle:SPR.fish,q=add({img,size:.2,u:F.bob.u,v:F.bob.v,h:0,sh:0},fx);q.vh=2;q.vu=(a.u-q.u)*1.2;q.vv=(a.v-q.v)*1.2;q.life=1.1;
 endFree();practice('fish');toast(`caught ${pick[0]}!`);sfx('place',.4,1.4);
 if(pick[1]==='bottle'&&!st.flags.bottle){st.flags.bottle=1;save();badge('bottle');setTimeout(()=>chain([[SYS,'A note in a bottle. Handwritten, on server letterhead.'],[3,'“If you’re reading this: the coastal merge is Thursday. I’m sorry. I tried to file something. There’s no form for it. —sable (admin)”'],[FB,'There’s no form for it.'],[FG,'Then somebody should make one.']],'Message in a bottle',()=>{const q2=Q[st.m];q2&&q2.onCatch&&q2.onCatch('bottle')}),900);return}
 if(perk('fish',2)&&pick[1]==='fish'){setTimeout(()=>chain([{who:FB,ask:[{t:'Keep it',then:[]},{t:'Release it',fr:3,flag:'released_some',then:[[FB,'Go on.'],[FG,'…I saw that.']]}]}],'Catch and release',()=>{const q2=Q[st.m];q2&&q2.onCatch&&q2.onCatch(pick[1])}),700);return}
 const q2=Q[st.m];q2&&q2.onCatch&&q2.onCatch(pick[1])
}
addEventListener('click',e=>{if(!st.on||!F.cast||G.reading||inStory)return;if(e.target.closest&&e.target.closest('button,a,.choices'))return;e.stopImmediatePropagation();e.preventDefault();if(F.bite)landFree();else{G.SFX.cancel();toast('too early. it swam off');endFree()}},true);

// ---------- verbs from perks, in the action menu ----------
const PLANTY=['RoseBush','Wildflowers','Daffodils','Tulips','Rubber_Tree_Plant','Jade_Plant','Spider_Plant','Nasturtium','Echinopsis_Maximus_Cactus'];
const NOTES={yard:'The puddles here have tadpoles in week two of development. The fence post by the mailbox is where the toads sleep.',dmv:'The ficus is plastic. The fly on it isn’t. Even here, something lives.',square:'Moss in the paver joints: that means the water table is high. The fountain is the only clean water on the server.',pond:'Forty-one calls a minute. Spring peepers, chorus frogs, one bullfrog who is clearly in charge.',pier:'Salt at the tideline. Frogs can’t take salt. But the marsh grass can, and frogs follow the grass.'};
function plantNear(a){let best=null,bd=.9;for(const q of [...decor,...scenery])if(!q.hidden&&q.mesh&&(PLANTY.includes(meshName(q))||q.planted)){const d=Math.hypot(q.u-a.u,q.v-a.v);if(d<bd){bd=d;best=q}}return best}
const meshName=q=>{for(const k in MESH)if(MESH[k]===q.mesh)return k;return ''};
function townPie(who,out){
 const a=P[who-1],extra=[];
 if(here==='pier'&&who===2&&!F.cast&&!D.cast&&inSea(a))extra.push(['Cast','g:fcast']);
 else if(who===2&&!F.cast&&!D.cast&&W.wet(a.u,a.v)>110&&!(Q[st.m]&&Q[st.m].title==='Gone fishing'&&phase==='play'))extra.push(['Cast','g:fcast']);
 if(perk('music',1))extra.push(['Hum the fence song','g:hum']);
 if(who===1&&perk('herp',2))extra.push(['Field notes','g:notes']);
 if(perk('garden',1)&&plantNear(a))extra.push(['Water the plant','g:water']);
 if(who===1&&perk('garden',2)&&here==='yard'&&!st.flags.cutting&&decorOf('roses')&&Math.hypot(decorOf('roses').u-a.u,decorOf('roses').v-a.v)<1)extra.push(['Take a cutting','g:cut']);
 if(perk('garden',2)&&st.flags.cutting&&here!=='yard'&&!(st.planted[here]||[]).length)extra.push(['Plant the cutting here','g:plant']);
 if(here==='pier'&&perk('garden',3)&&!st.flags.marsh)extra.push(['Plant salt grass','g:marsh']);
 if(who===1&&perk('herp',3)&&here==='pond'&&!st.flags.carry&&!st.flags.colony)extra.push(['Gather a few frogs','g:gather']);
 if(who===1&&st.flags.carry&&here==='yard')extra.push(['Let the frogs go here','g:release']);
 if(here==='pier'&&who===2&&perk('fish',3))extra.push(['Read the water','g:read']);
 return [...extra,...out]
}
function townPick(k,who){
 const a=P[who-1];
 if(k==='fcast'){castFree();return true}
 if(k==='hum'){hum(who);return true}
 if(k==='notes'){practice('herp');G.say(INNER.herp,'inner voice',[`<p>FIELD NOTES: ${NOTES[here]}</p>`],()=>{});return true}
 if(k==='water'){const p=plantNear(a);if(p){burst(p.u,p.v,.5,SPR.drop,10,.03,.6);let t=0;const g=()=>{t+=.06;p.scale=(p.baseS||(p.baseS=p.scale||1))*(1+.15*Math.sin(Math.min(1,t)*Math.PI));if(t<1)setTimeout(g,30)};g();practice('garden');pop(who,'love')}return true}
 if(k==='cut'){st.flags.cutting=1;save();toast('a cutting from Ms. Ribbons · plant it somewhere new');practice('garden');pop(1,'love');return true}
 if(k==='plant'){(st.planted[here]=st.planted[here]||[]).push([a.u+Math.cos(a.heading)*.4,a.v+Math.sin(a.heading)*.4]);save();placeScenery();practice('garden');toast('Ms. Ribbons has a sister now');if(Object.keys(st.planted).length>=2)badge('garden2');return true}
 if(k==='marsh'){st.flags.marsh=1;save();W.setFlood(.36);toast('salt grass planted · the water stepped back');practice('garden');pad('hope',3);return true}
 if(k==='read'){const e=4.4-Math.min(.9,W.flood+.15)*3.9;W.marks.length=0;for(let v=-2.2;v<=2.2;v+=.55)W.marks.push([e,v,false]);toast('this is where the water will be next');setTimeout(()=>{W.marks.length=0},6000);practice('fish');return true}
 if(k==='gather'){st.flags.carry=1;save();practice('herp');pop(1,'love');toast('five frogs in a wet bucket · take them to the yard');return true}
 if(k==='release'){st.flags.carry=0;st.flags.colony=1;st.flags.yardfrogs=1;save();placeScenery();practice('herp');pop(1,'love');badge('colony');setTimeout(()=>chain([[FB,'Are those… pond frogs?'],[FG,'They live here now. You can visit them.'],[FB,'I’ll bring them crickets.']],'',()=>{}),900);return true}
 if(k==='duet'){W.social(who,'chat');G.blip([...HUM,...HUM.map(f=>f*1.5)],{type:'triangle',gap:.18,dur:.24,vol:.045});practice('music');
  setTimeout(()=>{const g=GRADE.dawn;W.setGrade(g);if(W.flood>0)W.setFlood(Math.max(0,W.flood-.12));W.setRain(0);rainSound(0);pop(1,'love');pop(2,'love')},2400);return true}
 return false
}

Q.splice(10,0,...NEWQ);
BADGES.push(['colony','new neighbors','move frogs from the pond to the yard','puddle']);
BADGES.push(['appeal','vessel','win the appeal at window 4','bills'],['census','forty-one','count the frogs at the night pond','puddle'],['bottle','message in a bottle','fish at Low Tide Pier','marlin'],['boat','tackle box','bring Ron to the pier','marlin'],['tourist','every stop','ride Route 0 everywhere','idea'],['garden2','sister plant','plant a cutting in two places','roses'],['odd_dmv','regular at window 4','do every odd job at the DMV','bills'],['odd_square','local','do every odd job at Route 0','idea'],['odd_pond','night shift','do every odd job at the pond','puddle'],['odd_pier','beach bum','do every odd job at the pier','marlin']);
// ---------- frame update ----------
let lastT=0;
window.__gameTick=()=>{
 const now=performance.now(),dt=lastT?Math.min(.1,(now-lastT)/1000):0;lastT=now;
 if(!st.on&&!fx.length)return;
 const q=Q[st.m];
 if(st.on&&phase==='play'&&q&&q.tick&&!G.reading&&choiceEl.hidden&&!talking&&!travelling&&(q.place||'yard')===here)q.tick(dt);
 if(st.on)for(const f of scenery)if(f.yfrog){if(f.jump)hopStep(f,dt,1.4);else if((f.hop-=dt)<=0){f.hop=2+Math.random()*5;const an=Math.random()*6.3;f.jump={t:0,from:[f.u,f.v],to:[Math.max(-4.5,Math.min(-2.9,f.u+Math.cos(an)*.4)),Math.max(-2.4,Math.min(2.4,f.v+Math.sin(an)*.4))]};if(Math.random()<.3)G.blip([520,610],{type:'square',gap:.05,dur:.04,vol:.012})}}
 if(st.on){npcTick(dt);fishTick(dt);for(const f of scenery)if(f.ffly){f.ff+=dt;f.u+=Math.sin(f.ff*.7)*dt*.2;f.v+=Math.cos(f.ff*.5)*dt*.2;f.h=.4+.5*Math.abs(Math.sin(f.ff*.3));f.hidden=Math.sin(f.ff*2.3)<-.3}}
 // the mailbox in decor hides while the mail quest has its own
 const mb=decorOf('mailbox');if(mb)mb.hidden=!st.on||here!=='yard'||(phase!=='off'&&st.m===1&&!!D.box);
 for(const it of mine){
  if(it.held){const a=P[it.held-1],k=it.stack||0;it.u=a.u+Math.cos(a.heading)*.17;it.v=a.v+Math.sin(a.heading)*.17;it.h=(it.held===1?.8:.97)+k*.035;it.sh=0}
  if(it.fly){const f=it.fly;f.t+=dt/.7;const k=Math.min(1,f.t),b=P[f.to-1],tu=b.u+Math.cos(b.heading)*.17,tv=b.v+Math.sin(b.heading)*.17,th=f.to===1?.8:.97;
   it.u=f.from[0]+(tu-f.from[0])*k;it.v=f.from[1]+(tv-f.from[1])*k;it.h=f.from[2]+(th-f.from[2])*k+Math.sin(k*Math.PI)*.35;
   if(k>=1){it.fly=null;it.held=f.to;const d=f.done;d&&d()}}
  if(it.flutter!=null&&!it.held&&!it.fly)it.h=.18+.06*Math.sin(W.clock*3+it.flutter);
  if(it.free&&it.jump)hopStep(it,dt,1.4)
 }
 for(let i=fx.length-1;i>=0;i--){const f=fx[i];
  if(f.bubble){const a=P[f.who-1];f.u=a.u;f.v=a.v;f.h=headH(f.who)+.08+.03*Math.sin(W.clock*2.4);f.hidden=G.reading||!st.on||!choiceEl.hidden;continue}
  f.life-=dt;if(f.life<=0){drop(f);continue}
  if(f.rise){const a=P[f.who-1];f.u=a.u;f.v=a.v;f.h+=f.rise*dt}
  if(f.vh!=null){f.u+=f.vu*dt;f.v+=f.vv*dt;f.h=Math.max(0,f.h+f.vh*dt);f.vh-=(f.fall||3.2)*dt}
 }
 // autumn: leaves drift down around the two of them
 if(st.on&&leafFall&&!calm){leafT-=dt;if(leafT<=0){leafT=.25+Math.random()*.4;const a=P[Math.random()*2|0];add({img:Math.random()<.5?SPR.leaf:SPR.leaf2,size:.05,u:a.u+(Math.random()-.5)*3,v:a.v+(Math.random()-.5)*3,h:2.6,vu:.15,vv:(Math.random()-.5)*.2,vh:-.35,fall:0,life:7},fx)}}
 // idle chatter in the server chat while a quest is open
 if(st.on&&phase==='play'&&q&&q.barks&&!G.reading){barkT-=dt;if(barkT<=0){barkT=22+Math.random()*16;const b=q.barks[(D.bark=(D.bark||0)+1)%q.barks.length];chat(b[0],b[1])}}
 if(st.on&&rainLevel>.5&&Math.random()<dt/14)thunder();
 if(st.on)G.wake();
};
window.__gameHint=()=>{if(!st.on)return '';if(!choiceEl.hidden)return 'pick what to say';if(F.cast)return F.bite?`${CLICK} anywhere, now!`:'wait for the bobber…';{const q=Q[st.m];if(phase==='play'&&q&&(q.place||'yard')!==here)return `this quest is at ${PLACES[q.place||'yard'].name} · open route 0 (M)`}if(phase==='play'){const i=cur();return i>=0&&objs[i].hint?objs[i].hint():''}if(phase==='free')return touch?'hold for actions · tap people to talk':`${HOLD} for actions · ${CLICK} people to talk · M map · K skills`;return ''};
window.__gamePie=(who,level,items)=>{
 if(!st.on)return items;const L=lvl();
 let out=items.map(it=>{const [label,k]=it;const need=UNLOCK[k];return need&&need>L?[label+' · lv '+need,k,'locked']:it});
 if(level!=='solo'&&perk('music',3))out=[...out,['Duet','g:duet']];
 if(level==='solo'){out=townPie(who,out);const q=Q[st.m],extra=(phase==='play'&&q&&q.pie&&(q.place||'yard')===here)?q.pie(who):[];
  for(const o of ODD)if(here===(o.place||'yard')&&o.who===who&&!st.odd[o.k]&&oddNear(o,who))extra.push([o.label,'g:odd:'+o.k]);
  out=[...extra,...out]}
 return out
};
window.__gameEvent=(type,e)=>{
 if(!st.on)return;
 if(type==='npc'){npcClick(e.n);return}
 if(type==='pick'&&townPick(e.k,e.who))return;
 if(type==='act'&&e.soc){practice('charisma');if(e.k==='pdance')practice('music')}
 if(type==='act'&&e.soc){st.fr=Math.min(100,st.fr+3);const t=Date.now();if(!st.cool[e.k]||t-st.cool[e.k]>60000){st.cool[e.k]=t;const before=lvl();st.xp+=5;levelCheck(before)}
  pop(1);pop(2);if(['flirt','pdance','comp'].includes(e.k)&&SPR.love)setTimeout(()=>{pop(1,'love');pop(2,'love')},1400);if(st.fr>=75)badge('friends');save();draw()}
 if(type==='pick'&&e.k.startsWith('odd:')){const o=ODD.find(x=>x.k===e.k.slice(4)),d=o&&oddNear(o,o.who);if(!o||!d)return;
  if(o.place){st.odd[o.k]=1;save();W.act(o.who,['jukebox','boombox','deckchair','fountain'].includes(o.k)?'laugh':'shrug');setTimeout(()=>chat(o.say[0],o.say[1]),700);
   if(o.k==='jukebox'||o.k==='boombox')G.blip([262,330,392,330,262,392,523],{type:'square',gap:.14,dur:.12,vol:.035});if(o.k==='fountain')setTimeout(()=>burst(d.u,d.v,.9,SPR.drop,12,.03,1.2),400);if(o.k==='clock')G.blip([784,659],{type:'sine',gap:.4,dur:.5,vol:.04});
   setTimeout(()=>reward(o.xp,2,o.done),900);const pl=ODD.filter(x=>x.place===here);if(pl.every(x=>st.odd[x.k]))badge('odd_'+here);if(ODD.every(x=>st.odd[x.k]))badge('odd');return}
  st.odd[o.k]=1;save();W.act(o.who,o.k==='roses'?'laugh':o.k==='puddle'?'swim':'shrug');setTimeout(()=>chat(o.say[0],o.say[1]),700);
  if(o.k==='flamingo'){let t=0;const spin=()=>{t+=.05;d.yaw+=.5*(1-t);d.h=Math.sin(Math.min(1,t)*Math.PI)*.25;if(t<1)setTimeout(spin,30);else d.h=0};setTimeout(spin,500)}
  if(o.k==='roses'&&SPR.love)setTimeout(()=>pop(1,'love'),400);
  if(o.k==='gnome')setTimeout(()=>burst(d.u,d.v,.5,SPR.star,5,.08,.6),500);
  if(o.k==='trash'){let t=0;const lift=()=>{t+=.04;d.hidden=t>.5&&t<1.6;if(t<2)setTimeout(lift,40);else d.hidden=false};setTimeout(lift,600)}
  if(o.k==='mailbox')setTimeout(()=>burst(d.u,d.v,1.1,SPR.letter,3,.12,.5),500);
  if(o.k==='puddle')setTimeout(()=>burst(P[1].u,P[1].v,.05,SPR.drop,14,.04,1.4),300);
  setTimeout(()=>reward(o.xp,2,o.done),900);if(ODD.every(x=>st.odd[x.k]))badge('odd');return}
 const q=Q[st.m];if(phase==='play'&&q&&q.on)q.on(type,e)
};
addEventListener('click',e=>{if(!st.on||phase!=='play'||!D.cast||G.reading)return;if(e.target.closest&&e.target.closest('button,a'))return;const ev={};Q[st.m].on&&Q[st.m].on('click',ev);if(ev.used){e.stopImmediatePropagation();e.preventDefault()}},true);
addEventListener('keydown',e=>{if(!st.on||phase!=='play'||!D.cast||G.reading)return;if(e.code==='Space'||e.key==='Enter'){const ev={};Q[st.m].on('click',ev);if(ev.used){e.preventDefault();e.stopImmediatePropagation()}}},true);

// ---------- drawing the card ----------
function draw(){
 btn.setAttribute('aria-pressed',st.on);card.hidden=!st.on;document.body.classList.toggle('questing',st.on);
 if(!st.on)return;
 const L=lvl(),lo=LEVELS[L-1][0],hi=LEVELS[L]?LEVELS[L][0]:lo,pct=hi>lo?(st.xp-lo)/(hi-lo)*100:100;
 $('.lv').innerHTML=`<b>lv ${L}</b> ${LEVELS[L-1][1]}`;$('.xp i').style.width=pct+'%';$('.xp').title=hi>lo?`${st.xp} / ${hi} XP`:`${st.xp} XP`;
 $('.fr .bar i').style.width=st.fr+'%';$('.fr').title=`friendship ${st.fr}/100`;$('.tier').textContent=`${TIER()} · at ${PLACES[here].name}`;
 $('.qhead').setAttribute('aria-expanded',!collapsed);card.classList.toggle('min',collapsed);
 if(phase==='free'||st.m>=Q.length){$('.ch').textContent='epilogue';$('h4').textContent='Same time tomorrow';$('.obj').innerHTML=`<li>The story’s done. They’re still here. Everything together still counts.</li><li><button class="again" type="button">play the story again</button></li>`;
  $('.again').onclick=e=>{e.stopPropagation();st.m=0;st.seenCh=-1;st.flags={};save();begin(0)}}
 else{const q=Q[st.m];$('.ch').textContent=`chapter ${q.n} · ${CH[q.n][0]} · ${st.m+1}/${Q.length}`;$('h4').textContent=q.title;
  const c=phase==='play'||phase==='outro'?cur():0;
  $('.obj').innerHTML=objs.map((o,i)=>{const n=o.n||1,done=o.c>=n,now=i===c&&phase==='play';return `<li class="${done?'done':now?'now':'later'}"><span class="box">${done?'✓':''}</span><span>${o.t}${n>1?` <i>${o.c}/${n}</i>`:''}</span></li>`}).join('')}
 const q=Q[st.m];$('.extra').innerHTML=(phase==='play'||phase==='outro')&&q&&q.extra?q.extra():'';
 const oddDone=ODD.filter(o=>st.odd[o.k]).length;
 $('.odd').innerHTML=`<span>odd jobs <em>${oddDone}/${ODD.length}</em> · ${PLACES[here].name}</span>`+ODD.filter(o=>(o.place||'yard')===here).map(o=>`<i class="${st.odd[o.k]?'done':''}">${st.odd[o.k]?'✓ ':''}${o.label.toLowerCase()}</i>`).join('');
 $('.badges').innerHTML=`<span>badges <em>${Object.keys(st.badges).length}/${BADGES.length}</em></span>`+BADGES.map(([k,name,how,ic])=>`<img class="px${st.badges[k]?' got':''}" src="game/ui/${ic}.png" alt="${name}" title="${st.badges[k]?name:'??? · '+how}">`).join('');
}

// ---------- on / off ----------
function setOn(on){
 st.on=on;save();G.closePie();G.setSigns(!on);
 mapBtn.hidden=skBtn.hidden=!on;
 if(on){placeDecor();loadPeople();begin(st.m);G.SFX.toggle();sfx('yes',.5);drawSkills()}
 else{endFree();mapEl.hidden=skEl.hidden=true;if(here!=='yard'){arrive('yard')}for(const n of Object.values(people)){n.hidden=true;if(n.tagEl)n.tagEl.style.display='none'}for(const q of scenery)drop(q);scenery=[];clearList(mine);setGoals([]);think([]);phase='off';choiceEl.hidden=true;cardEl.hidden=true;paperEl.hidden=true;credEl.hidden=true;chatEl.innerHTML='';
  W.setGrade(GRADE.day);W.setRain(0);W.setFlood(0);rainSound(0);leafFall=false;W.hold(false);G.SFX.toggle()}
 for(const d of decor)d.hidden=!on||here!=='yard';
 draw()
}
// the game is a secret: type f-r-o-g to unlock it (or open the page with ?frog), type it again to hide it all
const UNLK='fgfb.game';let unlocked=false;try{unlocked=localStorage.getItem(UNLK)==='1'||/[?&]frog\b/.test(location.search);if(unlocked)localStorage.setItem(UNLK,'1')}catch(e){}
btn.hidden=!unlocked;let typed='';if(!unlocked&&st.on){st.on=false;save()}
function setUnlocked(u){unlocked=u;try{u?localStorage.setItem(UNLK,'1'):localStorage.removeItem(UNLK)}catch(e){}btn.hidden=!u;
 if(u){G.blip([392,494,587,784],{type:'triangle',gap:.09,dur:.12,vol:.05});setOn(true)}else{if(st.on)setOn(false);G.blip([587,494,392],{type:'triangle',gap:.09,dur:.12,vol:.04})}}
addEventListener('keydown',e=>{if(e.altKey||e.ctrlKey||e.metaKey||e.repeat||e.key.length!==1)return;if(e.target.closest&&e.target.closest('input,textarea'))return;if(G.reading||inStory||!choiceEl.hidden)return;
 typed=(typed+e.key.toLowerCase()).slice(-4);if(typed==='frog'){typed='';setUnlocked(!unlocked)}});
btn.addEventListener('click',e=>{e.stopPropagation();if(inStory&&st.on)return;setOn(!st.on)});
addEventListener('keydown',e=>{if(e.altKey||e.ctrlKey||e.metaKey||e.repeat)return;if(e.target.closest&&e.target.closest('input,textarea'))return;if(unlocked&&e.key.toLowerCase()==='q'&&!G.reading&&!inStory&&choiceEl.hidden){e.preventDefault();setOn(!st.on)}});
loadAssets().then(()=>{if(st.on)setOn(true)});
draw();
// for testing in the console: __quest.jump(n) starts quest n (0-based)
window.__quest={travel,get here(){return here},people:()=>people,talk,TREES,get F(){return F},jump(n){st.m=n;st.seenCh=-1;save();begin(n)},get state(){return st},get phase(){return phase},get D(){return D}};
}
if(window.__game)start();else addEventListener('gameapi',start,{once:true});
})();
