'use strict'
const app=document.getElementById('app'),$=s=>document.getElementById(s)
const [token,side]=location.hash.slice(1).split('.'),phone=side!==undefined,me=+side||0
const color=['蓝','橙'],abc='ABCD',keys=['ASDF','JKL;']
const crop=[[32,175,245,190],[334,95,362,270],[725,0,529,368],[17,543,263,187],[302,441,392,295],[694,368,560,374],[8,943,242,212],[287,852,378,320],[665,744,589,438]]
// Remove the translucent matte on guide thumbnails without keying out white fur.
// The cat and cloud frames have denser halos than the other portraits.
document.body.insertAdjacentHTML('beforeend',`<svg width="0" height="0" aria-hidden="true" style="position:absolute;pointer-events:none">
 <defs>
  <filter id="guideSoft"><feComponentTransfer><feFuncA type="table" tableValues="0 0 .08 .23 .38 .5 .62 .74 .84 .94 1"/></feComponentTransfer></filter>
  <filter id="guideCloud"><feComponentTransfer><feFuncA type="table" tableValues="0 0 0 .01 .14 .39 .65 .81 .92 .98 1"/></feComponentTransfer></filter>
  <filter id="guideCat"><feComponentTransfer><feFuncA type="table" tableValues="0 0 0 0 0 0 .08 .44 .82 .97 1"/></feComponentTransfer></filter>
 </defs>
</svg>`)
function portrait(id,n){
 const matte=id===8?'guideCat':id===23?'guideCloud':'guideSoft'
 const index=roster.indexOf(id),j=(index%15)*3+n
 return '<span class="sprite portrait" style="--matte:url(#'+matte+');--pad:75%;aspect-ratio:4/3;background-image:url(guide'+Math.floor(index/15)+'.png);background-size:500% 900%;background-position:'+j%5*25+'% '+Math.floor(j/5)*12.5+'%"></span>'
}
function sprite(p,l,cls=''){
 if(phone)return portrait(p,l)
 if(p>=3||S.phase!=='lobby')return recruitSprite(p*3+l,'beasts',cls)
 const [x,y,w,h]=crop[p*3+l]
 return '<span class="sprite '+cls+'" style="aspect-ratio:'+w+'/'+h+';--pad:'+100*h/w+'%;background-size:'+1254/w*100+'% '+1254/h*100+'%;background-position:'+x/(1254-w)*100+'% '+y/(1254-h)*100+'%"></span>'
}

const hp=v=>Math.ceil(v),clock=t=>[Math.floor(t/60000),Math.floor(t/1000)%60].map(z=>String(z).padStart(2,'0')).join(':')
function timeout(t){return S.rules.round?clock(Math.max(0,S.rules.round*1000-t)):tr(S.battle>=45000?'狂暴':'对决')}
const difficulty=['混合','基础','进阶']
const courseTitle=p=>grades[p.g]+' · '+bankNames(p.g)[p.bank]+' · '+difficulty[p.style]
const familyText=r=>r.parent?'亲子模式 · '+color[r.parent-1]+'方能量 '+r.rate+'%':'标准模式 · 双方能量 100%'
function mode(p){return grades[p.g]+' · '+['混合','基础','进阶'][p.style]}
let audio
if(!phone&&window.Soundtrack&&window.AudioContext)audio=new AudioContext({latencyHint:'playback'})
function tone(n=600){
 try{if(!audio||!(phone?snap&&snap.rules.sound:S.rules.sound))return;let a=audio.createOscillator(),g=audio.createGain();a.type='sine';a.frequency.value=n;a.frequency.exponentialRampToValueAtTime(n*1.45,audio.currentTime+.12);g.gain.value=.08;g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.23);a.connect(g);g.connect(audio.destination);a.start();a.stop(audio.currentTime+.24)}catch{}
}
document.addEventListener('click',()=>{try{if(!audio)audio=new AudioContext();audio.resume()}catch{}})
let online=[false,false],ips=[],seats=[],ip=0,lastKey='',outbox=[],snap=null,local=[false,false],dead=false,pausedAt=0,bot=false
let pendingPet=null,pollTimer=null
function act(m){
 const last=outbox[outbox.length-1]
 if(m.petReceipt&&last&&last!==sent&&last.m.petReceipt)outbox.pop()
 outbox.push({id:Math.random().toString(36).slice(2),m})
 if(relay){relay.flush();return}
 if(phone&&pollTimer!==null&&!dead){
  clearTimeout(pollTimer)
  pollTimer=setTimeout(poll,0)
 }
}
function showPhonePet(id){
 if(!snap||snap.phase!=='lobby'||snap.pairing||!galleryOwned().includes(id))return
 const receipt=choiceReceipt()
 pendingPet={id,receipt,until:Date.now()+3000}
 act({type:'config',pet:id,petReceipt:receipt})
 const strip=app.querySelector('.petStrip')
 if(!strip)return
 const temp=document.createElement('div')
 temp.innerHTML=petStrip(me,id)
 strip.querySelector('.chosenPet').replaceWith(temp.querySelector('.chosenPet'))
 strip.nextElementSibling.replaceWith(temp.querySelector('.petTrait'))
}
function reconcilePet(s){
 if(!pendingPet)return
 if(!s||s.phase!=='lobby'||s.pairing||s.p.petReceipt===pendingPet.receipt||Date.now()>pendingPet.until){
  pendingPet=null
  lastKey=''
 }
}

