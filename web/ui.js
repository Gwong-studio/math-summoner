'use strict'
const app=document.getElementById('app'),$=s=>document.getElementById(s)
const [token,side]=location.hash.slice(1).split('.'),phone=side!==undefined,me=+side||0
const color=['蓝','橙'],abc='ABCD',keys=['ASDF','JKL;']
const crop=[[32,175,245,190],[334,95,362,270],[725,0,529,368],[17,543,263,187],[302,441,392,295],[694,368,560,374],[8,943,242,212],[287,852,378,320],[665,744,589,438]]
function portrait(id,n){
 const index=roster.indexOf(id),j=(index%15)*3+n
 return '<span class="sprite portrait" style="--pad:75%;aspect-ratio:4/3;background-image:url(guide'+Math.floor(index/15)+'.png);background-size:500% 900%;background-position:'+j%5*25+'% '+Math.floor(j/5)*12.5+'%"></span>'
}
function sprite(p,l,cls=''){
 if(phone)return portrait(p,l)
 if(p>=3||S.phase!=='lobby')return recruitSprite(p*3+l,'beasts',cls)
 const [x,y,w,h]=crop[p*3+l]
 return '<span class="sprite '+cls+'" style="aspect-ratio:'+w+'/'+h+';--pad:'+100*h/w+'%;background-size:'+1254/w*100+'% '+1254/h*100+'%;background-position:'+x/(1254-w)*100+'% '+y/(1254-h)*100+'%"></span>'
}
const opt=(list,sel)=>list.map((s,i)=>'<option value="'+i+'" '+(i===sel?'selected':'')+'>'+s+'</option>').join('')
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
function act(m){outbox.push({id:Math.random().toString(36).slice(2),m})}
function config(ready,key){
 if(ready){act({type:'ready'});return}
 const message={type:'config',ready:false}
 if(key)message[key]=+$(key).value
 if(key==='g')message.bank=0
 act(message)
}
function pager(page,total,remote=false){
 if(total<2)return ''
 const action=d=>remote?'act({type:&quot;page&quot;,delta:'+d+'})':'turnPage('+d+')'
 return '<button '+(!page?'disabled':'')+' onclick="'+action(-1)+'">上一页</button>　'+(page+1)+' / '+total+'　<button '+(page>=total-1?'disabled':'')+' onclick="'+action(1)+'">下一页</button>'
}
function playNext(s,remote){
 if(!s.solo||remote&&me!==0||s.winner===0&&s.stage===missions.length-1)return ''
 const action=remote?'act({type:&quot;continue&quot;})':'window.command(0,{type:&quot;continue&quot;})'
 return '<button onclick="'+action+'">'+(s.winner===0?'下一关 · '+(s.stage+2):'重新挑战')+'</button> '
}
function summary(){
 const page=S.page||0
 const title=S.winner<0?'势均力敌':S.solo?(S.winner===0?'挑战成功！':'再试一次'):color[S.winner]+'方获胜！'
 const cards=S.p.slice(0,S.solo?1:2).map((p,i)=>{
  const wrong=p.wrong.slice().sort((a,b)=>Number(a.fixed)-Number(b.fixed)||b.misses-a.misses)
  const rows=wrong.slice(page*3,page*3+3).map(w=>'<div class="miss"><b>'+questionHTML(w.text,p.bank>4)+'　<span>答案 '+w.v+'</span></b><small>'+(w.fixed?'✓ 已改对':w.chosen==='跳过'?'未作答':'上次选了 '+w.chosen)+'　·　'+hintHTML(w.h,p.bank>4)+'</small></div>').join('')
  return '<article class="s'+i+'"><header>'+poseSprite(S.winner===i?'joy':'guard',p.pet*3+level(p))+'<div>'+color[i]+'方　答对 '+p.right+' / '+p.count+' 题<small>错题 '+wrong.length+' 道　已改对 '+wrong.filter(w=>w.fixed).length+' 道</small></div></header>'+(rows||'<h3>'+(wrong.length?'本页没有更多错题':p.count?'全对！':'本局未作答')+'</h3>')+'</article>'
 }).join('')
 return '<div class="recap"><h1>'+title+'　·　'+(rewardText(S)||'本局回顾')+'</h1><div>'+cards+'</div><footer>'+pager(page,pages())+playNext(S,false)+' <button onclick="home()">返回大厅</button></footer></div>'
}
function backButton(){return '<p><button onclick="act({type:&quot;tv&quot;,key:&quot;home&quot;})">返回大厅</button></p>'}
function pairButton(open){
 return '<button class="pairAction" onclick="act({type:&quot;pair&quot;,show:'+open+'})">'+(open?'显示二维码':'进入游戏')+'</button>'
}
function pairScreen(){
 const cards=S.p.slice(0,S.solo?1:2).map((_,i)=>'<div class="s'+i+'"><strong>'+color[i]+'方 · '+(online[i]?'已连接':local[i]?'键盘':'等待扫码')+'</strong>'+qr(i)+'</div>').join('')
 return '<section class="pairScreen"><h2>扫码连接手柄</h2><p>手机和主屏连同一个 Wi-Fi，扫描对应颜色。对局进度已保留。</p><div>'+cards+'</div><button onclick="setPairing(false)">进入游戏</button> <button onclick="setPairing(false);home()">返回大厅</button></section>'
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
 snap=s;if(s?.pairing&&editing)closeRules(false);if($('roster')&&(s?.phase!=='lobby'||s?.pairing))closeRoster();onBookState(s)
 if(editing&&s&&s.phase!=='lobby')closeRules(false)
 if(!s){$('partnerReveal')?.remove();app.innerHTML='<h2>等待电视主屏…</h2><p>请检查 Wi-Fi，或用另一部手柄显示二维码重新连接。</p>';lastKey='';return}
 let p=s.p,q=p.q,done=p.waiting,show=q&&q.v!==undefined,over=s.phase==='over',lobby=s.phase==='lobby'
 let key=[s.phase,s.pairing,s.cleared,s.rev,s.page,s.pages,JSON.stringify(s.rules),p.form,s.paused,s.msg,p.ready,p.g,p.bank,p.pet,p.style,q&&q.id,done,show,p.ult,p.hit,p.last&&p.last.first,level(p),s.solo,s.stage,s.sync,s.winner].join('/')
 revealPartner(s)
 if(lastKey!==key){
 lastKey=key
 let header='<div class="phead">'+sprite(p.pet,lobby?2:level(p))+'<div><b>'+color[me]+'方 · '+(lobby?'选择召唤兽':nameOf(p))+'</b><br><small>'+(lobby?'数学召唤师':mode(p))+'</small></div></div>'
 let html=''
 if(s.pairing){
 html='<section><h2>主屏正在显示二维码</h2><p>请用另一部手机扫描主屏上的对应颜色。连接后点下方按钮返回。</p></section>'+pairButton(false)
 }else if(lobby){
 const course=me===0?'<label>共同年级</label><select id="g" onchange="document.getElementById(&quot;bank&quot;).value=0;config(false,this.id)">'+opt(grades,p.g)+'</select><label>口算题库</label><select id="bank" onchange="config(false,this.id)">'+opt(bankNames(p.g),p.bank)+'</select><label>难度</label><select id="style" onchange="config(false,this.id)">'+opt(['混合训练','基础练习','进阶练习'],p.style)+'</select>':'<div class="readOnlyCourse">双方同步抢答<br>'+courseTitle(p)+'<small>由蓝方选择题库</small></div>'
 header='<div class="padPet"><div><b>'+color[me]+'方战宠</b>'+languageMenu()+'<button onclick="openRoster()">图鉴'+(me?'':' · 存档')+' ›</button></div>'+petStrip(me,p.pet)+'</div>'
 html='<section>'+course+'</section><button class="go" onclick="config('+!p.ready+')">'+(p.ready?'已准备 · 取消':'准备出战')+'</button>'
 const modeText=s.solo?'单人训练 · '+missions[s.stage]:familyText(s.rules)
 if(me===0&&!p.ready){
  const btn=(name,val,on,disabled=false)=>'<button aria-pressed="'+on+'" '+(disabled?'disabled':'onclick="act({type:&quot;tv&quot;,key:&quot;'+val+'&quot;})"')+'>'+(on?'✓ ':'')+name+'</button>'
  const modes=btn('双人对战','duo',!s.solo)+btn('单人训练','solo',s.solo)
  const opts=s.solo?journey(s,s.cleared,true):''
  html='<div class="tvpad"><div><b>电视遥控</b><button onclick="openLibrary()">题库</button><button onclick="openRules()">⚙ 设置</button></div><div>'+modes+'</div>'+opts+'<small>'+(s.solo?'单人训练':familyText(s.rules))+'<br>'+rulesText(s.rules)+'</small></div>'+html
 }else html='<small>当前 · '+modeText+'</small>'+html
 if(!s.solo||me===0)html+=pairButton(true)
 }else if(over){
 html='<section><h2>'+(s.winner<0?'平局':s.winner===me?'胜利！':'再接再厉')+'</h2>'+rewardText(s)+' 答对 '+p.right+' / '+p.count+' 题'+'<p>请看电视上的错题回顾</p>'+pager(s.page,s.pages,true)+'</section>'+playNext(s,true)+'<button onclick="act({type:\'again\'})">回到大厅</button>'
 }else if(s.paused)html='<section><h2>'+s.msg+'</h2></section><button onclick="act({type:\'pause\'})">继续游戏</button>'+pairButton(true)+backButton()
 else if(s.phase==='count')html='<h2 id="sec"></h2>'
 else {
 header='';html=padKeys(s,p,q)
 }
 app.innerHTML=header+html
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
function url(i){return 'http://'+ips[ip]+':'+location.port+'/#'+seats[i]+'.'+i}
const qrCache=new Map()
function qr(i){
 if(qrCache.has(url(i)))return qrCache.get(url(i))
 const code=qrcode(0,'M');code.addData(url(i));code.make()
 const html='<a href="'+url(i)+'" target="_blank">'+code.createSvgTag({cellSize:4,margin:14,scalable:true})+'</a>'
 qrCache.set(url(i),html);return html
}
let events=[{},{}],lastPhase='',questionKey=''
function cyclePet(side,step){
 const m={type:'cycle',step}
 if(phone)act(m)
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
 return i<0?'全部兵种已解锁':'第 '+unlock[i]+' 关通关奖励 · '+role[i]+' '+beasts[i][2]
}
function journey(s,n,remote){
 const c=Math.floor(s.stage/10),last=Math.min(n,missions.length-1)
 const action=i=>remote?'act({type:&quot;tv&quot;,key:String('+i+')})':'selectStage('+i+')'
 const list=chapters.map((v,i)=>'<option value="'+Math.min(last,i*10+9)+'" '+(i===c?'selected ':'')+(i*10>last?'disabled':'')+'>第 '+(i+1)+' 章 · '+v+'</option>').join('')
 const grid=Array.from({length:10},(_,k)=>{
  const i=c*10+k
  return '<button aria-pressed="'+(s.stage===i)+'" '+(i>last?'disabled':'onclick="'+action(i)+'"')+'>'+(i<n?'✓ ':k===9?'♛ ':'')+(i+1)+'</button>'
 }).join('')
 return '<section class="journey"><header><select aria-label="选择章节" onchange="'+action('+this.value')+'">'+list+'</select><button onclick="'+action(last)+'">'+n+' / '+missions.length+'　继续 ›</button></header><div class="route">'+grid+'</div><strong>'+missions[s.stage]+'　'+mission(s.stage).goal+'</strong><small>'+prize(n)+(!remote&&saveFailed?' · 无法存档':'')+'</small></section>'
}
// Only the gallery conceals artwork. Opponents and the battle HUD stay readable.
const goldLock='<svg class="petLock" viewBox="0 0 40 44" aria-hidden="true"><path d="M10 21v-7a10 10 0 1 1 20 0v7" fill="none" stroke="#422a28" stroke-width="9"/><path d="M10 21v-7a10 10 0 1 1 20 0v7" fill="none" stroke="#ffdf83" stroke-width="5"/><path d="M3 20L20 15L37 20V33L20 42L3 33Z" fill="#db7721" stroke="#45211b" stroke-width="2"/><path d="M5 21L20 17L35 21V30L20 38L5 30Z" fill="#ffca44"/><path d="M5 21L20 17L35 21L20 24Z" fill="#fff3ad"/><path d="M20 22a4 4 0 0 1 2 7l1 5h-6l1-5a4 4 0 0 1 2-7" fill="#512812"/></svg>'
function galleryArt(id,k,n){
 const locked=unlock[id]>n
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
 el.className=s.rules.short?'quick':''
 el.setAttribute('role','dialog')
 el.setAttribute('aria-label','获得新伙伴 '+beasts[id][2])
 const j=id*3+2
 const art=phone?portrait(id,2):recruitSprite(j,'joy','')
 const ratio=phone?4/3:frameOf(j,'joy')[2]/frameOf(j,'joy')[3]
 el.innerHTML='<div class="gift"><div class="giftTitle">获得新伙伴</div><div class="giftArt"><div class="giftSun"></div><div class="giftPet" style="--w:'+Math.min(19,12.4*ratio)+'em">'+art+'</div>'+goldLock+'<i>✦</i><i>✦</i><i>✦</i><i>✦</i></div><div class="giftName"><b>'+beasts[id][2]+'</b><small>'+role[id]+'　·　已加入战宠图鉴</small></div><button>太好啦！</button></div>'
 el.querySelector('button').onclick=()=>el.remove()
 document.body.appendChild(el)
 setTimeout(()=>el.remove(),s.rules.short?2200:4100)
}
function rewardText(s){
 return s.reward>=3?'解锁 '+role[s.reward]+' · '+beasts[s.reward][2]:s.solo&&s.winner===0&&s.stage===missions.length-1?'全部通关！':''
}
function lobbyCard(p,i){
 let cpu=i&&S.solo
 if(cpu){
  const m=mission(S.stage),j=m.pet
  return '<div class="seat s1 rival">'+sprite(j,2)+'<div><strong>'+(m.boss?'首领':'对手')+' · '+beasts[j][2]+'</strong><p>'+role[j]+'<br>'+traits[j]+'</p></div></div>'
 }
 const status=p.ready?'已准备 ✓':online[i]?'手机已连接':'扫码加入'
 const control=online[i]?'<small>手机点准备</small>':'<button onclick="useKey('+i+')">'+(local[i]?'取消键盘':'键盘加入')+'</button>'
 return '<div class="seat s'+i+'">'+qr(i)+'<div><strong>'+color[i]+'方　'+status+'</strong>'+petStrip(i,p.pet)+'<div class="line">'+control+'<button onclick="openRoster('+i+')">换战宠</button></div></div></div>'
}
function useKey(i){local[i]=!local[i];S.p[i].ready=local[i]}
function home(){if($('roster')){closeRoster();return}if(library){closeLibrary();return}reset(true);local=[false,false];lastKey='';events=[{},{}]}
function modePicker(a,b){

 function option(text,on,action,locked=false){
  return '<button aria-pressed="'+on+'" '+(locked?'disabled':'onclick="'+action+'"')+'>'+(on?'✓ ':'')+text+'</button>'
 }
 const players=option('双人对战',!S.solo,'if(S.solo)solo()')+option('单人训练',S.solo,'if(!S.solo)solo()')
 const course='<div class="course"><select aria-label="共同年级" onchange="sharedCourse(+this.value,0,S.p[0].style)">'+opt(grades,a.g)+'</select><select aria-label="共同难度" onchange="sharedCourse(S.p[0].g,S.p[0].bank,+this.value)">'+opt(difficulty,a.style)+'</select></div><select aria-label="共同题库" class="topic" onchange="sharedCourse(S.p[0].g,+this.value,S.p[0].style)">'+opt(bankNames(a.g),a.bank)+'</select>'
 
 const sub=S.solo?'<small>蓝方扫码或键盘加入后开战</small>':'<button class="parentLink" onclick="openRules()">'+familyText(S.rules)+' ▾</button>'
 return '<div class="mid picker"><div class="choices">'+players+'</div>'+course+sub+'<div class="wifi">同一 Wi-Fi 扫码 <button onclick="switchIp()">'+ips[ip]+(ips.length>1?' ⇄':'')+'</button></div></div>'
}
function solo(){S.solo=!S.solo;if(S.solo)selectStage(frontier());S.p[0].ready=false;local[0]=false;S.p[1].ready=S.solo;local[1]=false}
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
  const health=tr(hp(p.hp)+' / 48'+(p.feather||p.barrier?'  盾 '+roundNum(p.feather+p.barrier):''))
  const status=tr((p.form<0?'神秘蛋':nameOf(p))+'　'+(multiplier(i)<1?S.rules.rate+'% · ':'')+statusLine(p,i))
  if(meter.dataset.hp!==String(p.hp)){
   meter.dataset.hp=p.hp
   meter.firstElementChild.style.width=p.hp/LIFE*100+'%'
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
 return '<div class="egg"><img src="'+eggs[i].src+'"><i></i></div>'
}
function cinema(f){
 let root=$('movie')
 if(!f){if(!root.dataset.film)return;root.innerHTML='';root.removeAttribute('data-film');root.className='';return}
 if(root.dataset.film==f.id)return
 root.dataset.film=f.id
 root.className=(f.ult?'ultimate ':'')+(S.rules.short?'brief':'')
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
 return '<div class="board s'+i+' '+(common?'both':'')+'"><div class="formula '+size+'"><small>'+label+'</small><b>'+questionHTML(q.text,p.bank>4)+'</b><em id="qtime'+i+'"></em></div><div class="options">'+choices+'</div></div>'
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
 return (r.seconds?'每题 '+r.seconds+' 秒':'每题不限时')+'　'+(r.round?'全局 '+r.round+' 秒':'破城结束')
}
function openRules(){
 let r=phone?snap.rules:S.rules
 if(phone)editing=true
 else S.panel=true
 let el=document.createElement('div');el.id='optionsPanel'
 el.innerHTML='<div class="prefs"><h2>对局设置</h2><p>蓝橙双方共用，开战前可调整</p>'+
 [['每道题','qs',times,r.seconds],['整场对战','rs',rounds,r.round]].map(([name,id,list,value])=>'<label>'+name+'<select id="'+id+'">'+list.map(x=>'<option value="'+x+'" '+(x===value?'selected':'')+'>'+(x?x+' 秒':id==='qs'?'不限时':'不限时 · 破城结束')+'</option>').join('')+'</select></label>').join('')+
 '<div id="help"></div>'+((phone?snap:S).solo?'':'<label>亲子模式<select id="parent">'+opt(['关闭 · 双方 100%','蓝方让分','橙方让分'],r.parent)+'</select></label><label>让分方能量<select id="rate">'+rates.map(v=>'<option value="'+v+'" '+(v===r.rate?'selected':'')+'>'+v+'%</option>').join('')+'</select></label><small>仅调整让分方的答题能量，另一方为 100%。</small>')+[['indicator','显示每题剩余秒数'],['short','精简动画与震动'],['retry','本局错题重做'],['music','背景音乐'],['sound','战斗音效']].map(([key,desc])=>'<label>'+desc+'<input type="checkbox" id="'+key+'" '+(r[key]?'checked':'')+'></label>').join('')+
 '<footer><button onclick="closeRules(false)">取消</button><button onclick="closeRules(true)">保存设置</button></footer></div>'
 document.body.appendChild(el)
 function explain(){
  let q=+$('qs').value,r=+$('rs').value
  $('indicator').disabled=!q
  if(!q)$('indicator').checked=false
  $('help').textContent=(q?'到时自动跳过本题。':'没有进度条，可主动跳过。')+(r?'到达全局时限按城堡血量决胜。':'双方停答后战宠会短暂待机。')
 }
 $('qs').onchange=()=>{if(!$('qs').selectedIndex)$('rs').value='0';else $('indicator').checked=true;explain()}
 $('rs').onchange=explain;explain();$('qs').focus()
}
let editing=false
function closeRules(save){
 if(!$('optionsPanel'))return
 if(save){
  let rules={rate:$('rate')?+$('rate').value:(phone?snap:S).rules.rate,parent:$('parent')?+$('parent').value:(phone?snap:S).rules.parent,seconds:+$('qs').value,round:+$('rs').value,indicator:$('indicator').checked,short:$('short').checked,sound:$('sound').checked,music:$('music').checked,retry:$('retry').checked}
  if(phone)act({type:'rules',rules});else saveRules(rules)
 }
 $('optionsPanel').remove();editing=false;S.panel=false;lastKey=''
}
function padKeys(s,p,q){
 let lock=p.waiting
 let note=p.waiting?(!p.last?'已提交 · 等待对方':p.last.ok?'答对啦！':'下一题加油'):q.retry?'错题重做':'看电视选答案'
 return '<div class="blind"><div class="padinfo">'+color[me]+'方　'+note+'</div><div class="answers">'+[0,1,2,3].map(k=>'<button class="key'+k+'" '+(lock?'disabled':'')+' onclick="remote('+k+','+q.id+')">'+abc[k]+'<small>'+['左上','右上','左下','右下'][k]+'</small></button>').join('')+'</div><div class="controls"><button onclick="act({type:\'pause\'})">暂停</button>'+pairButton(true)+'<button '+(lock?'disabled':'')+' onclick="submitAnswer('+q.id+',-1)">跳过</button></div></div>'
}
function remote(k,id){
 submitAnswer(id,k)
 if(navigator.vibrate&&!snap.rules.short)navigator.vibrate(22)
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
 if(!S.panel&&!S.pairing&&a.ready&&b.ready&&S.p.every((p,i)=>online[i]||local[i]||i&&S.solo))begin()
 }
 lobby=S.phase==='lobby'
 if(!lobby&&activeSheets!==a.pet+','+b.pet)prepareSheets()
 let key=[S.phase,S.pairing,cleared,catalogRev,S.page,JSON.stringify(S.rules),S.solo,S.stage,S.paused,S.msg,...online,...local,...S.p.map(p=>[p.form,p.rage,p.feather,p.barrier,p.reserve,p.tide,p.pending,p.skill,p.sleep,p.advance,p.g,p.pet,p.ready,p.bank,p.style,p.hit,p.waiting,p.q&&p.q.id,p.ult,p.hp])].join('/')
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
 }else if(S.paused)$('modal').innerHTML='<div class="result"><h1>'+S.msg+'</h1><button onclick="S.manual=false">继续</button> <button onclick="home()">返回大厅</button></div>'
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
async function loop(){
 let start=Date.now()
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
  for(let [i,m] of data.queue){
   if(!m||typeof m!=='object')continue
   if(m.type==='pair'&&typeof m.show==='boolean'&&(!S.solo||i===0)){setPairing(m.show);continue}
   if(S.pairing)continue
   if(m.type==='tv'&&m.key==='home'&&S.paused&&(!S.solo||i===0)){home();continue}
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
 dead=false
 }catch(e){dead=true;if(phone){lastKey='';app.innerHTML='<h2>正在重连战场…</h2><p>可用另一部手机点「显示二维码」重新扫码。</p>'}}
 setTimeout(poll,Math.max(20,(dead?900:phone?180:110)-(Date.now()-start)))
}
let sent,savedPets
function poll(){sent=outbox[0];loop()}
if(!window.fetch||!window.Promise)app.textContent='请更新 Android System WebView'
else if(!token){app.textContent='请用手机扫描电视上的二维码，或使用启动游戏.cmd 打开主屏。'}
else if(phone){document.body.className='phone s'+me;app.innerHTML='<h2>连接城堡…</h2>';poll()}
else{
 try{
  const stored=localStorage.getItem('summonerPets')
  if(stored&&/^\d{1,2},\d{1,2}$/.test(stored))S.p.forEach((p,i)=>{const v=Number(stored.split(',')[i]);if(unlock[v]<=cleared)p.pet=v})
 }catch{}
 try{own=JSON.parse(localStorage.getItem('summonerLibrary')||'[]');catalogRev=own.length?Date.now():0}catch{}
 try{saveRules(JSON.parse(localStorage.getItem('summonerRules3'))||defaults)}catch{}
 app.innerHTML='<h2>正在打开双城战场…</h2>';poll()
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
 if(e.repeat)return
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
 if(k==='1'&&S.phase==='lobby'){if(!S.solo)solo();local[0]=true;S.p[0].ready=true}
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
 previewPet=(phone?s.p:s.p[gallerySide]).pet
 if(!phone)S.panel=true
 else if(s.p.ready)config(false)
 const el=document.createElement('div')
 el.id='roster'
 el.setAttribute('role','dialog')
 el.setAttribute('aria-label','战宠图鉴')
 document.body.appendChild(el)
 showRecruit(previewPet)
}
function toggleOwned(){
 ownedOnly=!ownedOnly
 const s=phone?snap:S
 const current=phone?s.p.pet:s.p[gallerySide].pet
 showRecruit(ownedOnly&&unlock[previewPet]>(phone?s.cleared:cleared)?current:previewPet)
}
function showRecruit(id,card){
 previewPet=id
 const n=phone?snap.cleared:cleared
 const list=ownedOnly?roster.filter(i=>unlock[i]<=n):roster
 const page=Math.floor(list.indexOf(id)/15),pages=Math.ceil(list.length/15)
 const turn=(d,caption)=>'<button '+(page+d<0||page+d>=pages?'disabled':'onclick="showRecruit('+list[(page+d)*15]+')"')+'>'+caption+'</button>'
 const tabs='<div class="shelves"><button onclick="toggleOwned()">'+(ownedOnly?'查看图鉴':'只看已解锁')+'</button>'+turn(-1,'‹ 上页')+'<span>'+(page+1)+' / '+pages+'</span>'+turn(1,'下页 ›')+'</div>'
 const deck=list.slice(page*15,page*15+15).map(i=>'<button aria-pressed="'+(id===i)+'" class="'+(unlock[i]>n?'lockedCard':'')+'" onclick="showRecruit('+i+',this)">'+galleryArt(i,2,n)+beasts[i][2]+'<small>'+(i===(phone?snap.p.pet:S.p[gallerySide].pet)?'出战中':unlock[i]<=n?'已解锁':'第 '+unlock[i]+' 关')+'</small></button>').join('')
 const steps=beasts[id].map((name,k)=>'<div>'+galleryArt(id,k,n)+name+'<small>'+powers[id][k]+'</small></div>').join('')
 const canUse=unlock[id]<=n
 const save=gallerySide?'':'<button onclick="openBackup()">存档与恢复</button>'
 const detail='<h2>'+beasts[id][2]+'</h2><strong>'+role[id]+(rangedPets.has(id)?' · 对宠射程 +'+projectileReach[id]+'%':'')+' · '+traits[id]+'</strong><div class="evolution">'+steps+'</div><button '+(canUse?'onclick="equipRecruit()"':'disabled')+'>'+(canUse?'为'+color[gallerySide]+'方出战':'通过第 '+unlock[id]+' 关解锁')+'</button>'
 if(card){
  const grid=card.parentElement
  for(const button of grid.children)button.setAttribute('aria-pressed',button===card)
  $('roster').querySelector('.inspect').innerHTML=detail
  return
 }
 if(phone)$('roster').scrollTop=0
 $('roster').innerHTML='<section class="collection"><header><b>'+color[gallerySide]+(ownedOnly?'方选宠　':'方图鉴　')+unlock.filter(x=>x<=n).length+' / '+beasts.length+'</b>'+tabs+save+'<button onclick="closeRoster()">返回</button></header><div class="album"><div class="cards">'+deck+'</div><div class="inspect">'+detail+'</div></div></section>'
}
function equipRecruit(){
 if(unlock[previewPet]>(phone?snap.cleared:cleared))return
 const m={type:'config',pet:previewPet}
 if(phone)act(m)
 else{command(gallerySide,m);if(local[gallerySide])S.p[gallerySide].ready=true}
 closeRoster()
}
function openBackup(){
 const n=phone?snap.cleared:cleared
 $('roster').innerHTML='<section class="collection backup"><header><b>存档与恢复</b><button onclick="showRecruit(previewPet)">返回图鉴</button><button onclick="closeRoster()">关闭</button></header><p>已通过 '+n+' 关　·　已解锁 '+unlock.filter(x=>x<=n).length+' 只战宠</p><strong>'+progressCode(n)+'</strong><p>'+((phone?snap.saveFailed:saveFailed)?'本机无法保存，请立即拍照。':'进度自动保存在主屏。')+'更新或换设备前，请拍下最新进度码。</p><p>恢复关卡与战宠，不含题库和对局设置。仅保留更高进度。</p><input id="progressInput" maxlength="12" placeholder="输入进度码" aria-label="进度码"><button onclick="restoreJourney()">恢复进度</button><p id="backupNote"></p></section>'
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
