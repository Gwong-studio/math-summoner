'use strict'
const localeKey='summonerLanguage'
function preference(){
 try {return localStorage.getItem(localeKey)||'auto'}catch{return 'auto'}
}
function deviceLanguage(){
 return /^zh(?:[-_]|$)/i.test(navigator.language||'zh')?'zh':'en'
}
let choice=preference()
let language=choice==='auto'?deviceLanguage():choice
const han=/[一-鿿]/
const phrases=[
 [/第 (\d+) – (\d+) 关/g,'Stages $1–$2'],[/已通关 (\d+) \/ (\d+) 关/g,'Cleared $1 / $2'],
 [/点上方图标选挑战，答错后可练习错题/g,'Pick a challenge. Missed questions unlock Review.'],
 [/混合练习 4 个内置专题/g,'Mix all four topics'],[/先练最近未订正的错题（最多 30 道），再练所选题库。练习不解锁新关卡。/g,'Retry up to 30 mistakes, then practice your topic. No stage progress.'],
 [/双方城堡初始耐久为 (\d+)/g,'Both forts start at $1 HP'],
 [/蓝方选题/g,'Blue picks'],[/年级和题目由蓝方选择/g,'Blue picks the grade and topic'],
 [/^有(\d+(?:\.\d+)?)颗星，再得(\d+(?:\.\d+)?)颗，共几颗？$/,"$1 stars plus $2. Total?"],
 [/^车上(\d+(?:\.\d+)?)人，上车(\d+(?:\.\d+)?)人，现有几人？$/,"$1 riders, $2 board. Total?"],
 [/^有(\d+(?:\.\d+)?)个梨，吃掉(\d+(?:\.\d+)?)个，剩几个？$/,"$1 pears, eat $2. Left?"],
 [/^目标(\d+(?:\.\d+)?)分，已得(\d+(?:\.\d+)?)分，还差几分？$/,"Goal $1, score $2. Need?"],
 [/^(\d+(?:\.\d+)?)盘，每盘(\d+(?:\.\d+)?)个，共几个？$/,"$1 plates of $2. Total?"],
 [/^每袋(\d+(?:\.\d+)?)颗，□袋共(\d+(?:\.\d+)?)颗$/,"$1 per bag, □ bags = $2"],
 [/^(\d+(?:\.\d+)?)支笔均分给(\d+(?:\.\d+)?)人，每人几支？$/,"$1 pens for $2. Each?"],
 [/^(\d+(?:\.\d+)?)个球，每袋(\d+(?:\.\d+)?)个，装几袋？$/,"$1 balls, $2 per bag. Bags?"],
 [/^原有(\d+(?:\.\d+)?)元，用掉(\d+(?:\.\d+)?)元，剩几元？$/,"¥$1, spend ¥$2. Left?"],
 [/^每盒(\d+(?:\.\d+)?)支，(\d+(?:\.\d+)?)盒共几支？$/,"$1 per box, $2 boxes. Total?"],
 [/^除数(\d+(?:\.\d+)?)，商(\d+(?:\.\d+)?)，余 (\d+(?:\.\d+)?)，被除数？$/,"□ ÷ $1 = $2 R $3"],
 [/^(\d+(?:\.\d+)?) 分钟后再过(\d+(?:\.\d+)?)秒，共几秒？$/,"$1 min + $2 s = ? s"],
 [/^每分钟 (\d+(?:\.\d+)?) 秒$/,"$1 seconds per minute"],
 [/^(\d+(?:\.\d+)?) 秒是 (\d+(?:\.\d+)?) 分零几秒？$/,"$1 s = $2 min + ? s"],
 [/^三边为(\d+(?:\.\d+)?)、(\d+(?:\.\d+)?)、(\d+(?:\.\d+)?)，周长？$/,"Sides $1, $2, $3. Perimeter?"],
 [/^长(\d+(?:\.\d+)?)宽(\d+(?:\.\d+)?)，围两圈多长？$/,"$1 × $2: two laps?"],
 [/^先把首尾两项凑成 (\d+(?:\.\d+)?)$/,"Make $1 with the first and last terms"],
 [/^乘 (\d+(?:\.\d+)?) 后减去一份再加末项$/,"Multiply by $1, subtract one group, then add the last term"],
 [/^每行(\d+(?:\.\d+)?)格，(\d+(?:\.\d+)?)行共几格？$/,"$1 per row, $2 rows. Total?"],
 [/^(\d+(?:\.\d+)?) 的 (\d+(?:\.\d+)?) 倍是多少？$/,"$2 times $1 = ?"],
 [/^(\d+(?:\.\d+)?) 比 (\d+(?:\.\d+)?) 的 (\d+(?:\.\d+)?) 倍多几？$/,"$1 − ($2 × $3) = ?"],
 [/^(\d+(?:\.\d+)?) 元加 (\d+(?:\.\d+)?) 元共几元？$/,"¥$1 + ¥$2 = ¥?"],
 [/^每米(\d+(?:\.\d+)?)元，(\d+(?:\.\d+)?)米多少元？$/,"¥$1 per m. Cost for $2 m?"],
 [/^(\d+(?:\.\d+)?) 份取 (\d+(?:\.\d+)?) 份，分数的分子？$/,"$2 out of $1. Numerator?"],
 [/^(\d+(?:\.\d+)?) 个球的 (\d+(?:\.\d+)?)% 是几个？$/,"$2% of $1 balls?"],
 [/^(\d+(?:\.\d+)?) 增加 (\d+(?:\.\d+)?)% 后是多少？$/,"$1 increased by $2%?"],
 [/^(\d+(?:\.\d+)?) 元打 (\d+(?:\.\d+)?) 折，现价几元？$/,(_,price,rate)=>rate*10+"% of ¥"+price+"?"],
 [/^原价(\d+(?:\.\d+)?)元，现价(\d+(?:\.\d+)?)元，打几折？$/,"¥$1 to ¥$2. Pay ?/10"],
 [/^按 (\d+(?:\.\d+)?) ∶ (\d+(?:\.\d+)?) 分 (\d+(?:\.\d+)?)，第二份？$/,"Split $3 in $1:$2. Second?"],
 [/^(\d+(?:\.\d+)?) 的 (\d+(?:\.\d+)?)\/(\d+(?:\.\d+)?) 是多少？$/,"$2/$3 of $1?"],
 [/今天挑战第 (\d+) 关/g,"Today's stage $1"],[/第 (\d+) 战/g,'Round $1'],[/先答对 (\d+) 题或攻破城堡/g,'First to $1 or break fort'],
 [/单人每章第 6 关初始 32 点/g,'32 HP in stage 6 of each chapter'],[/每章第 6 关以 32 点开局/g,'32 HP in stage 6 of each chapter'],
 [/在手机上点「准备出战」/g,'Tap Ready on phone'],[/扫码准备，或按 1 开战/g,'Scan or press 1 to play'],
 [/每连对 3 题，敌方城堡减 3 点耐久/g,'Every 3 right: 3 fort damage'],
 [/手机与电脑或电视连同一个 Wi-Fi/g,'Use the same Wi-Fi on both devices'],
 [/每满 60 秒算 1 分钟/g,'60 seconds = 1 minute'],[/每分钟有 60 秒/g,'1 minute = 60 seconds'],
 [/两个数同时减去 (\d+)/g,'Subtract $1 from both'],
 [/每 (\d+) 击重拳追加 (\d+) 点/g,'Every $1 hits: +$2 damage'],
 [/强化命中灼城 ([\d.]+) 点/g,'Power hit: $1 fort damage'],
 [/复苏修城 ([\d.]+)，溢出转盾/g,'Revive: +$1 HP or shield'],
 [/出击前移 20%，首召 \+11 怒气/g,'Start 20% ahead, +11 rage'],
 [/(\d+) 元打 (\d+) 折付几元？/g,(_,p,d)=>d+'0% of ¥'+p+'?'],
 [/(\d+) 元打 (\d+) 折省几元？/g,(_,p,d)=>'¥'+p+', '+(100-d*10)+'% off. Save?'],
 [/(\d+) 折后 (\d+) 元，原价？/g,(_,d,p)=>d+'0% = ¥'+p+'. Full price?'],
 [/按 (\d+) ∶ (\d+) 分 (\d+)，第一份？/g,'Split $3 in $1:$2. First?'],
 [/(\d+) 是 (\d+) 的 □%/g,'$1 is □% of $2'],
 [/□ 的 (\d+)% 是 (\d+)/g,'$1% of □ = $2'],
 [/(\d+) 的 (\d+)%/g,'$2% of $1'],
 [/(\d+) ÷ (\d+) 的余数/g,'$1 ÷ $2: remainder?'],
 [/(\d+) ÷ (\d+) 的整数商/g,'$1 ÷ $2: whole quotient?'],
 [/(\d+) 秒有几整分？/g,'$1 s: full minutes?'],
 [/(\d+) 分 (\d+) 秒共几秒？/g,'$1 min $2 s = ? s'],
 [/(\d+) 时 (\d+) 分共几分？/g,'$1 h $2 min = ? min'],
 [/正方形边长 (\d+)，周长？/g,'Square side $1. Perimeter?'],
 [/正方形周长 (\d+)，边长？/g,'Square perimeter $1. Side?'],
 [/长 (\d+)，? 宽 (\d+)，周长？/g,'$1 × $2 rectangle: perimeter?'],
 [/长 (\d+)，? 宽 (\d+)，面积？/g,'$1 × $2 rectangle: area?'],
 [/周长 (\d+)，长 (\d+)，宽？/g,'Perimeter $1, length $2. Width?'],
 [/面积 (\d+)，宽 (\d+)，长？/g,'Area $1, width $2. Length?'],
 [/底面积 (\d+) 高 (\d+)，体积？/g,'Base area $1, height $2. Volume?'],
 [/长 (\d+) 宽 (\d+) 高 (\d+)，体积？/g,'$1 × $2 × $3 box: volume?'],
 [/体积 (\d+)，高 (\d+)，底面积？/g,'Volume $1, height $2. Base area?'],
 [/第\s*(\d+)\s*章/g,'Ch. $1'],[/通过第\s*(\d+)\s*关解锁/g,'Clear stage $1 to unlock'],
 [/第\s*(\d+)\s*关通关奖励/g,'Stage $1 reward'],[/第\s*(\d+)\s*关/g,'Stage $1'],
 [/已通过 (\d+) 关/g,'Cleared: $1'],[/已恢复到第 (\d+) 关/g,'Restored: $1'],
 [/率先答对 (\d+) 题或破城/g,'First to $1 or break fort'],[/答对 (\d+) 题/g,'Get $1 right'],
 [/20 内加法/g,'Add to 20'],[/20 内减法/g,'Subtract to 20'],
 [/(\d+) 秒/g,'$1 s'],[/同一 Wi-Fi 扫码/g,'Same Wi-Fi'],[/已解锁 (\d+) 只战宠/g,'Pets: $1'],
 [/一小时等于 60 分钟/g,'1 hour = 60 minutes'],[/想 (\d+) 乘几得 (\d+)/g,'$1 × ? = $2'],
 [/从 (\d+) 往后数 (\d+) 个数/g,'Start at $1 and count on $2'],
 [/折后/g,'sale price'],[/用蓝方手机新建/g,'Use Blue to create'],[/由蓝方选择题库/g,'Blue picks topic'],[/蓝方扫码或键盘加入后开战/g,'Join Blue to start'],[/蓝方/g,'Blue '],[/橙方/g,'Orange ']
]
const translations=new Map()
function tr(input){
 if(language!=='en'||typeof input!=='string'||!han.test(input))return input
 if(translations.has(input))return translations.get(input)
 let out=englishLabels[input]
 if(!out){
  out=input
  for(const [pattern,value] of phrases)out=out.replace(pattern,value)
  out=out.replace(/[一-鿿]+/g,k=>englishLabels[k]||k)
   .replace(/[，、]/g,', ').replace(/。/g,'. ').replace(/？/g,'?').replace(/！/g,'!').replace(/：/g,': ')
   .replace(/  +/g,' ')
 }
 if(translations.size>=1200)translations.clear()
 translations.set(input,out)
 return out
}
function translateNode(node){
 if(node.nodeType===3){
  const s=node.data
  if(!s.startsWith('★ ')&&han.test(s)&&!node.parentElement?.closest('[translate=no],textarea,script,style')) {
   const value=tr(s)
   if(value!==s)node.data=value
  }
 }else if(node.nodeType===1&&!node.matches('[translate=no],script,style,textarea')){
  for(const key of ['placeholder','aria-label','title','alt']){
   const s=node.getAttribute(key)
   if(s&&han.test(s))node.setAttribute(key,tr(s))
  }
  for(let child=node.firstChild;child;child=child.nextSibling)translateNode(child)
 }else if(node.nodeName==='TEXTAREA')node.placeholder=tr(node.placeholder)
}
const translator=new MutationObserver(records=>{
 for(const record of records)for(const node of record.addedNodes)if(node.isConnected)translateNode(node)
})
function applyLanguage(){
 document.documentElement.lang=language
 document.title=tr('数学召唤师')
 translator.disconnect()
 if(language==='en')translator.observe(document.body,{subtree:true,childList:true})
}
function languageMenu(){
 return '<select translate="no" class="locale" aria-label="Language / 语言" onchange="switchLanguage(this.value)">'+
 [['auto',language==='en'?'Auto · EN':'自动 · 中文'],['zh','中文'],['en','English']].map(([k,v])=>'<option value="'+k+'" '+(choice===k?'selected':'')+'>'+v+'</option>').join('')+'</select>'
}
function switchLanguage(value){
 choice=value
 try{localStorage.setItem(localeKey,value)}catch{}
 language=value==='auto'?deviceLanguage():value
 applyLanguage()
 lastKey=''
 if(!phone){$('top').dataset.lineup='';draw()}
 else if(snap)pad(snap)
}
applyLanguage()