function choiceReceipt(){
 return Array.from(crypto.getRandomValues(new Uint8Array(12)),x=>x.toString(16).padStart(2,'0')).join('')
}
function studyDay(){
 const now=new Date()
 return Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())/86400000
}
function menuIcon(key){
 const glyph={daily:'☀',endless:'∞',random:'⚄',review:'✓'}
 return '<span class="menuIcon" aria-hidden="true">'+glyph[key]+'</span>'
}
// Preview lobby choices immediately. Only the host can commit a stage or start a game.
let lobbyDraft=null
function lobbyView(s){
 if(!lobbyDraft)return s
 return {...s,...lobbyDraft.mode,p:{...s.p,...lobbyDraft.course,ready:false}}
}
function lobbyChoice(group,value){
 if(!phone||me!==0||snap?.phase!=='lobby'||snap.pairing)return
 const s=lobbyView(snap),p=s.p,limit=Math.min(s.cleared,missions.length-1)
 const draft=lobbyDraft||{}
 let m
 if(group==='mode'){
  const solo=value==='solo'
  if(solo===s.solo)return
  draft.mode={solo,stage:solo?limit:s.stage,challenge:null}
  m={type:'tv',key:value}
 }else if(group==='stage'){
  if(!s.solo||value<0||value>limit)return
  draft.mode={solo:true,stage:value,challenge:null}
  m={type:'tv',key:String(value)}
 }else if(group==='challenge'){
  if(!s.solo||!challengeNames[value])return
  const stage=value==='daily'?1+studyDay()%(missions.length-1):value==='endless'?19:value==='review'?limit:rand(1,limit)
  draft.mode={solo:true,stage,challenge:value,wave:1}
  m={type:'challenge',kind:value,stage}
 }else{
  const course={g:p.g,style:p.style,bank:p.bank}
  if(group==='g'&&value!==p.g)course.bank=0
  course[group]=value
  draft.course=course
  m={type:'config',...course}
 }
 draft.receipt=choiceReceipt()
 draft.until=Date.now()+3500
 lobbyDraft=draft
 const slot=m.type==='config'?'course':group==='mode'?'mode':'stage'
 const last=outbox[outbox.length-1]
 if(last&&last!==sent&&last.m.lobbySlot===slot)outbox.pop()
 act({...m,lobbySlot:slot,lobbyReceipt:draft.receipt})
 renderPad(lobbyView(snap))
}
const pickerTitles={g:'练习年级',bank:'练习内容',style:'题目难度',stage:'选择章节'}
const levels=['基础 + 进阶','基础','进阶']
function courseButtons(p,solo){
 const values={g:grades[p.g],style:levels[p.style],bank:bankNames(p.g)[p.bank]}
 return ['g','style','bank'].map(key=>`<button class="courseField" id="${key}" onclick="openChoice('${key}')" aria-haspopup="dialog"><small>${pickerTitles[key]}</small><b>${values[key]}</b></button>`).join('')+(solo?'':'<small class="courseHint">蓝方选题，双方答同一道题</small>')
}
function openChoice(key){
 if($('choiceSheet')||me||(phone?snap:S)?.phase!=='lobby')return
 const s=phone?lobbyView(snap):S,p=phone?s.p:s.p[0],progress=phone?s.cleared:cleared,limit=Math.min(progress,missions.length-1)
 const labels={g:grades,style:levels,bank:bankNames(p.g),stage:chapters}[key]
 const selected=key==='stage'?Math.floor(s.stage/10):p[key]
 const hints={g:'切换年级后，将练习该年级的全部专题',bank:grades[p.g]+' · 选择一个专题，或混合练习',style:'选择适合自己的难度',stage:'已通关 '+progress+' / '+missions.length+' 关'}
 const notes=[s.solo&&!s.challenge&&p.bank<=4?'随关卡推进，进阶题逐渐增多':'混合练习基础题和进阶题','先练熟基本题型','挑战更复杂的题目']
 const options=labels.map((text,i)=>{
  const locked=key==='stage'&&i*10>limit
  const heading=key==='stage'?'第 '+(i+1)+' 章 · '+text:text
  const detail=key==='style'?notes[i]:key==='stage'?(locked?'尚未解锁':'第 '+(i*10+1)+' – '+(i*10+10)+' 关'):key==='bank'&&!i?'混合练习 4 个内置专题':''
  return `<button data-index="${i}" aria-pressed="${i===selected}" ${locked?'disabled':''}><span>${heading}${detail?'<small>'+detail+'</small>':''}</span></button>`
 }).join('')
 const trigger=app.querySelector(key==='stage'?'.chapterSelect':'#'+key)
 showPicker(key,pickerTitles[key],hints[key],options,trigger,i=>{
  const value=key==='stage'?Math.min(limit,i*10+9):i
  if(phone)return lobbyChoice(key,value)
  if(S.phase!=='lobby')return
  if(key==='stage'&&S.solo)selectStage(value)
  else if(key==='stage')return
  else sharedCourse(key==='g'?value:p.g,key==='g'?0:key==='bank'?value:p.bank,key==='style'?value:p.style)
 })
}
// Local dialogs use the same keyboard and focus conventions as option sheets.
function gamePrompt(title,message,accept){
 if($('gamePrompt'))return Promise.resolve(null)
 const previous=document.activeElement
 const el=document.createElement('div')
 el.id='gamePrompt'
 el.innerHTML='<form role="dialog" aria-modal="true" aria-labelledby="promptTitle"><h2 id="promptTitle"></h2><p></p><footer class="dialogActions"><button type="button">取消</button><button type="submit"></button></footer></form>'
 el.querySelector('h2').textContent=title
 el.querySelector('p').textContent=message
 const [cancel,ok]=el.querySelectorAll('button')
 ok.textContent=accept
 ok.className=accept==='删除'?'dangerAction':'primaryPlay'
 document.body.appendChild(el)
 return new Promise(resolve=>{
  const finish=result=>{el.remove();previous?.focus({preventScroll:true});resolve(result)}
  el.onsubmit=e=>{e.preventDefault();finish(true)}
  cancel.onclick=()=>finish(null)
  el.onkeydown=e=>{
   e.stopPropagation()
   if(e.key==='Escape'){e.preventDefault();finish(null)}
   if(e.key==='Tab'){
    const items=[cancel,ok]
    e.preventDefault();items[(items.indexOf(document.activeElement)+(e.shiftKey?-1:1)+items.length)%items.length].focus()
   }
  }
  cancel.focus()
 })
}
function showPicker(key,title,hint,options,trigger,select){
 if($('choiceSheet'))return
 const el=document.createElement('div')
 el.id='choiceSheet'
 el.innerHTML=`<div class="choiceBox" role="dialog" aria-modal="true" aria-labelledby="pickerTitle"><div class="grab"></div><header><b id="pickerTitle">${title}</b><button aria-label="关闭">×</button></header><p>${hint}</p><div class="choicesFor-${key} pickOptions">${options}</div></div>`
 function close(){
  el.remove()

  trigger?.focus({preventScroll:true})
 }
 el.onclick=e=>{
  const b=e.target.closest('button')
  if(e.target!==el&&!b)return
  if(b?.hasAttribute('data-index')){
   const i=+b.dataset.index
   select(i)
  }
  close()
 }
 el.onkeydown=e=>{
  e.stopPropagation()
  if(e.key==='Escape'){e.preventDefault();close();return}
  if(['ArrowDown','ArrowUp','ArrowLeft','ArrowRight'].includes(e.key)){
   const choices=[...el.querySelectorAll('[data-index]:not(:disabled)')]
   const step=e.key==='ArrowUp'||e.key==='ArrowDown'?getComputedStyle(el.querySelector('.pickOptions')).gridTemplateColumns.split(' ').length:1
   const next=choices.indexOf(document.activeElement)+(['ArrowDown','ArrowRight'].includes(e.key)?step:-step)
   e.preventDefault();choices[(next+choices.length)%choices.length]?.focus()
  }
  if(e.key==='Tab'){
   const buttons=[...el.querySelectorAll('button:not(:disabled)')]
   const next=buttons.indexOf(document.activeElement)+(e.shiftKey?-1:1)
   e.preventDefault();buttons[(next+buttons.length)%buttons.length].focus()
  }
 }
 document.body.appendChild(el)
 const current=el.querySelector('[aria-pressed=true]')||el.querySelector('button')
 current.focus({preventScroll:true})
 current.scrollIntoView({block:'nearest'})
}
function config(ready){act(ready?{type:'ready'}:{type:'config',ready:false})}
function pager(page,total,remote=false){
 if(total<2)return ''
 const action=d=>remote?'act({type:&quot;page&quot;,delta:'+d+'})':'turnPage('+d+')'
 return '<button '+(!page?'disabled':'')+' onclick="'+action(-1)+'">上一页</button>　'+(page+1)+' / '+total+'　<button '+(page>=total-1?'disabled':'')+' onclick="'+action(1)+'">下一页</button>'
}
function playNext(s,remote){
 if(!s.solo||remote&&me!==0||!s.challenge&&s.winner===0&&s.stage===missions.length-1||s.challenge==='review'&&!(remote?s.reviewCount:reviewPool().length))return ''
 const action=remote?'act({type:&quot;continue&quot;})':'window.command(0,{type:&quot;continue&quot;})'
 return '<button class="primaryPlay" onclick="'+action+'">'+(s.challenge?(s.challenge==='endless'&&s.winner===0?'继续 · 第 '+(s.wave+1)+' 战':'再挑战一次'):s.winner===0?'下一关 · '+(s.stage+2):'重新挑战')+'</button> '
}
function summary(){
 const page=S.page||0
 const title=S.winner<0?'势均力敌':S.solo?(S.winner===0?'挑战成功！':'再试一次'):color[S.winner]+'方获胜！'
 const cards=S.p.slice(0,S.solo?1:2).map((p,i)=>{
  const wrong=p.wrong.slice().sort((a,b)=>Number(a.fixed)-Number(b.fixed)||b.misses-a.misses)
  const rows=wrong.slice(page*3,page*3+3).map(w=>'<div class="miss"><b>'+questionHTML(w.text,w.custom)+'　<span>答案 '+w.v+'</span></b><small>'+(w.fixed?'✓ 已改对':w.chosen==='跳过'?'未作答':'上次选了 '+w.chosen)+'　·　'+hintHTML(w.h,w.custom)+'</small></div>').join('')
  return '<article class="s'+i+'"><header>'+poseSprite(S.winner===i?'joy':'guard',p.pet*3+level(p))+'<div>'+color[i]+'方　答对 '+p.right+' / '+p.count+' 题<small>错题 '+wrong.length+' 道　已改对 '+wrong.filter(w=>w.fixed).length+' 道</small></div></header>'+(rows||'<h3>'+(wrong.length?'本页没有更多错题':p.count?'全对！':'本局未作答')+'</h3>')+'</article>'
 }).join('')
 return '<div class="recap"><h1>'+title+'　·　'+(rewardText(S)||'本局回顾')+'</h1><div>'+cards+'</div><footer>'+pager(page,pages())+playNext(S,false)+' <button onclick="home()">返回大厅</button></footer></div>'
}
function backButton(){return '<button onclick="act({type:&quot;tv&quot;,key:&quot;home&quot;})">返回大厅</button>'}
function pairButton(open){
 return '<button class="pairAction" onclick="act({type:&quot;pair&quot;,show:'+open+'})">'+(open?'显示二维码':'进入游戏')+'</button>'
}
function pairScreen(){
 const cards=S.p.slice(0,S.solo?1:2).map((_,i)=>'<div class="s'+i+'"><strong>'+color[i]+'方 · '+(online[i]?'已连接':local[i]?'键盘':'等待扫码')+'</strong>'+qr(i)+'</div>').join('')
 return '<section class="pairScreen"><h2>扫码连接手柄</h2><p>'+(relay?'用手机扫描对应颜色的二维码，请勿分享二维码。':'手机与电脑或电视连同一个 Wi-Fi，扫描对应颜色的二维码。')+'</p><div>'+cards+'</div><footer class="dialogActions"><button class="primaryPlay" onclick="setPairing(false)">进入游戏</button><button onclick="setPairing(false);home()">返回大厅</button></footer></section>'
}
function setPairing(show){
 if(show){
  if($('roster'))closeRoster()
  if($('optionsPanel'))closeRules(false)
  if(library)closeLibrary()
 }
 S.pairing=show
 if(!show)S.manual=false
}
function pad(s){
 reconcilePet(s)
 if(!s||s.phase!=='lobby'||s.pairing||s.rev!==snap?.rev){lobbyDraft=null;$('choiceSheet')?.remove()}
 if(lobbyDraft&&(s.lobbyReceipt===lobbyDraft.receipt||Date.now()>lobbyDraft.until))lobbyDraft=null
 snap=s;if(s?.pairing&&editing)closeRules(false);if($('roster')&&(s?.phase!=='lobby'||s?.pairing))closeRoster();onBookState(s)
 if(editing&&(!s||s.phase!=='lobby'))closeRules(false)
 if(!s){$('partnerReveal')?.remove();app.classList.remove('padLobby');app.innerHTML='<h2>正在连接电脑或电视…</h2><p>'+(relay?'请检查网络，或重新扫描主屏上的二维码。':'请检查 Wi-Fi，或用另一部手柄显示二维码重新连接。')+'</p>';lastKey='';return}
 renderPad(lobbyView(s))
}
function renderPad(s){
 let p=pendingPet?{...s.p,pet:pendingPet.id,ready:false}:s.p,q=p.q,done=p.waiting,show=q&&q.v!==undefined,over=s.phase==='over',lobby=s.phase==='lobby'
 let key=[s.phase,s.pairing,s.cleared,s.reviewCount,s.rev,s.page,s.pages,JSON.stringify(s.rules),p.form,s.paused,s.msg,p.ready,p.g,p.bank,p.pet,p.style,q&&q.id,done,show,p.ult,p.hit,p.last&&p.last.first,level(p),s.solo,s.stage,s.challenge,s.reviewCount,s.sync,s.winner].join('/')
 revealPartner(s)
 if(lastKey!==key){
 lastKey=key
 let header='<div class="phead">'+sprite(p.pet,lobby?2:level(p))+'<div><b>'+color[me]+'方 · '+(lobby?'选择战宠':nameOf(p))+'</b><br><small>'+(lobby?'数学召唤师':mode(p))+'</small></div></div>'
 let html=''
 if(s.pairing){
 html='<section class="padNotice"><h2>大屏上已显示二维码</h2><p>请用另一部手机扫码，连上后点「进入游戏」。</p></section>'+pairButton(false)
 }else if(lobby){
 const course=me===0?courseButtons(p,s.solo):'<div class="readOnlyCourse">双方答同一道题<br>'+courseTitle(p)+'<small>年级和题目由蓝方选择</small></div>'
 header='<div class="padPet"><div><b>'+color[me]+'方战宠</b>'+languageMenu()+'<button onclick="openRoster()">图鉴'+(me?'':' · 存档')+' ›</button></div>'+petStrip(me,p.pet)+'</div>'
 html='<section class="courseSheet">'+course+'</section>'
 const modeText=s.solo?'单人训练 · '+missions[s.stage]:familyText(s.rules)
 if(me===0&&!p.ready){
  const btn=(name,val,on)=>'<button aria-pressed="'+on+'" onclick="lobbyChoice(&quot;mode&quot;,&quot;'+val+'&quot;)">'+(on?'✓ ':'')+name+'</button>'
  const modes=btn('双人对战','duo',!s.solo)+btn('单人训练','solo',s.solo)
  const opts=s.solo?journey(s,s.cleared,true):''
  html='<div class="tvpad"><div><b>电视遥控</b><button onclick="openLibrary()">查看题库</button><button onclick="openRules()">对局设置</button></div><div>'+modes+'</div>'+opts+'<small>'+(s.solo?'单人训练':familyText(s.rules))+'<br>'+rulesText(s.rules)+'</small></div>'+html
 }else html='<small>当前 · '+modeText+'</small>'+html
 html='<div class="lobbyScroll">'+header+html+'</div><div class="lobbyActions"><button class="go '+(p.ready?'cancelReady':'primaryPlay')+'" onclick="config('+!p.ready+')">'+(p.ready?'已准备 · 取消':'准备出战')+'</button>'+(!s.solo||me===0?pairButton(true):'')+'</div>'
 header=''
 }else if(over){
 html='<section class="padNotice"><h2>'+(s.winner<0?'平局':s.winner===me?'胜利！':'再接再厉')+'</h2>'+rewardText(s)+' 答对 '+p.right+' / '+p.count+' 题<p>在大屏上查看错题和答案</p>'+pager(s.page,s.pages,true)+'</section><div class="padActions">'+playNext(s,true)+'<button onclick="act({type:\'again\'})">返回大厅</button></div>'
 }else if(s.paused){
  html='<div class="pausePanel">'+header+'<h2>'+s.msg+'</h2><div class="padActions"><button class="primaryPlay" onclick="act({type:\'pause\',paused:false})">继续游戏</button>'+pairButton(true)+backButton()+'</div></div>'
  header=''
 }
 else if(s.phase==='count')html='<h2 id="sec"></h2>'
 else {
 header='';html=padKeys(s,p,q)
 }
 const scroll=app.querySelector('.lobbyScroll')?.scrollTop||0
 app.classList.toggle('padLobby',lobby&&!s.pairing)
 app.innerHTML=header+html
 if(scroll&&lobby&&!s.pairing)app.querySelector('.lobbyScroll').scrollTop=scroll
 }
 if($('sec'))$('sec').textContent=s.time<0?'准备 '+Math.ceil(-s.time/1000):timeout(s.time)
 if($('health'))$('health').textContent='♥ '+hp(p.hp)
 if($('charge'))$('charge').style.width=Math.min(100,(s.time-q.start)/q.t/10)+'%'
}
function submitAnswer(id,k){
 if(!snap||!snap.p.q||snap.p.q.id!==id)return
 Array.from(document.querySelectorAll('.answers button')).forEach(b=>b.disabled=true)
 act({type:'answer',id,k});tone(480)
}
function url(i){return relay?relay.link(i):'http://'+ips[ip]+':'+location.port+'/#'+seats[i]+'.'+i}
const qrCache=new Map()
function qr(i){
 if(relay&&!relay.ready())return '<small class="roomWait">正在连接房间…</small>'
 if(qrCache.has(url(i)))return qrCache.get(url(i))
 const code=qrcode(0,'M');code.addData(url(i));code.make()
 const html='<a href="'+url(i)+'" target="_blank" rel="noopener noreferrer">'+code.createSvgTag({cellSize:4,margin:14,scalable:true})+'</a>'
 qrCache.set(url(i),html);return html
}
let events=[{},{}],lastPhase='',questionKey=''
function cyclePet(side,step){
 const m={type:'cycle',step}
 if(phone){
  const available=galleryOwned()
  const index=available.indexOf(pendingPet?.id??snap.p.pet)
  showPhonePet(available[(index+step+available.length)%available.length])
 }
 else{
  command(side,m)
  if(local[side])S.p[side].ready=true
 }
}
function petStrip(side,id){
 const arrow=(step,label)=>'<button class="stepPet" id="step'+side+'_'+step+'" aria-label="'+color[side]+'方'+label+'战宠" onclick="cyclePet('+side+','+step+')"><svg viewBox="0 0 20 24" aria-hidden="true"><path d="'+(step===1?'M6 4l8 8-8 8':'M14 4l-8 8 8 8')+'"/></svg></button>'
 return '<div class="petStrip">'+arrow(-1,'上一个')+'<button class="chosenPet" aria-label="'+color[side]+'方切换战宠，当前'+beasts[id][2]+'" onclick="openRoster('+side+')">'+portrait(id,2)+'<span>'+beasts[id][2]+'<small>'+role[id]+'</small></span></button>'+arrow(1,'下一个')+'</div><div class="petTrait">'+(id===23?'每三连对雷击宠 4、城 0.65':id===29?'每答对四题雷击宠 4、城 0.75':traits[id])+'</div>'
}
function prize(n){
 const i=roster.find(j=>unlock[j]>n)??-1
 return i<0?'全部战宠已解锁':'第 '+unlock[i]+' 关通关奖励 · '+role[i]+' '+beasts[i][2]
}
function challengeBar(s,n,remote){
 const count=remote?s.reviewCount:reviewPool().length
 const all=n>=missions.length
 const buttons=Object.entries(challengeNames).map(([key,name])=>{
  const locked=key==='review'?!count:!all
  const action=remote?'lobbyChoice(&quot;challenge&quot;,&quot;'+key+'&quot;)':'chooseChallenge(&quot;'+key+'&quot;)'
  return '<button class="choice-'+key+'" aria-pressed="'+(s.challenge===key)+'" '+(locked?'disabled':'onclick="'+action+'"')+'>'+menuIcon(key)+'<span>'+name+'</span></button>'
 }).join('')
 const notes={daily:'每天一关，今天挑战第 '+(s.stage+1)+' 关',random:'开战时随机换一只战宠，结束后自动换回',endless:'第 '+(s.wave||1)+' 战 · 赢了继续，输了从头开始',review:'先练最近未订正的错题（最多 30 道），再练所选题库。练习不解锁新关卡。'}
 const hint=notes[s.challenge]||(all?(count?'选择挑战，或重练 '+count+' 道错题':'点上方图标选挑战，答错后可练习错题'):(count?'可重练 '+count+' 道错题':'答错后可练习错题')+' · 通关后解锁其余挑战')
 return '<div class="challengeBar">'+buttons+'</div><small class="challengeTip">'+hint+'</small>'
}
function journey(s,n,remote){
 const c=Math.floor(s.stage/10),last=Math.min(n,missions.length-1)
 const action=i=>remote?'lobbyChoice(&quot;stage&quot;,'+i+')':'selectStage('+i+')'

 const grid=Array.from({length:10},(_,k)=>{
  const i=c*10+k
  return '<button aria-pressed="'+(s.stage===i)+'" '+(i>last?'disabled':'onclick="'+action(i)+'"')+'>'+(i<n?'✓':k===9?'♛':'')+(i+1)+'</button>'
 }).join('')
 const chapter='<button class="chapterSelect" onclick="openChoice(&quot;stage&quot;)" aria-haspopup="dialog">第 '+(c+1)+' 章 · '+chapters[c]+' ▾</button>'
 return '<section class="journey">'+challengeBar(s,n,remote)+'<header>'+chapter+'<button onclick="'+action(last)+'">'+(s.challenge?'返回闯关':n===missions.length?'已全通关':n+'/'+missions.length+' 继续 ›')+'</button></header><div class="route">'+grid+'</div><strong>'+missions[s.stage]+'　'+soloMission(s).goal+'</strong>'+(!s.challenge&&n<missions.length?'<small>'+prize(n)+'</small>':'')+(!remote&&saveFailed?'<small>进度未保存，请备份</small>':'')+'</section>'
}
// Only the gallery conceals artwork. Opponents and the battle HUD stay readable.
const goldLock='<svg class="petLock" viewBox="0 0 40 44" aria-hidden="true"><path d="M10 21v-7a10 10 0 1 1 20 0v7" fill="none" stroke="#422a28" stroke-width="9"/><path d="M10 21v-7a10 10 0 1 1 20 0v7" fill="none" stroke="#ffdf83" stroke-width="5"/><path d="M3 20L20 15L37 20V33L20 42L3 33Z" fill="#db7721" stroke="#45211b" stroke-width="2"/><path d="M5 21L20 17L35 21V30L20 38L5 30Z" fill="#ffca44"/><path d="M5 21L20 17L35 21L20 24Z" fill="#fff3ad"/><path d="M20 22a4 4 0 0 1 2 7l1 5h-6l1-5a4 4 0 0 1 2-7" fill="#512812"/></svg>'
function galleryArt(id,k,owned){
 const locked=!owned.includes(id)
 return '<span'+(locked?' class="sealed"':'')+'>'+portrait(id,k)+(locked?goldLock:'')+'</span>'
}
let shownReward=-1
function revealPartner(s){
 const id=s?.reward
 if(!s||s.phase!=='over'||s.pairing){$('partnerReveal')?.remove();return}
 if(!s.solo||s.winner!==0||!(id>=3)||shownReward===id||phone&&me!==0)return
 shownReward=id
 const el=document.createElement('div')
 el.id='partnerReveal'
 el.setAttribute('role','dialog')
 el.setAttribute('aria-label','获得新伙伴 '+beasts[id][2])
 const j=id*3+2
 const art=phone?portrait(id,2):recruitSprite(j,'joy','')
 const ratio=phone?4/3:frameOf(j,'joy')[2]/frameOf(j,'joy')[3]
 el.innerHTML='<div class="gift"><div class="giftTitle">获得新伙伴</div><div class="giftArt"><div class="giftSun"></div><div class="giftPet" style="--w:'+Math.min(19,12.4*ratio)+'em">'+art+'</div>'+goldLock+'<i>✦</i><i>✦</i><i>✦</i><i>✦</i></div><div class="giftName"><b>'+beasts[id][2]+'</b><small>'+role[id]+'　·　已加入战宠图鉴</small></div><button>太好啦！</button></div>'
 el.querySelector('button').onclick=()=>el.remove()
 document.body.appendChild(el)
 setTimeout(()=>el.remove(),4100)
}
function rewardText(s){
 if(s.challenge)return challengeNames[s.challenge]+(s.challenge==='endless'?' · 第 '+s.wave+' 战':'')
 return s.reward>=3?'解锁 '+role[s.reward]+' · '+beasts[s.reward][2]:s.solo&&s.winner===0&&s.stage===missions.length-1?'全部通关！':''
}
function lobbyCard(p,i){
 let cpu=i&&S.solo
 if(cpu){
  const m=mission(S.stage),j=m.pet
  return '<div class="seat s1 rival">'+sprite(j,2)+'<div><strong>'+(m.boss?'首领':'对手')+' · '+beasts[j][2]+'</strong><p>'+role[j]+'<br>'+traits[j]+'</p></div></div>'
 }
 const status=p.ready?'已准备 ✓':online[i]?'手机已连接':'扫码加入'
 const control=online[i]?'<small>'+(p.ready?'等待对方准备':'请在手机上准备')+'</small>':'<button onclick="useKey('+i+')">'+(local[i]?'取消键盘':'键盘加入')+'</button>'
 return '<div class="seat s'+i+'">'+qr(i)+'<div><strong>'+color[i]+'方　'+status+'</strong>'+petStrip(i,p.pet)+'<div class="line">'+control+'<button onclick="openRoster('+i+')">换战宠</button></div></div></div>'
}
function useKey(i){local[i]=!local[i];S.p[i].ready=local[i]}
function home(){if($('roster')){closeRoster();return}if(library){closeLibrary();return}reset(true);local=[false,false];lastKey='';events=[{},{}]}
function modePicker(a,b){

 function option(text,on,action,locked=false){
  return '<button aria-pressed="'+on+'" '+(locked?'disabled':'onclick="'+action+'"')+'>'+(on?'✓ ':'')+text+'</button>'
 }
 const players=option('双人对战',!S.solo,'if(S.solo)solo()')+option('单人训练',S.solo,'if(!S.solo)solo()')
 const field=(key,label)=>'<button class="courseChoice" id="'+key+'" aria-label="'+pickerTitles[key]+'" aria-haspopup="dialog" onclick="openChoice(&quot;'+key+'&quot;)">'+label+' ▾</button>'
 const course='<div class="course">'+field('g',grades[a.g])+field('style',difficulty[a.style])+'</div>'+field('bank',bankNames(a.g)[a.bank])

 const sub=S.solo?'<small>'+(online[0]?'在手机上点「准备出战」':'扫码准备，或按 1 开战')+'</small>':'<button class="parentLink" onclick="openRules()">'+familyText(S.rules)+' ▾</button>'
 return '<div class="mid picker"><div class="choices">'+players+'</div>'+course+sub+'<div class="wifi">'+(relay?(relay.ready()?'在线房间 · 扫码连接手柄':'手柄连接中 · 可用键盘'):'同一 Wi-Fi 扫码 <button onclick="switchIp()">'+ips[ip]+(ips.length>1?' ⇄':'')+'</button>')+'</div></div>'
}
function solo(){S.challenge=null;S.solo=!S.solo;if(S.solo)selectStage(frontier());S.p[0].ready=false;local[0]=false;S.p[1].ready=S.solo;local[1]=false}
function switchIp(){ip=(ip+1)%ips.length;lastKey=''}
function scene(){
 return '<div class="land"></div><div class="fort" id="castle0"></div><div class="fort right" id="castle1"></div><canvas id="field" width="1600" height="600"></canvas>'+S.p.map((p,i)=>'<div class="army s'+i+'"><div id="mob'+i+'" class="mob"></div></div>').join('')+'<div id="movie"></div><div id="top"></div><div id="center"></div><div id="dock"></div><div id="fx"></div><div id="modal"></div>'
}
function header(p,i){
 return '<div class="hud s'+i+'"><div class="avatar">'+sprite(p.pet,level(p))+'</div><div class="meter"><i></i><b></b></div><small></small></div>'
}
// Reuse the portrait and health bar while answering or charging.
function drawHeader(a,b,lobby){
 const top=$('top')
 const key=lobby?'lobby':[a.pet,level(a),b.pet,level(b)].join(',')
 if(key!==top.dataset.lineup){
  top.dataset.lineup=key
  top.innerHTML=lobby?lobbyBrand():header(a,0)+'<div id="timer"></div>'+header(b,1)
 }
 if(lobby)return
 S.p.forEach((p,i)=>{
  const hud=top.children[i*2],meter=hud.children[1],info=hud.lastElementChild
  const health=tr(hp(p.hp)+' / '+castleMax()+(p.feather||p.barrier?'  盾 '+roundNum(p.feather+p.barrier):''))
  const status=tr((p.form<0?'神秘蛋':nameOf(p))+'　'+(multiplier(i)<1?S.rules.rate+'% · ':'')+statusLine(p,i))
  if(meter.dataset.hp!==String(p.hp)){
   meter.dataset.hp=p.hp
   meter.firstElementChild.style.width=p.hp/castleMax()*100+'%'
  }
  if(meter.lastElementChild.textContent!==health)meter.lastElementChild.textContent=health
  if(info.textContent!==status)info.textContent=status
 })
}
function drawMob(playerData,i,lobby){
 let p=lobby&&i&&S.solo?{pet:mission(S.stage).pet}:playerData
 let box=$('mob'+i)
 if(!lobby){if(box.dataset.pet){box.style.display='none';box.innerHTML='';delete box.dataset.pet}return}
 box.style.display=''
 if(+box.dataset.pet!==p.pet){
  box.dataset.pet=p.pet
  box.className='mob level2'+(p.pet>=3?' newArt':'')+(airborne(p.pet)?' air':'')
  box.innerHTML=sprite(p.pet,2,'hero')+sprite(p.pet,0,'cub')+sprite(p.pet,0,'cub second')
 }
}
function egg(i){
 return '<div class="egg"><img src="'+petEgg(S.p[i].pet,i).src+'"><i></i></div>'
}
function cinema(f){
 let root=$('movie')
 if(!f){if(!root.dataset.film)return;root.innerHTML='';root.removeAttribute('data-film');root.className='';return}
 if(root.dataset.film==f.id)return
 root.dataset.film=f.id
 root.className=f.ult?'ultimate':''
 root.innerHTML=f.forms.map((n,i)=>{
  if(n<0)return ''
  let p=S.p[i],j=p.pet*3+n,dir=i?'flip':''
  if(f.ult){
   return '<div class="cut s'+i+' kind'+p.pet+'"><div class="streak"></div><div class="cutArt '+dir+'">'+poseSprite('attack',j)+'</div><div class="ultname"><small>'+nameOf(p)+'  /  必杀技</small><br>'+powers[p.pet][2]+'</div></div>'
  }
  let team=Array.from({length:n},(_,k)=>'<div class="escort e'+k+'">'+sprite(p.pet,0)+'</div>').join('')
  return '<div class="star s'+i+'"><h2>'+color[i]+'方 · '+['破壳啦！','伙伴集结','终极觉醒！'][n]+'</h2><div class="burst"><div class="rays"></div><div class="before">'+(n===0?egg(i):sprite(p.pet,n-1))+'</div><div class="shell"></div><div class="shards">'+Array.from({length:tvLite?0:14},(_,j)=>'<i style="transform:rotate('+j*26+'deg)"></i>').join('')+'</div><div class="after">'+poseSprite('joy',j)+'</div>'+team+'</div><h1>'+beasts[p.pet][n]+'</h1><b>'+(tutorial()?'再接再厉':n===2?'两只随从 · 自动出击':n===1?'第一只随从加入战斗':'自动出击 · 答对强化攻击')+'</b></div>'
 }).join('')
 tone(f.ult?130:350);setTimeout(()=>tone(f.ult?240:560),270);setTimeout(()=>tone(f.ult?510:930),640)
}
function poseSprite(file,j){return recruitSprite(j,file,'')}
function press(i,k){
 if(S.p[i].q)answer(i,S.p[i].q.id,k)
}
function board(p,i,common){
 const q=p.q,show=p.waiting&&(!S.sync||S.p[1-i].waiting)
 const label=q.retry?'错题重做':common?'同步抢答':S.solo?'单人训练':color[i]+'方'
 const size=q.text.includes('□')&&tr(q.text).length<=11?'fill':tr(q.text).length>17?'long':tr(q.text).length>(common||S.solo?10:8)?'medium':''
 const choices=q.choices.map((v,k)=>{
  const state=show&&q.v===v?'good':show&&!common&&p.last&&p.last.k===k&&!p.last.ok?'bad':''
  return '<button class="key'+k+' '+state+(String(v).length>6?' digits':'')+'" '+(!local[i]||p.waiting?'disabled':'')+' onclick="press('+i+','+k+')"><span>'+abc[k]+'</span>'+v+(local[i]?'<small>'+keys[i][k]+'</small>':'')+'</button>'
 }).join('')
 return '<div class="board s'+i+' '+(common?'both':'')+'"><div class="formula '+size+'"><small>'+label+'</small><b>'+questionHTML(q.text,q.custom)+'</b><em id="qtime'+i+'"></em></div><div class="options">'+choices+'</div></div>'
}
function answerStatus(){
 const rows=S.p.slice(0,S.solo?1:2).map((p,i)=>{
  const text=!p.waiting?'答题中':S.sync&&!S.p[1-i].waiting?'已提交':p.last?.ok?'答对了':p.last?.k===-1?'已跳过':'答错了'
  return '<div class="s'+i+'"><b>'+color[i]+'方</b><strong>'+text+'</strong></div>'
 }).join('')
 const a=S.p[0]
 return '<aside class="answerStatus">'+rows+(S.solo?'<div class="soloScore">本局答对<strong>'+a.right+' 题</strong></div>':'')+'</aside>'
}
function boards(){
 const [a,b]=S.p
 if(!a.q||S.phase!=='play')return ''
 const common=S.sync&&!local.some(Boolean)
 const controls=[['暂停','S.manual=true','M7 5v14M17 5v14'],['扫码','setPairing(true)','M3 3h6v6H3zM15 3h6v6h-6zM3 15h6v6H3zM15 15h1v1h-1zM21 15v6h-6'],['大厅','home()','M3 11l9-8 9 8v10h-6v-7H9v7H3z']]
 const btn='<nav class="matchTools">'+controls.map(([name,fn,path])=>'<button onclick="'+fn+'"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+path+'"/></svg>'+name+'</button>').join('')+'</nav>'
 if(common||S.solo)return answerStatus()+board(a,0,common)+btn
 return board(a,0,false)+btn+board(b,1,false)
}
function rulesText(r){
 return (r.castle?'城堡 '+r.castle+' 点　':'')+(r.seconds?'每题 '+r.seconds+' 秒':'每题不限时')+'　'+(r.round?'每局 '+r.round+' 秒':'每局不限时')
}
function openRules(){
 if($('optionsPanel')||$('choiceSheet'))return
 const state=phone?snap:S,r=state.rules
 if(phone)editing=true
 else S.panel=true
 const el=document.createElement('div');el.id='optionsPanel'
 const fields={
  qs:['每题限时','到时自动跳过。不限时也能手动跳过。',times,r.seconds,n=>n?n+' 秒':'不限时'],
  rs:['每局限时','时间到时城堡血量高的一方获胜，血量相同则平局。教学关需在限时内答对 3 题。',rounds,r.round,n=>n?n+' 秒':'不限时'],
  castleHP:['城堡血量','双方血量相同。按关卡时通常为 48 点，每章第 6 关以 32 点开局。',castleOptions,r.castle||0,n=>n?n+' 点':'按关卡'],
  parent:['亲子模式','让分的一方答对时少得能量。',[0,1,2],r.parent,n=>['关闭','蓝方让分','橙方让分'][n]],
  rate:['答对能量','只对让分的一方生效，另一方保持 100%。',rates,r.rate,n=>n+'%']
 }
 const toggles=[['indicator','显示每题剩余秒数'],['retry','答错的题稍后再练'],['music','背景音乐'],['sound','战斗音效']]
 const ids=state.solo?['qs','rs','castleHP']:Object.keys(fields)
 const row=id=>{
  const [title,,,value,format]=fields[id]
  return '<button class="ruleField" aria-haspopup="dialog" id="'+id+'" value="'+value+'"><span>'+title+'</span><b>'+format(value)+'</b></button>'
 }
 el.innerHTML='<section class="prefs" role="dialog" aria-modal="true" aria-labelledby="rulesTitle"><header><h2 id="rulesTitle">对局设置</h2><button aria-label="关闭" onclick="closeRules(false)">×</button></header>'+
 '<div class="ruleScroll"><h3>时长与血量</h3>'+ids.slice(0,3).map(row).join('')+'<p id="help"></p>'+
 (state.solo?'':'<h3>亲子让分</h3>'+ids.slice(3).map(row).join(''))+
 '<h3>练习与音效</h3>'+toggles.map(([key,desc])=>'<label>'+desc+'<input type="checkbox" id="'+key+'" '+(r[key]?'checked':'')+'></label>').join('')+
 '</div><footer><button onclick="closeRules(false)">取消</button><button onclick="closeRules(true)">保存设置</button></footer></section>'
 document.body.appendChild(el)
 function explain(){
  const q=+$('qs').value,round=+$('rs').value,life=+$('castleHP').value
  $('indicator').disabled=!q
  if(!q)$('indicator').checked=false
  $('help').textContent=(life?'双方各 '+life+' 点血量。':'默认 48 点，单人每章第 6 关初始 32 点。')+(round?'限时 '+round+' 秒。':'每局不限时。')
 }
 for(const id of ids){
  const b=$(id),[title,hint,values,,format]=fields[id]
  b.onclick=()=>{
   const options=values.map((n,i)=>{
    const note=id==='castleHP'?({24:'快速',48:'标准',96:'持久',144:'超长'}[n]||''):''
    return '<button data-index="'+i+'" data-value="'+n+'" aria-pressed="'+(+b.value===n)+'"><span>'+format(n)+(note?'<small>'+note+'</small>':'')+'</span></button>'
   }).join('')
   showPicker(id,title,hint,options,b,i=>{
    b.value=values[i];b.querySelector('b').textContent=format(values[i])
    if(id==='qs'&&values[i])$('indicator').checked=true
    explain()
   })
  }
 }
 el.addEventListener('keydown',e=>{
  e.stopPropagation()
  if(e.key==='Escape'){e.preventDefault();closeRules(false);return}
  if(!['Tab','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key))return
  const nodes=[...el.querySelectorAll('button:not(:disabled),input:not(:disabled)')]
  const delta=e.shiftKey||e.key==='ArrowUp'||e.key==='ArrowLeft'?-1:1
  e.preventDefault();nodes[(nodes.indexOf(document.activeElement)+delta+nodes.length)%nodes.length].focus()
 })
 el.onclick=e=>{if(e.target===el)closeRules(false)}
 explain();$('qs').focus({preventScroll:true})
}
let editing=false
function closeRules(save){
 if(!$('optionsPanel'))return
 if(save){
  let rules={castle:+$('castleHP').value,rate:$('rate')?+$('rate').value:(phone?snap:S).rules.rate,parent:$('parent')?+$('parent').value:(phone?snap:S).rules.parent,seconds:+$('qs').value,round:+$('rs').value,indicator:$('indicator').checked,sound:$('sound').checked,music:$('music').checked,retry:$('retry').checked}
  if(phone)act({type:'rules',rules});else saveRules(rules)
 }
 $('choiceSheet')?.remove();$('optionsPanel').remove();editing=false;S.panel=false;lastKey=''
}
function padKeys(s,p,q){
 let lock=p.waiting
 let note=p.waiting?(!p.last?'已提交 · 等待对方':p.last.ok?'答对啦！':'下一题加油'):q.retry?'错题重做':'看大屏答题'
 return '<div class="blind"><div class="padinfo">'+color[me]+'方　'+note+'</div><div class="answers">'+[0,1,2,3].map(k=>'<button class="key'+k+'" '+(lock?'disabled':'')+' onclick="remote('+k+','+q.id+')">'+abc[k]+'<small>'+['左上','右上','左下','右下'][k]+'</small></button>').join('')+'</div><div class="controls"><button onclick="act({type:\'pause\',paused:true})">暂停</button>'+pairButton(true)+'<button '+(lock?'disabled':'')+' onclick="submitAnswer('+q.id+',-1)">跳过</button></div></div>'
}
function remote(k,id){
 submitAnswer(id,k)
 if(navigator.vibrate)navigator.vibrate(22)
}
function statusLine(p,i){
 if(p.pending)return '⚡ 自动释放大招'
 if(S.sync&&p.waiting&&!S.p[1-i].waiting)return '已提交 · 等待对方'
 if(p.waiting&&p.last&&(!S.sync||S.p.every(m=>m.waiting)))return p.last.ok?(p.last.first?'抢答 +0.4！':'答对啦！'):'正确答案 '+p.q.v
 if(!alive(p))return p.sleep?'复活中':'答对孵化'
 if(tutorial())return '破壳训练'
 return (p.tide?'潮汐减怒':p.reserve>=1?'蓄怒 +'+Math.floor(p.reserve):p.skill>=.01?'强化攻击':'自动出击')+'　'+(p.rage>=100?'⚡ 自动释放':'自动大招 '+Math.floor(p.rage)+'%')
}
function updateInfo(){
 let r=S.rules
 S.p.forEach((p,i)=>{
  let el=$('qtime'+i)
  if(el){const txt=r.seconds&&r.indicator&&(!p.waiting||S.sync&&!S.p[1-i].waiting)?Math.max(0,Math.ceil(r.seconds-(S.time-p.q.start)/1000))+tr(' 秒'):'';if(el.textContent!==txt)el.textContent=txt}
 })
}
function lobbyBrand(){
 return '<button class="tag guideLink" onclick="openRoster()">战宠图鉴 · 存档</button>'+languageMenu()+(language==='en'?'<div class="enTitle">Math Summoner</div>':'<img class="summonMark" src="summoner.png" alt="数学召唤师">')+
 '<nav class="lobbyTools"><button class="tag" onclick="openLibrary()"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6Q8 3 2 4V19Q8 18 12 21Q16 18 22 19V4Q16 3 12 6V21" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>口算题库</button><button class="tag" onclick="openRules()"><span aria-hidden="true">⚙</span>对局设置</button></nav>'
}
function draw(){
 if(!ips.length)return
 app.classList.toggle('playing',S.phase==='play')
 app.classList.toggle('single',S.solo||S.sync&&!local.some(Boolean))
 let a=S.p[0],b=S.p[1],lobby=S.phase==='lobby'
 if(!$('top')){app.innerHTML=scene();initPaint()}
 app.classList.toggle('campaign',lobby&&S.solo)
 app.classList.toggle('ended',S.phase==='over')
 if(lobby&&lastPhase!=='lobby')for(let i=0;i<2;i++){$('castle'+i).style.opacity=0;$('castle'+i).dataset.stage='';$('castle'+i).classList.remove('collapse')}
 if(S.phase!==lastPhase||S.pairing)revealPartner(S)
 lastPhase=S.phase
 $('field').style.display=lobby?'none':'block'
 if(lobby){
 const chosen=S.p.map(p=>p.pet).join(',')
 if(chosen!==savedPets){savedPets=chosen;try{localStorage.setItem('summonerPets',chosen)}catch{}}
 if(S.solo)b.ready=true
 if(activeSheets){activeSheets='';art={};canopy=null}
 for(let i=0;i<2;i++)if(online[i]&&local[i]){local[i]=false;S.p[i].ready=false}
 if(!S.panel&&!$('choiceSheet')&&!S.pairing&&a.ready&&b.ready&&S.p.every((p,i)=>online[i]||local[i]||i&&S.solo))begin()
 }
 lobby=S.phase==='lobby'
 if(!lobby&&activeSheets!==a.pet+','+b.pet)prepareSheets()
 let key=[S.phase,S.pairing,cleared,reviewPool().length,catalogRev,S.page,JSON.stringify(S.rules),S.solo,S.stage,S.challenge,S.paused,S.msg,...online,...local,...S.p.map(p=>[p.form,p.rage,p.feather,p.barrier,p.reserve,p.tide,p.pending,p.skill,p.sleep,p.advance,p.g,p.pet,p.ready,p.bank,p.style,p.hit,p.waiting,p.q&&p.q.id,p.ult,p.hp])].join('/')
 if(key!==lastKey){
 lastKey=key
 drawHeader(a,b,lobby)
 $('modal').innerHTML=''
 $('center').innerHTML=''
 if(lobby){
 $('center').innerHTML='<div class="ruleLine">'+familyText(S.rules)+'　·　'+rulesText(S.rules)+'</div>'
 if(S.solo)$('center').innerHTML=journey(S,cleared,false)
 questionKey=''
 $('dock').innerHTML=lobbyCard(a,0)+modePicker(a,b)+lobbyCard(b,1)
 }else{
 const nextQuestionKey=[S.phase,...local,...S.p.map(p=>[p.q?.id,p.waiting])].join('/')
 if(nextQuestionKey!==questionKey){
  questionKey=nextQuestionKey
  $('dock').innerHTML=boards()
 }
 if(S.solo&&S.phase==='play')$('center').innerHTML='<div class="ruleLine">'+missions[S.stage]+' · '+S.opponent.goal+'</div>'
 if(S.solo&&S.phase==='play'&&S.opponent.race)$('center').innerHTML='<div class="shared">抢先答对 '+S.opponent.race+' 题　'+a.right+' ∶ '+b.right+'</div>'
 if(S.solo&&S.stage===0&&S.phase==='play')$('center').innerHTML='<div class="shared">答对 3 题　'+a.right+' / 3</div>'

 if(S.phase==='over'){
 endStamp=performance.now()
 $('modal').innerHTML=summary()
 }else if(S.paused)$('modal').innerHTML='<div class="result"><h1>'+S.msg+'</h1><div class="dialogActions"><button class="primaryPlay" onclick="S.manual=false">继续游戏</button><button onclick="home()">返回大厅</button></div></div>'
 else if(S.phase==='count')$('modal').innerHTML='<div id="count"></div>'
 }
 if(S.pairing)$('modal').innerHTML=pairScreen()
 }
 if(S.phase==='play'&&local[0]&&!S.paused&&document.activeElement===document.body){let first=document.querySelector('.board.s0 button:not([disabled])');if(first)first.focus()}
 cinema(S.film);updateInfo()
 if($('timer')&&$('timer').textContent!==timeout(Math.max(0,S.time)))$('timer').textContent=timeout(Math.max(0,S.time))
 if($('count'))$('count').textContent=Math.ceil(-S.time/1000)
 S.p.forEach((p,i)=>{drawMob(p,i,lobby);if($('grow'+i)&&p.q)$('grow'+i).style.width=(p.waiting?0:Math.min(100,(S.time-p.q.start)/p.q.t/10))+'%'})
}
function receiveCommands(queue){
  for(let [i,m] of queue){
   if(!m||typeof m!=='object')continue
   if(m.type==='pair'&&typeof m.show==='boolean'&&(!S.solo||i===0)){setPairing(m.show);continue}
   if(S.pairing)continue
   if(m.type==='tv'&&m.key==='home'&&S.paused&&(!S.solo||i===0)){home();continue}
   if(i===0&&S.phase==='lobby'&&typeof m.lobbyReceipt==='string'&&/^[a-f0-9]{24}$/.test(m.lobbyReceipt))S.lobbyReceipt=m.lobbyReceipt
   if(i===0&&m.type==='book'){bookCommand(m);continue}
   if(i===0&&m.type==='tv'){
    if(S.phase==='lobby'&&!S.panel&&!S.p[0].ready){
     const k=m.key
     if((k==='duo'&&S.solo)||(k==='solo'&&!S.solo))solo()
     if(S.solo&&typeof k==='string'&&/^\d{1,3}$/.test(k))selectStage(Number(k))
    }
    continue
   }
   if(m.type==='solo'&&i===0&&S.phase==='lobby'&&(!online[1]||S.solo))solo()
   if(!S.solo||i===0)command(i,m)
  }
}
async function loop(){
 let start=Date.now(),hostChanged=false
 try{
 let c=window.AbortController?new AbortController():{abort(){}},tm=setTimeout(()=>c.abort(),2800)
 let res=await fetch('/'+token,{method:'POST',headers:{'X-Game':'1','Content-Type':'application/json'},body:JSON.stringify(phone?(outbox[0]||{}):[view(0),view(1)]),signal:c.signal})
 clearTimeout(tm)
 if(!res.ok)throw Error('offline')
 let data=await res.json()
 if(phone){if(data&&sent&&outbox[0]===sent)outbox.shift();pad(data)}
 else{
  if(!seats.length){ips=data.ips;seats=data.seats}
  online=data.online
  hostChanged=data.queue.length>0
  receiveCommands(data.queue)
 }
 dead=false
 }catch(e){dead=true;if(phone){lastKey='';app.innerHTML='<h2>正在重新连接…</h2><p>可用另一部手机点「显示二维码」重新扫码。</p>'}}
 const interval=dead?900:hostChanged||outbox.length?20:phone?(pendingPet||lobbyDraft?55:180):110
 pollTimer=setTimeout(poll,Math.max(20,interval-(Date.now()-start)))
}
let sent,savedPets
function poll(){pollTimer=null;sent=outbox[0];loop()}
if(!window.fetch||!window.Promise)app.textContent='请更新 Android System WebView'
else if(!relay&&!token){app.textContent='请用手机扫描电脑或电视上的二维码，或使用启动游戏.cmd 打开主屏。'}
else if(phone){document.body.className='phone s'+me;app.innerHTML='<h2>正在连接游戏…</h2>';if(relay)relay.start();else poll()}
else{
 try{
  const stored=localStorage.getItem('summonerPets')
  if(stored&&/^\d{1,2},\d{1,2}$/.test(stored))S.p.forEach((p,i)=>{const v=Number(stored.split(',')[i]);if(unlock[v]<=cleared)p.pet=v})
 }catch{}
 try{own=JSON.parse(localStorage.getItem('summonerLibrary')||'[]');catalogRev=own.length?Date.now():0}catch{}
 try{saveRules(JSON.parse(localStorage.getItem('summonerRules3'))||defaults)}catch{}
 app.innerHTML='<h2>正在打开双城战场…</h2>';if(relay)relay.start();else poll()
 let last=performance.now()
 setInterval(()=>{
 let now=performance.now(),dt=Math.min(now-last,250);last=now
 if(S.phase==='play'||S.phase==='count'){
 let lost=S.p.findIndex((p,i)=>!local[i]&&!online[i]&&!(i&&S.solo))
 if(lost>=0&&!S.pairing&&!S.wasLost)S.pairing=true
 S.wasLost=lost>=0
 S.paused=!!(S.pairing||S.manual||lost>=0||dead)
 S.msg=lost>=0?'等待'+color[lost]+'方重连':dead?'网络连接中':'已暂停'
 }
 tick(dt);draw();musicTick()
 },50)
 document.addEventListener('keydown',e=>{
 if(e.repeat||$('choiceSheet')||$('gamePrompt'))return
 if($('partnerReveal')){if(['Enter','Escape',' '].includes(e.key))$('partnerReveal').remove();e.preventDefault();return}
 if(S.pairing){if(e.key==='Escape')setPairing(false);return}
 if(library){if(e.key==='Escape')leaveBooks();return}
 if($('roster')){if(e.key==='Escape')closeRoster();return}
 if(S.panel){if(e.key==='Escape')closeRules(false);return}
 let k=e.key.toUpperCase()
 if(k==='ESCAPE')home()
 if(S.phase==='lobby'&&!S.pairing&&document.activeElement.tagName!=='SELECT'&&!e.altKey&&!e.ctrlKey&&!e.metaKey){
  const side=['J','L'].includes(k)?1:0
  if(['A','D','J','L'].includes(k)&&(!S.solo||!side)){
   cyclePet(side,['A','J'].includes(k)?-1:1);e.preventDefault();return
  }
 }
 if(k==='O'&&S.phase==='lobby')openRules()
 if(S.phase==='play'){
  for(let i=0;i<2;i++)if(local[i]){

   if(k==='QT'[i]&&S.p[i].q)answer(i,S.p[i].q.id,-1)
  }
 }
 if(k===' '&&S.phase==='play'){S.manual=!S.manual;e.preventDefault()}
 if(S.phase==='over'&&['ARROWLEFT','ARROWRIGHT'].includes(k)){turnPage(k==='ARROWLEFT'?-1:1);e.preventDefault()}
 if(k==='ENTER'&&S.phase==='over'&&document.activeElement.tagName!=='BUTTON'){e.preventDefault();home()}
 if(k==='ENTER'&&S.phase==='lobby'&&document.activeElement===document.body){e.preventDefault();document.querySelector('.seat .chosenPet')?.focus()}
 if(k==='ENTER'&&S.phase==='play'&&local[0]&&!S.paused&&document.activeElement===document.body){e.preventDefault();let b=document.querySelector('.board button:not([disabled])');if(b)b.focus()}
 if(k==='3'&&S.phase==='lobby'){if(!S.solo)solo();else selectStage((S.stage+1)%(frontier()+1))}
 if(k==='1'&&S.phase==='lobby'&&!online[0]){if(!S.solo)solo();local[0]=true;S.p[0].ready=true}
 if(k==='2'&&S.phase==='lobby'){S.solo=false;local=[true,true];S.p.forEach(p=>p.ready=true)}
 keys.forEach((set,i)=>{if(local[i]&&S.phase==='play'&&set.includes(k))press(i,set.indexOf(k))})
 })
}


let trackName='',trackNode,tracks={}
function musicTick(){
 const name=!S.rules.music||S.paused||S.phase==='over'?'':S.phase==='lobby'?'lobby':'battle'
 if(trackName===name)return
 trackName=name
 if(window.Soundtrack){window.Soundtrack.select(name);return}
 if(trackNode){trackNode.stop();trackNode=null}
 if(!name||!window.AudioContext)return
 if(!audio)audio=new AudioContext({latencyHint:'playback'})
 if(!tracks[name])tracks[name]=fetch(name+'.wav').then(r=>r.arrayBuffer()).then(b=>audio.decodeAudioData(b))
 tracks[name].then(buffer=>{
  if(name!==trackName||trackNode)return
  const gain=audio.createGain();gain.gain.value=.52;gain.connect(audio.destination)
  trackNode=audio.createBufferSource();trackNode.buffer=buffer;trackNode.loop=true
  trackNode.connect(gain);trackNode.start()
 }).catch(()=>{delete tracks[name]})
}
document.addEventListener('visibilitychange',()=>{if(!phone&&audio){if(document.hidden)audio.suspend();else audio.resume()}})
document.addEventListener('keydown',()=>{if(audio&&audio.state==='suspended')audio.resume()})
let gallerySide=0,previewPet=0,ownedOnly=false
function closeRoster(){
 $('roster')?.remove()
 if(!phone)S.panel=false
}
function openRoster(side){
 const s=phone?snap:S
 if(!s||s.phase!=='lobby'||library||editing||S.panel||$('roster'))return
 ownedOnly=side!==undefined
 gallerySide=phone?me:(side??0)
 previewPet=phone?(pendingPet?.id??s.p.pet):s.p[gallerySide].pet
 if(!phone)S.panel=true
 else if(s.p.ready)config(false)
 const el=document.createElement('div')
 el.id='roster'
 el.setAttribute('role','dialog')
 el.setAttribute('aria-label','战宠图鉴')
 document.body.appendChild(el)
 showRecruit(previewPet)
}
function galleryOwned(){return petIds(phone?snap.cleared:cleared)}
function toggleOwned(){
 ownedOnly=!ownedOnly
 const s=phone?snap:S
 const current=phone?(pendingPet?.id??s.p.pet):s.p[gallerySide].pet
 showRecruit(ownedOnly&&!galleryOwned().includes(previewPet)?current:previewPet)
}
function showRecruit(id,card){
 previewPet=id
 const owned=galleryOwned()
 const list=ownedOnly?owned:roster
 const page=Math.floor(list.indexOf(id)/15),pages=Math.ceil(list.length/15)
 const turn=(d,caption)=>'<button '+(page+d<0||page+d>=pages?'disabled':'onclick="showRecruit('+list[(page+d)*15]+')"')+'>'+caption+'</button>'
 const tabs='<div class="shelves"><button onclick="toggleOwned()">'+(ownedOnly?'查看图鉴':'只看已解锁')+'</button>'+turn(-1,'‹ 上页')+'<span>'+(page+1)+' / '+pages+'</span>'+turn(1,'下页 ›')+'</div>'
 const deck=list.slice(page*15,page*15+15).map(i=>'<button aria-pressed="'+(id===i)+'" class="'+(!owned.includes(i)?'lockedCard':'')+'" onclick="showRecruit('+i+',this)">'+galleryArt(i,2,owned)+beasts[i][2]+'<small>'+(i===(phone?(pendingPet?.id??snap.p.pet):S.p[gallerySide].pet)?'出战中':owned.includes(i)?'已解锁':'第 '+unlock[i]+' 关')+'</small></button>').join('')
 const steps=beasts[id].map((name,k)=>'<div>'+galleryArt(id,k,owned)+name+'<small>'+powers[id][k]+'</small></div>').join('')
 const canUse=owned.includes(id)
 const save=gallerySide?'':'<button onclick="openBackup()">存档与恢复</button>'
 const detail='<h2>'+beasts[id][2]+'</h2><strong>'+role[id]+(rangedPets.has(id)?' · 对宠射程 +'+projectileReach[id]+'%':'')+' · '+traits[id]+'</strong><div class="evolution">'+steps+'</div><button '+(canUse?'onclick="equipRecruit()"':'disabled')+'>'+(canUse?'为'+color[gallerySide]+'方出战':'通过第 '+unlock[id]+' 关解锁')+'</button>'
 if(card){
  const grid=card.parentElement
  for(const button of grid.children)button.setAttribute('aria-pressed',button===card)
  $('roster').querySelector('.inspect').innerHTML=detail
  return
 }
 if(phone)$('roster').scrollTop=0
 $('roster').innerHTML='<section class="collection"><header><b>'+color[gallerySide]+(ownedOnly?'方选宠　':'方图鉴　')+owned.length+' / '+beasts.length+'</b>'+tabs+save+'<button onclick="closeRoster()">返回</button></header><div class="album"><div class="cards">'+deck+'</div><div class="inspect">'+detail+'</div></div></section>'
}
function equipRecruit(){
 if(!galleryOwned().includes(previewPet))return
 const m={type:'config',pet:previewPet}
 if(phone)showPhonePet(previewPet)
 else{command(gallerySide,m);if(local[gallerySide])S.p[gallerySide].ready=true}
 closeRoster()
}
function openBackup(){
 const n=phone?snap.cleared:cleared
 $('roster').innerHTML='<section class="collection backup"><header><b>存档与恢复</b><button onclick="showRecruit(previewPet)">返回图鉴</button><button onclick="closeRoster()">关闭</button></header><p>已通过 '+n+' 关　·　已解锁 '+unlock.filter(x=>x<=n).length+' 只战宠</p><strong>'+progressCode(n)+'</strong><p>'+((phone?snap.saveFailed:saveFailed)?'本机无法保存，请立即拍照。':'家庭进度保存在这台电脑或电视上。')+'换设备前，请拍下上面的家庭进度码。</p><p>恢复关卡与战宠，不含题库、错题和对局设置。仅保留更高进度。</p><input id="progressInput" maxlength="12" placeholder="输入家庭进度码" aria-label="进度码"><button onclick="restoreJourney()">恢复进度</button><p id="backupNote"></p></section>'
}
function restoreJourney(){
 const code=$('progressInput').value,n=readProgress(code)
 if(n===null||n<=(phone?snap.cleared:cleared)){
  $('backupNote').textContent=n===null?'进度码有误，请核对。':'当前进度已相同或更高。'
  return
 }
 const m={type:'restore',code}
 if(phone)act(m)
 else{
  S.p[0].ready=false
  command(0,m)
  if(local[0])S.p[0].ready=true
 }
 $('backupNote').textContent='正在恢复…'
 let attempts=0
 const timer=setInterval(()=>{
  if(!$('backupNote')||++attempts>25||(phone?snap?.cleared:cleared)>=n){
   clearInterval(timer)
   if(!$('backupNote'))return
   if(attempts>25){$('backupNote').textContent='未恢复，请取消准备后重试。';return}
   openBackup()
   $('backupNote').textContent='已恢复到第 '+n+' 关'
  }
 },200)
}
