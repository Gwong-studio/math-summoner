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
