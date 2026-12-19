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
const KEY='fgfb.quests.2',PLAYLIST='https://open.spotify.com/playlist/1C1iqs2iAcU9Vh9XLZ4Fw1';
function start(){
const G=window.__game,W=G.world,P=W.players,touch=matchMedia('(pointer: coarse)').matches,CLICK=touch?'tap':'click',HOLD=touch?'hold':'right-click';
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- saved progress ----------
let st={on:false,xp:0,fr:0,m:0,odd:{},badges:{},flags:{},cool:{},seenCh:-1};
try{Object.assign(st,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}};

// ---------- levels and friendship ----------
const LEVELS=[[0,'new player'],[30,'neighbor'],[90,'pen pal'],[170,'regular'],[270,'close friend'],[390,'player two'],[530,'same time tomorrow']];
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
 <p class="you"><span>and starring</span>you, as both of them</p><p class="end">${flag('release')?'one frog, released · ':flag('keep')?'one frog, kept · ':''}friendship ${st.fr}/100 · level ${lvl()}</p>
 <a href="${PLAYLIST}" target="_blank" rel="noopener">listen to the songs ↗</a><button type="button">keep playing</button></div>`;
 credEl.hidden=false;pad('home',6,.03);const close=()=>{credEl.hidden=true;begin(st.m)};credEl.querySelector('button').onclick=e=>{e.stopPropagation();close()}
}

// ---------- quests ----------
const S=s=>typeof s==='function'?s():s;
const flag=k=>!!st.flags[k];
const CH={1:['new on the server','two strangers, one fence'],2:['chores','the boring parts are the parts you share'],3:['rescue','how do organisms adapt to an inhospitable world?'],4:['the DMV','time passes faster with someone in line'],5:['high water','the oceans keep rising']};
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
  for(const f of D.forms)if(!f.held&&!f.fly){f.u+=Math.sin(W.clock*.7+f.flutter)*dt*.05;f.v+=Math.cos(W.clock*.5+f.flutter)*dt*.04}
  if(cur()===0)for(const f of D.forms){if(!f.held&&!f.fly&&dist(a,f.u,f.v)<.32){f.held=1;f.stack=D.forms.filter(q=>q.held).length;sfx('place',.35,1.2);prog(0);setGoals(D.forms.filter(q=>!q.held).map(q=>[q.u,q.v,.18]));if(cur()===1){fenceGoals();think([[2,'bills']])}}}
  if(cur()===1){fenceGoals();if(atFence()&&!D.sent){D.sent=1;D.forms.forEach((f,i)=>setTimeout(()=>fly(f,2,i===2?()=>prog(1):null),i*260))}}},
 outro:[[FB,'Form 1040-LSO. Page two of thirty-one.'],[FB,'My dad does his on paper. Real paper. He still lives like it’s 1994.'],[FG,'Do you live with him?'],[FB,'In his house. With my grandparents’ furniture. Two years now.'],{who:FG,ask:[{t:'“That sounds kind of cozy.”',fr:5,then:[[FB,'It’s cozy like a museum is cozy.']]},{t:'“Do you want to leave?”',fr:7,flag:'leave',then:[[FB,'I want to want to.']]},{t:'“I could help you file.”',fr:6,then:[[FB,'Nobody’s good at forms.'],[FG,'I am. I’m very good at forms.']]}]}],
 barks:[[2,'there goes schedule C'],[1,'got one!'],[2,'they’re all the same form. they’re all bad']]},
{n:2,title:'Keep something alive',xp:50,w:{grade:'gold'},
 intro:[[FG,'My garden looks thirsty.'],[FB,'It’s a game. They can’t die.'],[FG,'Everything can die. That’s the point of watering it.']],
 objs:[{t:'Water the plants',n:3,hint:()=>`walk Frog Girl to each plant and wait a moment`}],
 setup(){const sap=dry(-1.15,.95);D.sap=add({mesh:MESH.RoseBush,u:sap[0],v:sap[1],h:0,scale:.45,sh:.12});D.plants=[decorOf('roses'),decorOf('flowers'),D.sap].filter(Boolean);D.plants.forEach(p=>p.wet=0);setGoals(D.plants.map(p=>[p.u+.35,p.v,.2]));think([[1,'sprinkler']])},
 tick(dt){const a=P[0];for(const p of D.plants){if(p.done)continue;const near=dist(a,p.u+.35,p.v)<.45&&still(a);p.wet=near?p.wet+dt:0;
  if(near&&Math.random()<.5)add({img:SPR.drop,size:.03,u:a.u+Math.cos(a.heading)*.15,v:a.v+Math.sin(a.heading)*.15,h:.7,vu:(p.u-a.u)*1.4,vv:(p.v-a.v)*1.4,vh:.6,life:.7},fx);
  if(p.wet>1.4){p.done=1;p.grow=1;pop(1,'love');ding();prog(0);setGoals(D.plants.filter(q=>!q.done).map(q=>[q.u+.35,q.v,.2]))}}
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
   f.hop-=dt;if(f.hop<=0&&!f.jump){const d=dist(a,f.u,f.v),away=Math.atan2(f.v-a.v,f.u-a.u),an=d<.8?away+(Math.random()-.5):Math.random()*6.3;
    let tu=f.u+Math.cos(an)*.35,tv=f.v+Math.sin(an)*.35;tu=Math.max(-3.2,Math.min(-.55,tu));tv=Math.max(-2.2,Math.min(2.2,tv));if(Math.hypot(tu-f.base[0],tv-f.base[1])>1.1){tu=f.base[0];tv=f.base[1]}
    f.jump={t:0,from:[f.u,f.v],to:[tu,tv]};f.flip=tu>f.u;f.hop=1.2+Math.random()*1.8;if(Math.random()<.3)G.blip([1400+Math.random()*300],{type:'sine',dur:.04,vol:.02})}
   hopStep(f,dt,2.2);
   if(cur()===0&&dist(a,f.u,f.v)<.3){f.held=1;f.jump=null;f.img=SPR.frog;f.h=0;f.stack=D.frogs.filter(q=>q.held).length;G.blip([660,880],{type:'triangle',gap:.05,dur:.07,vol:.06});prog(0);const n=D.frogs.filter(q=>q.held).length;chat(1,['gotcha','hi baby','two!!','last one, come here'][n-1])}}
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
   if(!D.bite&&D.wait<=0){D.bite=1;D.biteT=1;G.blip([180,150],{type:'sawtooth',gap:.06,dur:.07,vol:.05})}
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
{n:5,title:'Worth saving',xp:100,w:{grade:'storm',rain:.9,flood:.45},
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
 outro:()=>[[FB,flag('harsh')?'Sorry I left.':'You waited.'],[FG,'I’ll always wait at the fence.'],[FB,'I don’t know if anything is worth saving.'],[FB,'But I don’t want to log off.']],
 barks:[[1,'the water’s at the gnome'],[2,'i know'],[1,'my frogs are fine. they love this'],[2,'of course they do']]},
{n:5,title:'Dance in the rain',xp:120,w:{grade:'storm',rain:1,flood:.78},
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
 {k:'puddle',who:2,label:'Stomp in the puddle',done:'stomped in a puddle',xp:10,say:[2,'ok i get why she likes this']}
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
 if(i>=Q.length){phase='free';weather({grade:'dawn'});draw();return}
 const q=Q[i];phase='intro';objs=q.objs.map(o=>({...o,c:0}));draw();
 const go=()=>{weather(q.w||{});chain(S(q.intro),q.title,()=>{if(!st.on)return;phase='play';q.setup&&q.setup();draw();G.wake();barkT=12})};
 if(st.seenCh!==q.n){st.seenCh=q.n;save();weather(q.w||{});const [name,line]=CH[q.n];chapterCard(q.n,name,line,go)}else go()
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
 const now=lvl();if(now<=before)return;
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
 toast(`caught ${name}!`);sfx('place',.4,1.4);chat(2,n===0?'a boot. classic':'A FISH');endCast();prog(1)
}

// ---------- the yard objects ----------
function placeDecor(){
 if(decor.length||!ready)return;
 const spots=[['flamingo','Pink_Flamingo',2.45,-1.85,2.6],['roses','RoseBush',-2.75,-.35,0],['gnome','prop_gnome',-1.35,2.05,.6],['trash','outdoor_trash_can',3.15,-2.35,-1.57],['flowers','Wildflowers',-2.35,1.55,0],['mailbox','mailbox',-2.1,-1.25,Math.PI/2]];
 for(const [name,mesh,u0,v0,yaw] of spots){if(!MESH[mesh])continue;const [u,v]=dry(u0,v0);add({name,mesh:MESH[mesh],u,v,h:0,yaw,sh:Math.min(.5,(MESH[mesh].h||.4)*.45)},decor)}
}
const oddNear=(o,who)=>{if(o.k==='puddle')return W.wet(P[1].u,P[1].v)>110?P[1]:null;const d=decorOf(o.k);return d&&dist(P[who-1],d.u+(o.k==='mailbox'?.3:0),d.v)<.95?d:null};

// ---------- frame update ----------
let lastT=0;
window.__gameTick=()=>{
 const now=performance.now(),dt=lastT?Math.min(.1,(now-lastT)/1000):0;lastT=now;
 if(!st.on&&!fx.length)return;
 const q=Q[st.m];
 if(st.on&&phase==='play'&&q&&q.tick&&!G.reading&&choiceEl.hidden)q.tick(dt);
 // the mailbox in decor hides while the mail quest has its own
 const mb=decorOf('mailbox');if(mb)mb.hidden=!st.on||(phase!=='off'&&st.m===1&&!!D.box);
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
window.__gameHint=()=>{if(!st.on)return '';if(!choiceEl.hidden)return 'pick what to say';if(phase==='play'){const i=cur();return i>=0&&objs[i].hint?objs[i].hint():''}if(phase==='free')return `${HOLD} someone for actions · odd jobs and badges in the quest card`;return ''};
window.__gamePie=(who,level,items)=>{
 if(!st.on)return items;const L=lvl();
 let out=items.map(it=>{const [label,k]=it;const need=UNLOCK[k];return need&&need>L?[label+' · lv '+need,k,'locked']:it});
 if(level==='solo'){const q=Q[st.m],extra=(phase==='play'&&q&&q.pie)?q.pie(who):[];
  for(const o of ODD)if(o.who===who&&!st.odd[o.k]&&oddNear(o,who))extra.push([o.label,'g:odd:'+o.k]);
  out=[...extra,...out]}
 return out
};
window.__gameEvent=(type,e)=>{
 if(!st.on)return;
 if(type==='act'&&e.soc){st.fr=Math.min(100,st.fr+3);const t=Date.now();if(!st.cool[e.k]||t-st.cool[e.k]>60000){st.cool[e.k]=t;const before=lvl();st.xp+=5;levelCheck(before)}
  pop(1);pop(2);if(['flirt','pdance','comp'].includes(e.k)&&SPR.love)setTimeout(()=>{pop(1,'love');pop(2,'love')},1400);if(st.fr>=75)badge('friends');save();draw()}
 if(type==='pick'&&e.k.startsWith('odd:')){const o=ODD.find(x=>x.k===e.k.slice(4)),d=o&&oddNear(o,o.who);if(!o||!d)return;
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
 $('.fr .bar i').style.width=st.fr+'%';$('.fr').title=`friendship ${st.fr}/100`;$('.tier').textContent=TIER();
 $('.qhead').setAttribute('aria-expanded',!collapsed);card.classList.toggle('min',collapsed);
 if(phase==='free'||st.m>=Q.length){$('.ch').textContent='epilogue';$('h4').textContent='Same time tomorrow';$('.obj').innerHTML=`<li>The story’s done. They’re still here. Everything together still counts.</li><li><button class="again" type="button">play the story again</button></li>`;
  $('.again').onclick=e=>{e.stopPropagation();st.m=0;st.seenCh=-1;st.flags={};save();begin(0)}}
 else{const q=Q[st.m];$('.ch').textContent=`chapter ${q.n} · ${CH[q.n][0]} · ${st.m+1}/${Q.length}`;$('h4').textContent=q.title;
  const c=phase==='play'||phase==='outro'?cur():0;
  $('.obj').innerHTML=objs.map((o,i)=>{const n=o.n||1,done=o.c>=n,now=i===c&&phase==='play';return `<li class="${done?'done':now?'now':'later'}"><span class="box">${done?'✓':''}</span><span>${o.t}${n>1?` <i>${o.c}/${n}</i>`:''}</span></li>`}).join('')}
 const q=Q[st.m];$('.extra').innerHTML=(phase==='play'||phase==='outro')&&q&&q.extra?q.extra():'';
 const oddDone=ODD.filter(o=>st.odd[o.k]).length;
 $('.odd').innerHTML=`<span>odd jobs <em>${oddDone}/${ODD.length}</em></span>`+ODD.map(o=>`<i class="${st.odd[o.k]?'done':''}">${st.odd[o.k]?'✓ ':''}${o.label.toLowerCase()}</i>`).join('');
 $('.badges').innerHTML=`<span>badges <em>${Object.keys(st.badges).length}/${BADGES.length}</em></span>`+BADGES.map(([k,name,how,ic])=>`<img class="px${st.badges[k]?' got':''}" src="game/ui/${ic}.png" alt="${name}" title="${st.badges[k]?name:'??? · '+how}">`).join('');
}

// ---------- on / off ----------
function setOn(on){
 st.on=on;save();G.closePie();G.setSigns(!on);
 if(on){placeDecor();begin(st.m);G.SFX.toggle();sfx('yes',.5)}
 else{clearList(mine);setGoals([]);think([]);phase='off';choiceEl.hidden=true;cardEl.hidden=true;paperEl.hidden=true;credEl.hidden=true;chatEl.innerHTML='';
  W.setGrade(GRADE.day);W.setRain(0);W.setFlood(0);rainSound(0);leafFall=false;W.hold(false);G.SFX.toggle()}
 for(const d of decor)d.hidden=!on;
 draw()
}
btn.addEventListener('click',e=>{e.stopPropagation();if(inStory&&st.on)return;setOn(!st.on)});
addEventListener('keydown',e=>{if(e.altKey||e.ctrlKey||e.metaKey||e.repeat)return;if(e.target.closest&&e.target.closest('input,textarea'))return;if(e.key.toLowerCase()==='q'&&!G.reading&&!inStory&&choiceEl.hidden){e.preventDefault();setOn(!st.on)}});
loadAssets().then(()=>{if(st.on)setOn(true)});
draw();
// for testing in the console: __quest.jump(n) starts quest n (0-based)
window.__quest={jump(n){st.m=n;st.seenCh=-1;save();begin(n)},get state(){return st},get phase(){return phase},get D(){return D}};
}
if(window.__game)start();else addEventListener('gameapi',start,{once:true});
})();
