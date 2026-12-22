// Only the host owns the catalogue. A blue controller can request a snapshot while browsing.
let own=[],catalogRev=0,library=null,receipt=null,delivery=null,awaiting='',requested=false
const gradeBooks=g=>own.filter(b=>b.grade===g)
const bankNames=g=>['全部专题',...topics[g],...gradeBooks(g).map(b=>'★ '+safeText(b.name))]
function rowsFor(g,b){
 if(!b)return printedBooks[g].flat()
 return b<=4?printedBooks[g][b-1]:gradeBooks(g)[b-5].items
}
// Alternate topics without replacement. Keep a small rolling history across rounds.
const recentSolo=new Map()
function soloRow(p,d){
 const turn=d.fresh||0
 d.fresh=turn+1
 if(!d.topics?.length)d.topics=shuffled([0,1,2,3])
 const unlimited=S.opponent?.advanced!==undefined
 const pct=tutorial()?0:unlimited?S.opponent.advanced:10+Math.floor(S.stage/10)*4
 const offset=unlimited?50:0
 const tier=p.style||(Math.floor(((turn+1)*pct+offset)/100)>Math.floor((turn*pct+offset)/100)?2:1)
 // Give older unresolved mistakes a turn without overriding topic rotation or scheduled retries.
 const reinforce=unlimited&&S.rules.retry&&p===S.p[0]&&!tutorial()&&turn%6===2
 const mistakes=reinforce?new Map(reviewPool().map(q=>[q.text,q.v])):null
 const weak=row=>row[3]===tier&&mistakes.get(row[0])===row[1]
 if(mistakes?.size&&!p.bank){
  const i=d.topics.findIndex(t=>printedBooks[p.g][t].some(weak))
  if(i>=0)d.topics.push(...d.topics.splice(i,1))
 }
 const topic=p.bank?p.bank-1:d.topics.pop()
 const key=[p.g,topic,tier].join('/')
 const recent=recentSolo.get(key)||[]
 if(!d[key]?.length){
  const pool=shuffled(printedBooks[p.g][topic].filter(r=>r[3]===tier))
  d[key]=pool.filter(r=>recent.includes(r[0])).concat(pool.filter(r=>!recent.includes(r[0])))
 }
 const index=mistakes?.size?d[key].findIndex(r=>weak(r)&&!recent.includes(r[0])):-1
 const row=index<0?d[key].pop():d[key].splice(index,1)[0]
 if(p===S.p[0]){
  recent.push(row[0])
  if(recent.length>24)recent.shift()
  recentSolo.set(key,recent)
 }
 return row
}
function fromBook(p,d){
 if(S.solo&&p.bank<=4)d.rows=[soloRow(p,d)]
 if(!d.rows||!d.rows.length){
  let rows=rowsFor(p.g,p.bank),subset=rows.filter(r=>!p.style||r[3]===p.style)
  if(!subset.length)subset=rows
  d.rows=shuffled(subset)
  if(d.rows.length>1&&p.q&&d.rows[0][0]===p.q.text)d.rows.push(d.rows.shift())
 }
 const [text,v,h,difficulty,step,max,negative]=d.rows.shift()
 let q={custom:p.bank>4,text,v,h,step,max,negative,t:difficulty===2?(p.g<2?4:8):(p.g<2?3:5)}
 q.choices=options(q)
 return q
}
function hintHTML(text,custom){
 return custom?'<span translate="no">'+safeText(text)+'</span>':safeText(tr(text))
}
function questionHTML(t,custom=false){
 return hintHTML(t,custom).replaceAll('□','<span class="mathBlank" role="img" aria-label="填空">?</span>')
}
function safeText(t){return String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')}
function cleanBook(raw){
 const name=String(raw.name||'').trim(),grade=grades.indexOf(raw.grade)
 if(!name||name.length>16||grade<0)throw Error('请填写 1～16 字题库名和有效年级')
 if(!Array.isArray(raw.questions)||!raw.questions.length)throw Error('题库没有题目')
 const unique=new Set()
 const items=raw.questions.map((r,i)=>{
  let text=String(r.text||'').trim(),answer=String(r.answer??'').trim(),hint=String(r.hint||'').trim()
  let diff=['基础','进阶'].indexOf(r.difficulty||'基础')+1 || ['easy','hard'].indexOf(String(r.difficulty).toLowerCase())+1
  if(!text||text.length>26||hint.length>38||!diff||!/^[-+]?\d{1,5}(\.\d{1,2})?$/.test(answer))throw Error('第 '+(i+1)+' 题格式有误，请检查题目、答案、提示和难度')
  if(unique.has(text))throw Error('第 '+(i+1)+' 题与前面重复')
  unique.add(text)
  const v=Number(answer),step=Number(r.step)
  return [text,v,hint,diff,[.01,.1,1,10].includes(step)?step:1/10**((answer.split('.')[1]||'').length),Number.isInteger(r.max)&&r.max>=3&&r.max>=v?r.max:null,v<0||r.negative===true]
 })
 return {name,grade,items}
}
function toFile(name,g,rows){
 return {name,grade:grades[g],questions:rows.map(([text,answer,hint,d,step,max,negative])=>({text,answer,hint,difficulty:d===2?'进阶':'基础',step,max,negative}))}
}
function commitBooks(next){
 if(next.length>32||next.reduce((n,b)=>n+b.items.length,0)>400)throw Error('自建库最多 32 份，共 400 题')
 const data=JSON.stringify(next)
 if(new Blob([data]).size>125000)throw Error('题库文件太大，请缩短题目或提示')
 try{localStorage.setItem('summonerLibrary',data)}catch{throw Error('主屏存储空间不足')}
 own=next;catalogRev++
}
function bookCommand(m){
 if(S.phase!=='lobby'||S.panel&&!library)return
 if(m.op==='get'){delivery={id:m.id,list:own};setTimeout(()=>{if(delivery&&delivery.id===m.id)delivery=null},6500);return}
 if(m.op==='ack'){delivery=null;return}
 if(m.op==='close'){closeLibrary();return}
 if(m.op==='show'){
  const {g,b,page,style,term}=m
  if(!Number.isInteger(g)||!grades[g]||!Number.isInteger(b)||!bankNames(g)[b]||![0,1,2].includes(style))return
  library={g,b,page:Math.max(0,Math.min(100,page|0)),style,term:String(term||'').slice(0,26)}
  showLibrary()
  return
 }
 if(!library)return
 if(m.op==='use'){
  const {g,b,style}=library
  sharedCourse(g,b,style)
  local=[false,false]
  closeLibrary();return
 }
 if(!['remove','add'].includes(m.op))return
 try{
  if(m.rev!==catalogRev)throw Error('题库已更新，请重新打开')
  let message
  if(m.op==='add'){
   const books=m.books.map(cleanBook),next=own.slice(),added=[]
   for(const b of books){
    if(next.some(x=>x.name===b.name&&x.grade===b.grade))continue
    next.push(b);added.push(b)
   }
   if(!added.length)throw Error('已有同年级同名题库，请修改名称后再导入')
   commitBooks(next)
   const f=added[0]
   library={g:f.grade,b:5+gradeBooks(f.grade).indexOf(f),page:0,term:'',style:0}
   message='已导入 '+added.length+' 份，跳过同名 '+(books.length-added.length)+' 份'
  }else{
   const {g,b}=library,book=gradeBooks(g)[b-5]
   if(!book||book.name!==m.name||g!==m.g)throw Error('题库已变更')
   commitBooks(own.filter(x=>x!==book))
   for(const p of S.p)if(p.g===g&&p.bank>=b){p.bank=p.bank===b?0:p.bank-1;p.ready=false}
   library={g,b:0,page:0,term:'',style:0}
   message='已删除自建题库'
  }
  receipt={id:m.id,message};showLibrary();bookNote(message)
 }catch(e){receipt={id:m.id,message:e.message};bookNote(e.message)}
}
function closeLibrary(){
 if(document.querySelector('#choiceSheet .choicesFor-bookGrade,#choiceSheet .choicesFor-bookStyle,#choiceSheet .choicesFor-bookTopic'))$('choiceSheet').remove()
 mirrored=false;library=null;document.getElementById('library')?.remove()
 if(!phone){S.panel=false;delivery=null}
}
function bookSend(m){
 if(phone)act({...m,type:'book'})
 else bookCommand(m)
}
function bookNote(s){const node=document.getElementById('bookNote');if(node)node.textContent=s}
function openLibrary(){
 lastNote='';dismissed=-1
 const p=phone?snap.p:S.p[0]
 library={g:p.g,b:p.bank,page:0,style:p.style,term:''}
 if(phone&&catalogRev!==snap.rev){requestBooks();return}
 syncBook()
}
function requestBooks(){
 if(requested)return
 requested=true;bookSend({op:'get',id:Date.now()})
}
function syncBook(){
 showLibrary()
 if(phone)bookSend({op:'show',...library})
}
function onBookState(s){
 if(!s)return
 if(s.names&&s.rev!==catalogRev&&!requested&&!library)own=s.names
 if(s.phase!=='lobby'){requested=false;awaiting='';if(library)closeLibrary();return}
 if(s.delivery&&requested){
  own=s.delivery.list;catalogRev=s.rev;requested=false;bookSend({op:'ack'})
  if(library)syncBook()
 }
 if(awaiting&&s.receipt&&s.receipt.id===awaiting){
  awaiting='';const msg=s.receipt.message
  if(s.rev!==catalogRev){library=s.library;requestBooks()}
  bookNote(msg);lastNote=msg
 }
 if(library&&!requested&&s.rev!==catalogRev)requestBooks()
 if(library&&s.library){mirrored=true;dismissed=-1}
 if(library&&!s.library&&mirrored&&!requested&&!awaiting){closeLibrary();mirrored=false}
 if(!library&&s.library&&!awaiting&&!requested&&me===0&&s.openId!==dismissed){
  library=s.library
  if(catalogRev!==s.rev)requestBooks();else showLibrary()
 }
}
let mirrored=false
let lastNote='',dismissed=-1,openId=0
function leaveBooks(op='close'){
 if(phone)dismissed=snap.openId
 bookSend({op});closeLibrary()
}
function changeBook(fields){
 Object.assign(library,{page:0},fields);lastNote=''
 syncBook()
}
function saveFile(filename,data){
 const link=document.createElement('a')
 link.download=filename;link.href=URL.createObjectURL(new Blob([data],{type:'application/json'}))
 document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(link.href),5000)
}
function exportBooks(all){
 const {g,b,style}=library
 const list=all?own.map(t=>toFile(t.name,t.grade,t.items)):[toFile(b>4?gradeBooks(g)[b-5].name:bankNames(g)[b],g,rowsFor(g,b).filter(r=>!style||r[3]===style))]
 if(!list.length||!list[0].questions.length)return bookNote('没有可导出的题目')
 saveFile((all?'全部自建题库':grades[g]+'-'+list[0].name)+'.json',JSON.stringify({books:list},null,2))
 bookNote('已请求下载 '+list.length+' 份题库')
}
function submitBook(op,data){
 if(awaiting)return
 const m={op,id:String(Date.now()),rev:catalogRev,...data}
 if(phone)awaiting=m.id
 bookSend(m)
}
async function importBooks(file){
 if(!file)return
 try{
  if(file.size>240000)throw Error('文件过大，请控制在 240 KB 内')
  const json=JSON.parse((await file.text()).replace(/^\uFEFF/,''))
  const books=json.books||[json]
  if(!Array.isArray(books)||!books.length)throw Error('没有找到题库')
  const clean=books.map(cleanBook)
  if(clean.reduce((n,b)=>n+b.items.length,0)>400)throw Error('一次最多导入 400 题')
  submitBook('add',{books:clean.map(b=>toFile(b.name,b.grade,b.items))})
 }catch(e){bookNote(e instanceof SyntaxError?'请使用导出的 JSON 格式':e.message)}
}
function showLibrary(){
 const {g,b,style,term}=library
 if(!phone){if(!document.getElementById('library'))openId++;S.panel=true}
 let root=document.getElementById('library')
 if(!root){root=document.createElement('div');root.id='library';document.body.append(root)}
 const tv=!!window.Soundtrack,custom=b>4
 const names=bankNames(g),all=rowsFor(g,b)
 const filtered=all.filter(r=>(!style||r[3]===style)&&(r[0].includes(term)||tr(r[0]).toLowerCase().includes(term.toLowerCase())))
 const total=Math.max(1,Math.ceil(filtered.length/5)),page=library.page=Math.min(library.page,total-1)
 const list=filtered.slice(page*5,page*5+5).map((r,i)=>'<li><em>'+String(page*5+i+1).padStart(2,'0')+'</em><div><b>'+questionHTML(r[0],custom)+'</b><small>'+hintHTML(r[2]||'自主练习',custom)+'</small></div><strong>'+r[1]+'</strong></li>').join('')
 const ui=(id,text,off=false)=>'<button id="'+id+'" '+(off?'disabled':'')+'>'+text+'</button>'
 const controls=tv?'<small>用蓝方手机新建、导入或导出题库</small>':ui('createBook','新建')+ui('importBook','导入')+ui('exportBook','导出本库')+ui('backupBooks','导出全部自建',!own.length)+(custom?ui('removeBook','删除'):'')
 root.innerHTML='<section><header><h2>口算题库</h2><span>内置 28 份　自建 '+own.length+' 份</span>'+ui('exitBook','返回大厅')+'</header>'+
 '<div class="shelves"><aside><button id="bookGrade" aria-haspopup="dialog">'+grades[g]+' ▾</button>' + (phone?'<button id="bookTopic" aria-haspopup="dialog">'+names[b]+' ▾</button>':'<nav>'+names.map((n,i)=>'<button data-book="'+i+'" aria-pressed="'+(b===i)+'">'+n+'<small>'+rowsFor(g,i).length+'</small></button>').join('')+'</nav>')+'</aside>'+
 '<article><div class="filters"><button id="bookStyle" aria-haspopup="dialog">'+['全部难度','基础','进阶'][style]+' ▾</button><input id="bookQuery" placeholder="搜索题目" maxlength="26" value="'+safeText(term)+'">'+ui('findBook','搜索')+'</div>'+
 '<ul>'+ (list||'<li>没有符合条件的题目</li>')+'</ul><div class="paging">'+ui('bookPrev','上一页',!page)+'<span>'+filtered.length+' 题　'+(page+1)+' / '+total+'</span>'+ui('bookNext','下一页',page>=total-1)+'</div></article></div>'+
 '<div id="bookNote">'+safeText(lastNote||(!b?'全部专题包含本年级四个内置专题':'选用后按当前难度抽题，搜索只用于查看'))+'</div>'+
 '<footer><div>'+controls+'</div><div>'+ui('pairUse',(phone?snap:S).solo?'使用题库':'双方使用',!all.some(r=>!style||r[3]===style))+'</div></footer><input type="file" hidden id="bookFile" accept=".json,application/json"></section>'
 const click=(id,fn)=>{if($(id))$(id).onclick=fn}
 click('exitBook',()=>leaveBooks())
 const filter=(id,title,labels,index,apply)=>click(id,()=>{
  const options=labels.map((label,i)=>'<button data-index="'+i+'" aria-pressed="'+(i===index)+'">'+label+'</button>').join('')
  showPicker(id,title,'选择要预览的题目',options,$(id),apply)
 })
 if(phone)filter('bookTopic','练习内容',names.map((name,i)=>name+' · '+rowsFor(g,i).length+' 题'),b,i=>changeBook({b:i,term:'',style:0}))
 filter('bookGrade','练习年级',grades,g,i=>changeBook({g:i,b:0,term:''}))
 root.querySelectorAll('[data-book]').forEach(btn=>btn.onclick=()=>changeBook({b:+btn.dataset.book,term:'',style:0}))
 filter('bookStyle','题目难度',['全部难度','基础','进阶'],style,i=>changeBook({style:i}))
 click('findBook',()=>changeBook({term:$('bookQuery').value.trim()}))
 $('bookQuery').onkeydown=e=>{if(e.key==='Enter')$('findBook').click()}
 click('bookPrev',()=>changeBook({page:page-1}));click('bookNext',()=>changeBook({page:page+1}))
 click('pairUse',()=>leaveBooks('use'))
 click('importBook',()=>$('bookFile').click())
 $('bookFile').onchange=e=>{importBooks(e.target.files[0]);e.target.value=''}
 click('exportBook',()=>exportBooks(false));click('backupBooks',()=>exportBooks(true))
 click('removeBook',async()=>{
  const name=gradeBooks(g)[b-5].name
  if(await gamePrompt('删除自建题库','确定删除「'+name+'」？此操作无法撤销。','删除')&&library?.g===g&&library.b===b&&gradeBooks(g)[b-5]?.name===name)submitBook('remove',{name,g})
 })
 click('createBook',()=>{
  const form=document.createElement('div');form.className='builder'
  form.innerHTML='<h3>新建 · '+grades[g]+'</h3><input id="bookTitle" maxlength="16" placeholder="题库名称"><p>每行一道，用竖线分隔。题目最多 26 字，答案为数字，提示和难度可省略。</p><textarea id="bookLines" rows="6" placeholder="7 × 8 | 56 | 想乘法口诀 | 基础&#10;48 ÷ 6 | 8 | 用乘法验算 | 进阶"></textarea><p id="problem"></p>'+ui('abortBook','取消')+ui('storeBook','保存题库')
  root.querySelector('section').append(form)
  click('abortBook',()=>form.remove());click('storeBook',()=>{
   try{
    const questions=$('bookLines').value.split('\n').filter(x=>x.trim()).map(row=>{
     let [text,answer,hint,difficulty]=row.split(/[|｜\t]/).map(x=>x.trim())
     return {text,answer,hint,difficulty}
    })
    const entry={grade:grades[g],name:$('bookTitle').value,questions}
    cleanBook(entry)
    if(gradeBooks(g).some(x=>x.name===entry.name.trim()))throw Error('请换一个题库名称')
    form.remove();submitBook('add',{books:[entry]})
   }catch(e){$('problem').textContent=e.message}
  })
 })
}

