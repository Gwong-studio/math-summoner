'use strict'
const beasts=[['石甲仔','滚岩兽','山堡巨兽'],['炭尾狐','焰翼狐','日冕九尾'],['绒风蜂','旋翼蜂','雷冠蜂后']]
const grades=['一年级','二年级','三年级','四年级','五年级','六年级','初一']
const topics=[
 ['20 内加法','20 内减法','填空找数','连加连减'],
 ['乘法口诀','口诀求商','百内加减','乘加乘减'],
 ['两位数乘除','除法与余数','时间换算','周长'],
 ['运算顺序','简便计算','面积','倍数关系'],
 ['小数加减','小数乘除','分数入门','体积'],
 ['百分数','购物折扣','比与比例','分数运算'],
 ['有理数','一元方程','代数求值','乘方与绝对值']
]
const rand=(a,b)=>a+Math.floor(Math.random()*(b-a+1)), pick=a=>a[rand(0,a.length-1)]
function shuffled(list){
 let out=list.slice()
 for(let i=out.length-1;i;i--){let k=rand(0,i);[out[i],out[k]]=[out[k],out[i]]}
 return out
}
const roundNum=x=>Math.round(x*100)/100
function generate(g,k,H,alternate=false){
 const a=rand(2,9),b=rand(2,9),c=rand(2,8),x=rand(2,12),y=rand(11,19),z=rand(1,9),u=rand(11,48),v=rand(11,49)
 const d=rand(4,9),r=rand(1,d-1),f=rand(1,d-1),n=rand(1,10),w=rand(1,20-n)
 const t=rand(3,25),base=rand(3,12)
 const N=rand(1,20)
 const p=rand(1,8),q=rand(1,8),s=rand(1,Math.min(9,20-p-q))
 const low=rand(0,10),other=rand(0,10-low),sec=rand(0,59)
 const sets=[
 [
 [low+' ＋ '+other,low+other,'从 '+low+' 往后数 '+other+' 个数'],[a+' ＋ '+(10-a+z)+'',10+z,'把第二个数拆出 '+(10-a)+' 来凑十'],
 [low+other+' − '+other,low,'用加法验算'],[10+a+' − '+b,10+a-b,'先算个位，必要时借十'],
 [n+' ＋ □ ＝ '+(n+w),w,'用和减去已知数'],[n+w+' − □ ＝ '+n,w,'用被减数减去差'],
 [p+' ＋ '+q+' ＋ '+s,p+q+s,'先加前两个数'],[p+q+' − '+q+' ＋ '+s,p+s,'从左往右算']
 ],[
 [a+' × '+b,a*b,'想乘法口诀'],['□ × '+b+' ＝ '+a*b,a,'用积除以 '+b],
 [a*b+' ÷ '+a,b,'想 '+a+' 乘几得 '+a*b],[a*b+' ÷ □ ＝ '+a,b,'被除数除以商'],
 [u+' ＋ '+v,u+v,'先加整十数，再加个位'],[u+v+' − '+v,u,'先减整十数，再减个位'],
 [a+' × '+b+' ＋ '+z,a*b+z,'先乘后加'],[a+' × '+b+' − '+a,a*(b-1),'少一份就是 '+a+' × '+(b-1)]
 ],[
 [y+' × '+c,y*c,'拆成 10 × '+c+' 加 '+(y-10)+' × '+c],[y*c+' ÷ '+c,y,'先分出 '+10*c+' 再除'],
 [a*(10+z*2)+' ÷ '+a,10+z*2,'先算整十部分，再求剩下的商'],[d*b+r+' ÷ '+d+' 的余数',r,'减去 '+d+' × '+b,1,d-1],
 [a+' 分 '+sec+' 秒共几秒？',a*60+sec,'每分钟有 60 秒'],[a*60+sec+' 秒有几整分？',a,'每满 60 秒算 1 分钟'],
 z<4?['正方形周长 '+4*t+'，边长？',t,'周长除以 4']:z<7?['长 '+Math.max(a,b)+' 宽 '+Math.min(a,b)+'，周长？',2*(a+b),'长宽之和乘 2']:['正方形边长 '+t+'，周长？',4*t,'边长乘 4'],['长 '+y+' 宽 '+b+'，周长？',2*(y+b),'长宽之和乘 2']
 ],[
 [a+' ＋ '+b+' × '+c,a+b*c,'先算乘法'],['('+a+' ＋ '+b+') × '+c,(a+b)*c,'先算括号'],
 [u+' ＋ '+b+' ＋ '+(100-u),100+b,'首尾凑成 100'],[a+' × '+y+' − '+a+' × '+(y-b),a*b,'先提取公因数 '+a],
 ['长 '+y+' 宽 '+b+'，面积？',y*b,'长乘宽'],['面积 '+y*b+'，宽 '+b+'，长？',y,'面积除以宽'],
 [a+' 的 '+x+' 倍加 '+z,a*x+z,'先乘再加'],['□ 的 '+a+' 倍减 '+a+' 得 '+(a*x-a),x,'先加 '+a+'，再除以 '+a]
 ],[
 [u/10+' ＋ '+v/10,(u+v)/10,'对齐小数点再相加',.1],[(u+v)/10+' − '+v/10,u/10,'对齐小数点再相减',.1],
 [a/10+' × '+x,a*x/10,'先按整数乘，再点一位小数',.1],[a*x/10+' ÷ '+a/10,x,'两个数同时扩大十倍'],
 [f+'/'+d+' ＝ □/'+(d*x),f*x,'分母乘几，分子也乘几'],[f+'/'+d+' ＋ '+r+'/'+d+' ＝ □/'+d,f+r,'分母不变，分子相加'],
 ['底面积 '+y+' 高 '+a+'，体积？',y*a,'底面积乘高'],['长 '+a+' 宽 '+b+' 高 2，体积？',a*b*2,'长乘宽再乘高']
 ],[
 [a*10+' 的 '+b*10+'%',a*b,'百分数除以 100 再乘'],[a*b+' 是 '+a*10+' 的 □%',10*b,'部分除以整体再乘 100',10],
 [a*10+' 元打 '+b+' 折付几元？',a*b,'原价乘折数再除以十'],[a*10+' 元打 '+b+' 折省几元？',a*(10-b),'用原价减去折后价'],
 [a+' ∶ '+b+' ＝ '+a*c+' ∶ □',b*c,'两项同时乘 '+c],['按 '+a+' ∶ '+b+' 分 '+(a+b)*c+'，第一份？',a*c,'总数除以总份数再乘 '+a],
 [d*x+' × '+f+'/'+d,x*f,'先约去分母'],[f*x+' ÷ ('+f+'/'+d+')',x*d,'除以分数等于乘它的倒数']
 ],[
 ['−'+N+' ＋ '+x,x-N,'异号相加，取绝对值较大者的符号',1,null,true],[y+' − (−'+a+')',y+a,'减负数等于加正数'],
 [a+'x ＋ '+b+' ＝ '+(a*x+b),x,'先减 '+b+'，再除以 '+a],[a+'(x − '+b+') ＝ '+a*c,b+c,'先除以 '+a+'，再加 '+b],
 ['x＝'+x+'，'+a+'x − '+b+'＝？',a*x-b,'代入后先乘再减',1,null,true],['x＝−'+a+'，x² ＋ '+b+'＝？',a*a+b,'负数平方为正，再加 '+b],
 ['|−'+y+'| − '+z,y-z,'绝对值是到零的距离'],['(−'+base+')² − '+b,base*base-b,'括号内的负数先平方',1,null,true]
 ]]
 // A second advanced pattern in each topic, alternated on successive visits.
 const extra=[
 [
 [10+f+' ＋ '+(d-f),10+d,'先算个位相加'],
 [a+10+' − '+(a+z),10-z,'两个数同时减去 '+a],
 ['□ ＋ '+a+' ＝ '+(a+z),z,'从和里减去 '+a],
 [p+q+s+' − '+q+' − '+s,p,'先把两个减数相加']
 ],[
 [a+' × □ ＝ '+a*b,b,'积除以已知的那个数'],
 ['□ ÷ '+a+' ＝ '+b,a*b,'商乘除数'],
 [u+' ＋ '+(50-u)+' − '+b,50-b,'前两个数凑成 50'],
 [a+' × '+b+' ＋ '+a,a*(b+1),'多一份相当于乘 '+(b+1)]
 ],[
 [y+' × '+a+' ＋ '+a,(y+1)*a,'先把 '+y+' 加 1 再乘'],
 [d*b+r+' ÷ '+d+' 的整数商',b,'余数是 '+r+'，先减去它'],
 [a+' 时 '+sec+' 分共几分？',a*60+sec,'一小时等于 60 分钟'],
 ['周长 '+2*(y+b)+'，长 '+y+'，宽？',b,'周长除以 2 再减长']
 ],[
 ['('+a*b+' ＋ '+a*c+') ÷ '+a,b+c,'两项分别除以 '+a+' 再加'],
 [a+' × '+y+' ＋ '+a+' × '+(20-y),a*20,'提取 '+a+'，其余两数凑 20'],
 ['长 '+t+'，宽 2，面积？',t*2,'长乘宽'],
 ['□ 的 '+a+' 倍加 '+b+' 得 '+(a*x+b),x,'先减 '+b+' 再除以 '+a]
 ],[
 [u/10+' ＋ '+b/10+' − '+a/10,(u+b-a)/10,'先按整数计算，最后除以 10',.1],
 [a/10+' × '+b/10,a*b/100,'先按整数相乘，积保留两位小数',.01],
 [(f+r)+'/'+d+' − '+r+'/'+d+' ＝ □/'+d,f,'分母不变，分子相减'],
 ['体积 '+y*a+'，高 '+a+'，底面积？',y,'体积除以高']
 ],[
 ['□ 的 '+a*10+'% 是 '+a*b,b*10,'用部分量除以对应的百分数',10],
 [b+' 折后 '+a*b+' 元，原价？',a*10,'现价除以折数再乘 10',10],
 [a+' ∶ '+b+' ＝ □ ∶ '+b*c,a*c,'两项同时乘 '+c],
 ['□ × '+f+'/'+d+' ＝ '+f*x,x*d,'除以这个分数等于乘它的倒数']
 ],[
 [a+' × (−'+b+') ＋ '+z,z-a*b,'先乘后加，异号相乘得负数',1,null,true],
 [a+'x − '+b+' ＝ '+(a*x-b),x,'先加 '+b+' 再除以 '+a],
 ['x＝−'+b+'，'+a+'x ＋ '+z+'＝？',z-a*b,'负数代入后先乘再加',1,null,true],
 ['|'+a+' − '+y+'| ＋ '+b,y-a+b,'先算绝对值里面的减法']
 ]]
 let [text,value,hint,step=1,max,negative]=alternate&&H?extra[g][k]:sets[g][k*2+Number(H)]
 if(g===0)max=20
 return {text,v:roundNum(value),h:hint,t:H?(g<2?4:8):(g<2?3:5),step,max,negative,topic:k}
}
function options(q,previous){
 const pool=[]
 for(let n=1;n<=8;n++)for(let sign of [-1,1]){
  const val=roundNum(q.v+sign*n*q.step)
  if(val===0&&/÷ □|∶ □/.test(q.text))continue
  if((q.negative||val>=0)&&(q.max==null||val<=q.max))pool.push(val)
 }
 let list=shuffled([q.v,...shuffled(pool.slice(0,7)).slice(0,3)])
 if(previous&&list.indexOf(q.v)===previous.indexOf(q.v))list.push(list.shift())
 return list
}
function make(g,style,prev,bank=0,deck={seen:new Set(),bag:[]}){
 let q
 if(!deck.flip)deck.flip=topics[g].map(()=>Math.random()<.5)
 for(let i=0;i<120;i++){
  if(!deck.bag.length){
   const kinds=bank?[bank-1]:[0,1,2,3]
   deck.bag=shuffled(kinds.flatMap(k=>style?[2*k+style-1]:[2*k,2*k+1]))
   if(deck.bag.length>1&&deck.bag[0]===deck.last)deck.bag.push(deck.bag.shift())
  }
  const type=deck.bag[0]
  q=generate(g,type>>1,!!(type%2),deck.flip[type>>1])
  if(q.text!==prev&&!deck.seen.has(q.text))break
  if(i===45&&type%2)deck.flip[type>>1]=!deck.flip[type>>1]
  if(i===96)deck.seen.clear()
 }
 deck.last=deck.bag.shift();deck.seen.add(q.text)
 if(deck.last%2)deck.flip[q.topic]=!deck.flip[q.topic]
 q.choices=options(q)
 return q
}
const castleOptions=[0,24,36,48,72,96,144]
const castleMax=()=>S.rules.castle||LIFE
const LIFE=48, PET=[20,25,30],times=[0,5,10,15,20,30,45,60], rounds=[0,60,75,90,120]
// Indexed by form (0 = level 1). Defense only applies to direct pet hits.
const ATTACK=[5,6,7],ARMOR=[0,1,2],CHARGE=[6,8,10],ULT=[14,18,22]
function petHit(rank,target,k){
 return Math.max(1,(k.kind===2?ULT[rank]:ATTACK[rank]+k.power)-ARMOR[target])
}
function wallHit(rank,k,elapsed){
 const value=k.kind===2?8+2*rank:3+rank+k.power*.4
 return value*(elapsed>=45000?1.45:1)
}
const defaults={castle:0,parent:0,rate:80,seconds:0,round:0,indicator:true,sound:true,music:true,retry:true}
let settings={...defaults}
function player(i){return {g:0,style:0,bank:0,pet:i,ready:false,energy:0,hp:LIFE,form:-1,combo:0,count:0,right:0,wrong:[],last:null,hit:0,waiting:false,
 life:0,rage:0,advance:false,x:0,sleep:0,reload:0,skill:0,ward:0,reserve:0,tide:0,shell:0,barrier:0,feather:0,counter:0,save:true,attack:null,hurt:null,retreat:0,launch:0,pending:false,damage:0}}
const level=p=>Math.max(0,p.form)
const nameOf=p=>beasts[p.pet][level(p)]
// Independent rounds reward thinking time plus a smaller topic allowance.
// Cap both long waits and instant guesses. Never multiply the wall damage again.
const gain=(T,t)=>Math.min(T*1.6+.5,.16*(T===8?Math.max(8,t):T)+.84*t+.4,1.25*t+.2)

const chapters=['晨光石桥','萤火森林','潮汐海港','冰晶峡谷','赤焰矿场','雷鸣高地','流沙遗迹','云端列岛','星落荒原','月影之城','极光之门','王冠之巅']
const role=['冲锋兵','远程兵','飞行兵','盾卫兵','治愈兵','重炮兵','疾风兵','狂战兵','星术兵','龙骑兵','雷牙兵','拳师','潮汐兵','月弓手','凤凰兵']
const traits=['复苏修城 0.45，溢出转盾','强化命中灼城 0.35 点','出击前移 20%，首召 +11 怒气','减伤 6.5%，蓄力反击','三连对修城 0.8，溢出转盾','攻城伤害 +18%','行军速度 +26%','血越少对宠增伤越高，最高 30%','答题怒气 +8%，可存 14 怒','大招 +25%，溢伤 20% 穿城','连对蓄力 +10%，每三连对扣城 0.35','每 3 击重拳追加 2 点','击退 +75%，强化冲城 0.2 点','答对额外扣城 0.25 点','复苏 +6 怒，可存 12 怒']
const unlock=[0,0,0,3,10,25,45,70,100,120,6,18,35,55,85]
beasts.push(['礁甲龟','铁壁龟','玄冰龙龟'],['芽角鹿','青藤鹿','森灵圣鹿'],['火星熊','熔炉熊','火山炮熊'],['云羽鸮','风刃鸮','飓风神鸮'],['月牙狼','赤瞳狼','血月狼王'],['星尘猫','幻星猫','星河灵猫'])
beasts.push(['炭火幼龙','熔翼飞龙','赤焰龙皇'],['小雷虎','闪电虎','雷牙虎王'],['竹团子','青竹侠','玉拳宗师'],['水泡鲨','破浪鲨','海啸鲨王'],['月芽兔','逐星兔','月弓灵兔'],['小火羽','丹霞鸟','金羽凤凰'])
const expansion=[[4,"机关师","发条蟹 铜钳蟹 蒸汽钻王","钳击 齿轮夹 烈钻破门","每 3 次攻击扣城 0.65 点"],
 [8,"花灵","小葵芽 暖阳花 曜日花皇","飞籽 朝阳箭 日轮绽放","答对回血 1.5，溢出转盾"],
 [14,"灵灯师","灯团子 引路灯 千灯灵君","灯火 飞灯 千灯夜行","首题答对获得 25 怒气"],
 [21,"战鼓兵","毛球象 冰牙象 霜原猛犸","踏地 撼地鼓 雪原奔雷","免疫击退，抗击退伤害 5%"],
 [29,"双刃客","青芽螳 碧刃螳 金镰武将","切叶 双刃舞 金镰乱舞","对战宠攻击间隔缩短 15%"],
 [39,"船长","墨团子 黑帆章 深海船长","墨弹 锚击 怒涛抛锚","大招削减后续怒气 12 点"],
 [49,"幻羽师","小蓝翎 翠尾雀 流光孔雀","翎箭 翠屏 幻羽千重","进化抵挡下次城伤，最多 2 点"],
 [60,"毒刺兵","沙钩仔 青晶蝎 金沙蝎帝","尾刺 毒钩 沙海穿刺","强化穿甲并追加 1 点伤害"],
 [65,"唤雷师","小积云 雷雨云 风暴云神","电花 雷阵 风暴天罚","每三连对雷击战宠 4 点、城堡 0.65 点"],
 [76,"菌菇医师","红点蜗 蘑菇蜗 森林蜗堡","孢子 菌伞 蘑菇大军","休整缩短到 2.65 秒"],
 [80,"熔岩卫","熔石仔 熔拳怪 熔岩泰坦","碎石 岩拳 熔核爆裂","受伤怒气 +50%"],
 [90,"破阵兵","小角盾 钢角兽 雷霆三角龙","角撞 铁角突进 破阵冲锋","每次进化后首击伤害 +30%"],
 [95,"剑灵","短剑灵 青锋剑 天罡剑灵","飞剑 破空斩 万剑归宗","每两次强化攻击返还 75% 蓄力"],
 [105,"星海使","小水鲸 逐星鲸 星海巨鲸","水柱 星潮 银河倒悬","进化修城 0.85，濒危盾延长 2 秒"],
 [110,"御雷龙","云角龙 苍霆龙 九霄雷龙","惊雷 闪电龙爪 九霄雷劫","每 4 次答对雷击战宠 4 点、城堡 0.75 点"]]
for(const [stage,kind,names,skills,trait] of expansion){
 unlock.push(stage);role.push(kind);beasts.push(names.split(' '));traits.push(trait)
}
const roster=role.map((_,i)=>i).sort((a,b)=>unlock[a]-unlock[b])
// Hundredths of a castle point per correct answer, indexed by permanent pet ID.
// Each energy band has mixed, basic and advanced rows. With both timers on,
// combat continues through long pauses, changing how many pet attacks land.
const duelChip=[
 // Grades 1–2, mixed
 {standard:[-4,6,-1,-5,-11,5,4,1,5,-7,3,4,-1,3,-15,-8,9,-10,3,1,-2,15,-3,3,12,-8,6,3,12,-3],
  both:    [-2,6,-1,-5,-9,5,4,1,5,-7,3,4,3,3,-15,-8,12,-12,3,1,-2,13,-3,1,10,-8,6,3,9,-3]},
 // Grades 1–2, basic
 {standard:[-2,-1,-2,7,-8,6,-1,2,2,-8,9,2,-4,2,-13,-15,8,-5,5,9,-8,10,1,12,5,-7,12,1,5,-7],
  both:    [-2,-1,-5,7,-8,5,-1,2,2,-8,9,-1,-4,2,-13,-15,8,-5,5,9,-5,10,1,15,5,-7,12,-2,5,-7]},
 // Grades 1–2, advanced
 {standard:[0,8,7,-6,-6,8,2,0,0,-9,0,4,1,6,-8,-7,8,-10,5,11,-7,4,-4,3,9,-4,-2,5,1,-6],
  both:    [4,6,7,-6,-3,0,8,3,-5,-4,4,4,3,-1,-10,-7,8,-15,5,11,-1,-1,-1,3,9,-4,-2,0,-3,1]},
 // Grades 3–7, mixed
 {standard:[0,3,10,1,-6,5,4,1,-1,-18,4,5,2,2,-2,0,8,-2,10,6,-1,-12,2,-3,1,8,-3,15,-14,-9],
  both:    [0,0,10,1,0,5,4,1,-1,-12,4,5,6,-2,-2,0,8,-2,6,6,-4,-12,2,-9,1,8,0,11,-19,-9]},
 // Grades 3–7, basic
 {standard:[7,-7,-14,11,6,-14,19,5,-12,-8,16,18,12,-17,-2,5,5,-16,17,15,-4,-14,18,-13,0,4,9,-8,-17,6],
  both:    [7,-7,-12,9,6,-17,19,5,-10,-3,16,11,12,-20,-5,5,2,-10,20,15,2,-16,17,-13,0,0,7,-13,-20,6]},
 // Grades 3–7, advanced
 {standard:[-16,23,8,1,-16,23,-2,-7,-8,-29,-2,0,-9,29,-3,-13,17,-13,-2,17,-13,-2,-11,24,17,16,-12,51,-18,-21],
  both:    [0,14,9,1,-7,14,5,6,-24,-24,4,10,2,14,-3,-1,8,-22,-3,17,-4,-19,0,1,3,13,2,33,-35,-9]},
]
function duelAdjustment(p,rules){
 const profile=duelChip[(p.g<2?0:3)+p.style]
 const values=rules.seconds&&rules.round?profile.both:profile.standard
 return values[p.pet]/100
}
const titles=['启程','守住石桥','巨兽来袭','抢答冲刺','先锋试炼','城门交锋','精锐突袭','抢答冲刺','最后防线','首领战']
const missions=Array.from({length:chapters.length*10},(_,i)=>'第 '+(i+1)+' 关 · '+(i?titles[i%10]:'敲开蛋壳'))
const rates=[10,20,30,40,50,60,70,80,90,95]
// Level, correct %, advanced %, milliseconds per unit of question time.
const journeyCurve=[
 [1,45,0,2100],[10,55,10,1940],[30,62,25,1760],[50,70,40,1570],
 [80,78,60,1360],[100,85,75,1210],[120,92,90,1050]
]
function journeyBalance(i){
 const level=i+1,k=journeyCurve.findIndex(row=>row[0]>=level)
 const a=journeyCurve[Math.max(0,k-1)],b=journeyCurve[k]
 const at=j=>a[j]+(b[j]-a[j])*(level-a[0])/(b[0]-a[0]||1)
 return {miss:1-at(1)/100,advanced:at(2),pace:Math.round(at(3))}
}
function mission(i,unlimited=false){
 const ch=Math.floor(i/10),slot=i%10,boss=slot===9
 const extra=unlimited?Math.min(Math.floor(ch/3),slot===3?2:1):0
 const race=slot===3||slot===7?5+Math.floor(ch/2)+(slot===7?2:0)+extra:0
 // The final dragon already has a strong kit at 92% accuracy.
 const rageBonus=boss&&!(unlimited&&i===missions.length-1)
 const pool=roster.filter(j=>unlock[j]<=i)
 const pet=boss?[4,18,19,20,21,22,23,25,26,27,29,9][ch]:pool[(ch*3+slot)%pool.length]
 const bonus={2:'双方战宠生命 +20%',4:'每连对 3 题，敌方城堡减 3 点耐久',5:'双方城堡初始耐久为 32',6:'双方答题怒气翻倍',8:'双方失去濒危护盾'}[slot]
 const bossGoal=rageBonus?'击败首领 · 敌方怒气 +10%':'击败首领'
 return {pet,race,boss,rageBonus,slot,goal:bonus||(!i?'答对 3 题':race?'先答对 '+race+' 题或攻破城堡':boss?bossGoal:'攻破敌方城堡'),
 ...(unlimited?journeyBalance(i):{pace:2050-ch*55-Math.min(slot,7)*18,miss:.46-ch*.014-Math.min(slot,7)*.006})}
}
// Lobby previews (including phone snapshots) and actual play share the same rules.
function soloMission(s){
 const m=mission(s.stage,!s.challenge&&!s.rules.seconds&&!s.rules.round)
 if(m.slot===5&&s.rules.castle)m.goal='双方城堡初始耐久为 '+s.rules.castle
 return m
}
let cleared=0,saveFailed=false
try{
 const n=Number(localStorage.getItem('summonerJourney1'))
 if(Number.isInteger(n)&&n>=0&&n<=missions.length)cleared=n
}catch{saveFailed=true}
const petIds=level=>roster.filter(j=>unlock[j]<=level)
const ownedBy=()=>petIds(cleared)
const frontier=()=>Math.min(missions.length-1,cleared)
function selectStage(i){
 if(S.phase!=='lobby'||!S.solo||!Number.isInteger(i)||i<0||i>frontier())return
 if(S.stage!==i)S.losses=0
 S.challenge=null;S.stage=i
}
// Progress is monotonic. The check digits catch typing mistakes, not cheating.
const progressCode=n=>'MS'+String(n).padStart(3,'0')+'-'+String((n*37+13)%97).padStart(2,'0')
function readProgress(code){
 const s=String(code).trim().toUpperCase().replace(/[- ]/g,'')
 const n=Number(s.slice(2,5))
 return n>=0&&n<=missions.length&&progressCode(n).replace('-','')===s?n:null
}
function keepProgress(n){
 if(!Number.isInteger(n)||n<cleared||n>missions.length)return
 cleared=n
 try{
  const saved=Number(localStorage.getItem('summonerJourney1'))
  if(Number.isInteger(saved)&&saved>cleared&&saved<=missions.length)cleared=saved
  localStorage.setItem('summonerJourney1',String(cleared))
  saveFailed=localStorage.getItem('summonerJourney1')!==String(cleared)
 }catch{saveFailed=true}
}
function award(){
 if(S.challenge||!S.solo||S.winner!==0||S.stage!==cleared)return
 S.reward=unlock.findIndex(level=>level===cleared+1)
 keepProgress(cleared+1)
}

const powers=[['岩甲冲撞','旋风滚石','山崩地裂'],['烈焰飞矢','疾风双矢','九尾焚天'],['蜂刺突袭','雷翼穿梭','万蜂雷暴']]
powers.push(['冰盾','寒潮','极地壁垒'],['萌芽','藤鞭','万木回春'],['火弹','熔岩炮','陨火轰击'],['羽刃','疾风斩','龙卷天翔'],['狼爪','月牙斩','血月狂袭'],['星火','流星雨','星河爆发'])
powers.push(['火苗吐息','烈翼龙息','焚天龙息'],['电爪','雷牙','霹雳奔袭'],['竹拳','破竹掌','玉龙神拳'],['水弹','浪涌','怒海狂潮'],['月弧','追星箭','银河箭雨'],['火星','流火','凤凰涅槃'])
for(const entry of expansion)powers.push(entry[3].split(' '))
let S,serial=0
function reset(keep=false){
 let old=S
 S={phase:'lobby',time:0,p:[player(0),player(1)],solo:false,stage:0,winner:-1,paused:false,msg:'',battle:0,awake:0,events:[],scene:0,rules:{...settings},panel:false}
 S.losses=keep&&old?old.losses:0
 if(keep&&old){S.solo=old.solo;S.stage=old.stage;if(old.solo&&!old.challenge&&old.winner===0&&old.phase==='over')S.stage=Math.min(frontier(),S.stage+1);S.p.forEach((p,i)=>{for(let k of ['g','style','bank','pet'])p[k]=i&&k==='pet'&&old.partner!==undefined?old.partner:!i&&k==='pet'&&old.originalPet!==undefined?old.originalPet:old.p[i][k]})}
}
reset()
const tutorial=()=>S.solo&&S.stage===0
function sharedCourse(g,bank,style){
 if(S.phase!=='lobby'||!Number.isInteger(g)||!grades[g]||!Number.isInteger(bank)||bank<0||bank>=bankNames(g).length||![0,1,2].includes(style))return
 if(bank>4&&style&&!rowsFor(g,bank).some(r=>r[3]===style))style=0
 for(const p of S.p)Object.assign(p,{g,bank,style,ready:false})
}
function multiplier(i){return S.sync&&S.rules.parent===i+1?S.rules.rate/100:1}
function deckFor(i){
 let slot=S.sync?0:i
 if(!S.decks)S.decks=[]
 return S.decks[slot]||(S.decks[slot]={bag:[],seen:new Set(),queue:[],turn:0})
}
const challengeNames={daily:'每日挑战',endless:'无尽模式',random:'随机战宠',review:'错题专项'}
// Only the host keeps missed questions, across reloads.
let mistakes=[]
const familyReviewKey='summonerFamilyReview1'
function cleanReviews(rows){
 const list=[]
 if(!Array.isArray(rows))return list
 for(const q of rows.slice(-30)){
  if(!q||typeof q.text!=='string'||!q.text||q.text.length>100||!Number.isFinite(q.v)||!Array.isArray(q.choices)||q.choices.length!==4||!q.choices.every(Number.isFinite)||!q.choices.includes(q.v))continue
  const {text,v,choices}=q
  list.push({text,v,custom:!!q.custom,choices:[...choices],h:typeof q.h==='string'?q.h.slice(0,140):'',t:[3,4,5,8].includes(q.t)?q.t:3,
   step:Number.isFinite(q.step)&&q.step>0?q.step:1,max:Number.isFinite(q.max)?q.max:null,negative:!!q.negative,retry:0})
 }
 return list
}
try{mistakes=cleanReviews(JSON.parse(localStorage.getItem(familyReviewKey)))}catch{}
function reviewPool(){return mistakes}
function rememberMistake(q,ok){
 const pool=mistakes.filter(x=>x.text!==q.text)
 if(ok&&pool.length===mistakes.length)return
 if(!ok)pool.push(q)
 mistakes=cleanReviews(pool)
 try{localStorage.setItem(familyReviewKey,JSON.stringify(mistakes))}catch{saveFailed=true}
}
function chooseChallenge(kind,wave=1){
 if(S.phase!=='lobby'||!S.solo||S.p[0].ready||(kind!=='review'&&cleared<missions.length)||!Object.prototype.hasOwnProperty.call(challengeNames,kind))return
 if(kind==='review'&&!reviewPool().length)return
 const now=new Date()
 const day=Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())/86400000
 S.challenge=kind;S.wave=wave
 S.stage=kind==='review'?frontier():kind==='daily'?1+day%(missions.length-1):kind==='endless'?Math.min(19+5*(wave-1),frontier()):rand(1,frontier())
}
function continueSolo(){
 const {challenge,wave,winner}=S
 reset(true)
 if(challenge)chooseChallenge(challenge,challenge==='endless'&&winner===0?wave+1:1)
 if(challenge&&!S.challenge)return
 S.p[0].ready=true
}
function nextQuestion(i){
 const d=deckFor(i),p=S.p[i]
 d.turn++
 if(d.queue.length&&d.queue[0].due<=d.turn){
  let q=d.queue.shift().q
  return {...q,retry:(q.retry||0)+1,choices:options(q,q.choices)}
 }
 if(i===0&&S.review?.length){
  const q=S.review.shift()
  return {...q,choices:shuffled(q.choices)}
 }
 return typeof fromBook==='function'?fromBook(p,d):make(p.g,p.style,p.q&&p.q.text,p.bank,d)
}
function record(i,q,k,ok){
 if(!i)rememberMistake(q,ok)
 const p=S.p[i],w=p.wrong.find(w=>w.text===q.text)
 if(ok){if(w)w.fixed=true;return}
 const entry=w||{custom:q.custom,text:q.text,v:q.v,h:q.h,misses:0}
 entry.misses++;entry.fixed=false;entry.chosen=k<0?'跳过':q.choices[k]
 if(!w)p.wrong.push(entry)
 if(!S.rules.retry||q.retry>=2||S.solo&&i)return
 const d=deckFor(i)
 if(!d.queue.some(item=>item.q.text===q.text)){
  d.queue.push({due:d.turn+rand(3,5),q})
  d.queue.sort((a,b)=>a.due-b.due)
 }
}
function deal(i,same){
 let p=S.p[i]
 let q=same||nextQuestion(i)
 p.q={...q,id:++serial,start:S.time};p.waiting=false;p.last=null
}
function begin(){
 S.roundId=Date.now().toString(36)+'-'+(++serial)
 if(!S.solo)S.challenge=null
 if(S.challenge==='review'&&reviewPool().length)S.review=shuffled(reviewPool())
 if(S.challenge==='random'){
  S.originalPet=S.p[0].pet
  S.p[0].pet=pick(ownedBy(0).filter(id=>id!==S.originalPet))
 }
 for(const p of S.p)if(p.bank>4&&p.style&&!rowsFor(p.g,p.bank).some(r=>r[3]===p.style))p.style=0
 const {g,bank,style}=S.p[0]
 Object.assign(S.p[1],{g,bank,style})
 S.p.forEach(p=>p.hp=castleMax())
 if(!S.solo)S.losses=0
 if(S.solo){
  S.opponent=soloMission(S)
  if(S.opponent.advanced===undefined)S.losses=0
  if(S.losses>=3){
   S.opponent.pace+=150
   S.opponent.miss+=.06
  }
  if(S.opponent.slot===5&&!S.rules.castle)S.p.forEach(p=>p.hp=32)
  if(S.opponent.slot===8)S.p.forEach(p=>p.save=false)
  S.partner=S.p[1].pet
  S.p[1].pet=S.opponent.pet
 }
 S.phase='count';S.time=-2000;S.sync=!S.solo
}
const specialStage=slot=>S.solo&&S.opponent&&S.opponent.slot===slot
const petLife=n=>PET[n]*(specialStage(2)?1.2:1)
const alive=p=>p.form>=0&&!p.sleep
function wake(){S.awake=S.time+3800}
// Additional reach against a live pet only. Siege and ultimates keep their own rules.
const projectileReach={1:15,5:17,8:14,13:18,16:13,17:16,21:12,23:16,24:12,27:17,28:14}
const rangedPets=new Set(Object.keys(projectileReach).map(Number))
const petReach=id=>(projectileReach[id]||0)/100
const towerRangeStart=.81
// Keep the attacker's leading edge inside tower range, even at ranged standoff.
function combatPosition(p,gate){
 if(p.pet!==9||!gate||p.x<=towerRangeStart)return p.x
 return towerRangeStart+(p.x-towerRangeStart)*.36
}
function emit(i,kind,text,x=S.p[i].x){
 S.events.push({i,kind,text,x,at:S.battle,id:++serial})
 if(S.events.length>32)S.events.shift()
}
// Optional observer for deterministic balance tests. No history kept on devices.
function benefit(p,amount,used=amount){
 if(S.observe&&amount>0)S.observe(p.pet,amount,Math.max(0,Math.min(amount,used)))
}
function addRage(i,n,extra=0){
 const p=S.p[i],limit=p.pet===8?14:p.pet===14?12:6
 const lost=Math.min(p.tide,(n+extra)*.4)
 p.tide-=lost
 if(lost&&S.observe)S.observe(20,0,lost,'consumed')
 const total=p.rage+n+extra-lost,bank=Math.min(limit-p.reserve,Math.max(0,total-100))
 p.reserve+=bank
 p.rage=Math.min(100,total)
 if(extra)benefit(p,extra,extra-lost*extra/(n+extra)-Math.max(0,total-100-bank))
 if(bank>=1&&limit>6)emit(i,'perk','蓄怒 +'+Math.floor(bank))
}
function repair(i,n,pet=false){
 const p=S.p[i],key=pet?'life':'hp',shield=pet?'shell':'barrier'
 const max=pet?petLife(p.form):castleMax(),cap=pet?3:1.5
 if(!p[key])return
 const heal=Math.min(max-p[key],n),stored=Math.min(cap-p[shield],n-heal)
 p[key]=roundNum(p[key]+heal)
 p[shield]=roundNum(p[shield]+stored)
 benefit(p,n,heal+stored)
 if(heal+stored>0)emit(i,'perk',heal>0?'回复 +'+roundNum(heal):'护盾 +'+roundNum(stored),pet?p.x:0)
}
function castle(i,n){
 let p=S.p[i]
 if(p.ward>S.time){emit(i,'guard','护盾',0);return 0}
 if(p.feather&&n>0){
  const block=Math.min(p.feather,n)
  p.feather=0
  if(S.observe)S.observe(21,0,block,'consumed')
  emit(i,'guard','羽盾 '+roundNum(block),0)
  n=roundNum(n-block)
  if(!n)return 0
 }
 const absorbed=Math.min(n,p.barrier)
 p.barrier=roundNum(p.barrier-absorbed)
 if(absorbed)emit(i,'guard','城盾 '+roundNum(absorbed),0)
 n=roundNum(n-absorbed)
 if(!n)return absorbed
 const previous=p.hp
 p.hp=Math.max(0,roundNum(p.hp-n))
 emit(i,'wall','−'+roundNum(previous-p.hp),0)
 if(p.hp>0&&p.hp<=castleMax()*.3&&p.save){
  if(p.pet===28)benefit(p,2000)
  p.ward=S.time+(p.pet===28?4250:2250);p.save=false;addRage(i,25);emit(i,'guard','最后防线',0)
 }
 return roundNum(previous-p.hp+absorbed)
}
function strike(i,v,bonus=0){
 let p=S.p[i],o=S.p[1-i]
 wake()
 p.hit++
 p.energy+=v
 if(p.pet===16&&alive(p))repair(i,1.5,true)
 if(p.pet===17&&p.count===1)addRage(i,0,25)
 if(!tutorial()&&((p.pet===23&&p.combo%3===0)||(p.pet===29&&p.hit%4===0))){
  const health=o.life+o.shell
  const spill=alive(o)?roundNum(hurt(1-i,4,0)*.12):0
  bonus+=spill
  benefit(p,4,health-o.life-o.shell)
  if(p.pet===23)bonus+=.65
  if(p.pet===29)bonus+=.75
  emit(i,'bolt',p.pet===29?'九霄雷劫':'连对落雷',1-o.x)
 }
 if(p.pet===4&&p.combo>0&&p.combo%3===0)repair(i,.8)
 const rage=v*(specialStage(6)?2:1)*(i&&S.solo&&S.opponent.rageBonus?1.10:1)*(p.combo>=3?5.9:5.5)
 addRage(i,rage,p.pet===8?rage*.08:0)
 // Every correct answer chips the other wall. Bank the active skill while marching.
 if(p.pet===10&&p.combo>0&&p.combo%3===0)bonus+=.35
 if(specialStage(4)&&p.combo%3===0)bonus+=3
 if(!tutorial()){
  const adjustment=S.sync?duelAdjustment(p,S.rules)*multiplier(i):0
  const base=roundNum(v*.38+bonus+adjustment),landed=castle(1-i,roundNum(base+(p.pet===13?.25:0)))
  if(p.pet===13)benefit(p,.25,landed-base)
 }
 if(p.pet===10&&p.combo>1)benefit(p,v*.16)
 p.skill=roundNum(p.skill+v*1.6*(p.pet===10&&p.combo>1?1.10:1))

 if(p.combo>1)emit(i,'cheer',p.combo+' 连对！')
}
function fire(i){
 let p=S.p[i]
 if(S.committed?.[i]||!alive(p)||p.rage<100||tutorial()||p.pending||p.attack&&!p.attack.done)return
 p.pending=true;p.casts=(p.casts||0)+1;p.rage=p.reserve;p.reserve=0;p.advance=true;p.retreat=0;wake()
}
function evolve(dt){
 if(!S.film){
  
  const forms=S.p.map((p,i)=>{
   if((tutorial()&&(i||p.form>=0))||!p.hit||p.form>=2||p.sleep||p.hit===p.evolvedAt)return -1
   const enough=p.form<0||(p.form===0?(p.energy>=9||p.hit>=4):(p.energy>=21||p.hit>=9))
   return enough?p.form+1:-1
  })
  let ult=forms.every(n=>n<0)
  if(ult){
   S.p.forEach((p,i)=>{if(p.pending&&alive(p))forms[i]=p.form})
   if(forms.every(n=>n<0))return false
  }
  S.film={id:++serial,forms,ult,hits:S.p.map(p=>p.hit),elapsed:0,duration:ult?1720:forms.includes(2)?1930:1650}
 }
 let f=S.film;f.elapsed+=dt
 if(f.elapsed>=f.duration){
  f.forms.forEach((n,i)=>{
   if(n<0)return
   let p=S.p[i],o=S.p[1-i]
   if(f.ult){
    p.pending=false
    p.x=f.forms[1-i]>=0?.5:alive(o)?Math.max(0,1-o.x):1
    // A shown ultimate is committed. A knockout may clear the pose, never the hit.
    p.attack={at:S.battle-100,kind:2,rank:n,power:0,impact:320}
    S.committed??=[null,null]
    S.committed[i]=p.attack
    p.reload=S.battle+900
   }else{
    p.life=Math.min(petLife(n),p.life+petLife(n)-(n?petLife(n-1):0)+3)
    if(p.pet===2&&!n){p.x=.2;addRage(i,0,11)}
    if(p.pet===21&&n>0){p.feather=2;benefit(p,2,0);emit(i,'perk','羽盾就绪',0)}
    if(p.pet===28&&n>0)repair(i,.85)
    if(p.pet===26)p.chargeHit=true
    p.form=n;p.evolvedAt=f.hits[i]
    if(!tutorial())p.advance=true
    emit(i,'cheer',n===0?'孵化成功':n===1?'双翼援军':'全军觉醒')
   }
   wake()
  })
  S.film=null
 }
 return true
}
function hurt(i,amount,force){
 let p=S.p[i]
 if(!alive(p))return
 const raw=amount
 amount=roundNum(amount*(p.pet===3?.935:p.pet===18&&force>0?.95:1))
 if((p.pet===3||p.pet===18&&force>0)&&raw>amount){
  benefit(p,raw-amount,Math.min(raw,p.life+p.shell)-Math.min(amount,p.life+p.shell))
  if(p.pet===3)p.counter=Math.min(1.5,p.counter+(raw-amount)*.5)
 }
 const absorbed=Math.min(amount,p.shell)
 p.shell=roundNum(p.shell-absorbed)
 amount=roundNum(amount-absorbed)
 const overflow=Math.max(0,roundNum(amount-p.life))
 amount=Math.min(p.life,amount);p.life=roundNum(p.life-amount)
 const rage=Math.min(5,amount*.45)
 addRage(i,rage,p.pet===25?rage*.5:0)
 p.hurt={at:S.battle,force,from:p.x}
 emit(i,'hit',amount?'−'+roundNum(amount):'花盾',combatPosition(p,!alive(S.p[1-i])))
 if(!p.life){
  if(p.attack&&p.attack.kind===1&&!p.attack.done)p.skill+=p.attack.power
  p.sleep=S.time+(p.pet===24?2650:3000);p.attack=null;p.fallen=S.time
  emit(i,'fall',p.pet===24?'休整 2.65 秒':'休整 3 秒')
 }else if(force>0&&p.pet!==18){
  p.x=Math.max(0,p.x-force)
  p.hurt.travel=p.hurt.from-p.x
 }
 return overflow
}
function attackName(p,k){
 if(k.kind===2)return powers[p.pet][2]
 if(k.shot)return powers[p.pet][k.kind]
 return k.kind?powers[p.pet][k.rank]:'普通攻击'
}
function war(dt){
 if(S.freeze>0){S.freeze-=dt;return}
 let [a,b]=S.p
 for(let [i,p] of S.p.entries()){
  if(!S.finishing&&p.sleep&&S.time>=p.sleep){
   if(p.pet===24)benefit(p,350)
   if(p.pet===14)addRage(i,0,6)
   if(p.pet===0)repair(i,.45)
   p.sleep=0;p.life=petLife(p.form);p.x=p.pet===2?.2:0;p.launch=S.battle+850
   let o=S.p[1-i]
   if(alive(o)&&o.x>.50){if(o.attack&&o.attack.kind===1&&!o.attack.done)o.skill+=o.attack.power;o.x=.47;o.attack=null;hurt(1-i,3,.03)}
   emit(i,'cheer','回归反击！',0)
  }
 }
 if((!S.rules.round||!S.rules.seconds)&&S.time>S.awake&&!S.p.some(p=>p.attack)&&!S.committed?.some(Boolean))return
 S.battle+=dt
 const t=S.battle
 let speed=dt/2050
 const startX=a.x
 for(let [i,p] of S.p.entries()){
  if(!alive(p)||S.finishing||S.committed?.[i])continue
  let o=S.p[1-i],cap=alive(o)?1-(i?startX:o.x):1
  const reach=alive(o)?petReach(p.pet):0,stop=Math.max(0,cap-reach)
  if(p.advance&&p.x<stop){
   if(S.observe&&p.pet===6&&p.x+speed<cap)benefit(p,speed*.26,cap-p.x-speed)
   p.x=Math.min(stop,p.x+speed*(p.pet===6?1.26:1))
  }
 }
 if(alive(a)&&alive(b)&&a.x+b.x>1){
  const overlap=a.x+b.x-1
  const trim=Math.min(a.x-startX,overlap/2)
  a.x-=trim;b.x-=overlap-trim
 }
 // Test reach after both players moved, so the second seat cannot shoot a tick earlier.
 for(let [i,p] of S.p.entries()){
  if(!alive(p)||S.finishing||S.committed?.[i])continue
  const o=S.p[1-i],reach=alive(o)?petReach(p.pet):0
  const stop=alive(o)?1-o.x-reach:1
  if(t>=p.reload&&!p.attack&&(p.advance||o.x>.93&&alive(o))&&p.x>=stop-.018){
   p.attack={reach,shot:rangedPets.has(p.pet),at:t,rank:p.form,kind:p.skill?1:0,power:Math.min(p.skill,CHARGE[p.form]),impact:p.skill?370:275}
   if(p.pet===19&&alive(o))benefit(p,165)
   p.skill=roundNum(p.skill-p.attack.power);p.reload=t+(alive(o)?(p.pet===19?935:1100):1500)
  }
 }
 // Resolve impacts together, so simultaneous knockouts are possible.
 let blows=[]
 S.p.forEach((p,i)=>{
  const attack=S.committed?.[i]||p.attack
  if(!attack||S.finishing&&attack.kind!==2)return
  if(t-attack.at>=attack.impact&&!attack.done){
   attack.done=true
   if(attack.kind===2)S.committed[i]=null
   let o=S.p[1-i]
   const inRange=alive(o)?p.x+o.x>.86-(attack.reach||0):!attack.reach&&p.x>.86
   if(attack.kind===2||inRange)blows.push([i,attack,alive(o)])
   else if(attack.kind===1)p.skill+=attack.power
  }
  if(p.attack===attack&&t-attack.at>=attack.impact+320)p.attack=null
 })
 const missing=blows.length?S.p.map(p=>Math.max(0,1-p.life/petLife(p.form))):null
 const contactGap=1-a.x-b.x
 // Capture visual contact before either strike displaces or downs the opponent.
 for(const [i,k,duel] of blows){
  if(!duel||k.shot||k.kind===2)continue
  const other=S.p[1-i].attack
  k.meeting=!!other&&!other.shot&&other.kind!==2&&Math.abs(other.at+other.impact-k.at-k.impact)<120
  k.gap=contactGap
 }
 for(let [i,k,duel] of blows){
  let p=S.p[i],j=1-i
  // Snapshot targets before knockback or a simultaneous knockout changes positions.
  k.duel=duel
  const beforeHP=S.p[j].hp
  const aim=duel?1-S.p[j].x:1
  if(k.kind)S.freeze=Math.max(S.freeze||0,k.kind===2?110:55)
  if(p.pet===1&&k.kind===1)benefit(p,.35,castle(j,.35))
  if(p.pet===15&&((p.strikes=(p.strikes||0)+1)%3===0))benefit(p,.65,castle(j,.65))
  if(p.pet===12&&k.kind===1)benefit(p,.2,castle(j,.2))
  
  if(p.pet===27&&k.kind===1&&((p.slashes=(p.slashes||0)+1)%2===0)){p.skill=roundNum(p.skill+k.power*.75);benefit(p,k.power*.75)}
  const target=S.p[j],ult=k.kind===2
  const heavy=p.pet===11&&((p.punches=(p.punches||0)+1)%3===0)
  const boost=p.chargeHit?1.3:p.pet===9&&ult?1.25:1
  const extra=heavy?2:p.counter
  if(heavy||p.counter)emit(i,'perk',heavy?'破阵重拳':'冰甲反击')
  p.chargeHit=false;p.counter=0
  if(duel){
   const base=petHit(k.rank,target.form,k)
   const pierce=p.pet===22&&k.kind===1?ARMOR[target.form]+1:0
   const damage=base*boost*(p.pet===7?1+missing[i]*.3:1)*(k.shot ? .95 : 1)+pierce+extra
   const overflow=hurt(j,damage,(ult?.25:k.kind?.09:.025)*(p.pet===12?1.75:1))||0
   // Resolve the whole impact before last-stand protection can start.
   const dragon=p.pet===9&&ult,rate=dragon?.2:.12,cap=dragon?5:2.5
   const spill=roundNum(Math.min(cap,overflow*rate))
   const direct=ult?3+k.rank:0
   const landed=direct+spill?castle(j,direct+spill):0
   const through=Math.min(spill,Math.max(0,landed-direct))
   if(through){k.pierce=true;emit(i,'pierce','穿透 '+roundNum(through))}
   if(S.observe&&overflow)S.observe(p.pet,overflow,through/rate,'spill')
   if(S.observe&&dragon)S.observe(p.pet,1,through,'dragon')
   if(S.observe&&p.pet!==3&&damage>base){
    const resisted=target.pet===3?.935:target.pet===18?.95:1
    const gain=(damage-base)*resisted
    benefit(p,damage-base,gain-Math.min(gain,overflow)*(1-(overflow?Math.min(1,through/rate/overflow):0)))
   }
  }else if(S.time<10000&&target.form<0)emit(j,'guard','护蛋结界',0)
  else{
   const base=wallHit(k.rank,k,S.battle)
   const damage=boost*base*(p.pet===5?1.18:1)+extra
   const landed=castle(j,damage)
   if(p.pet!==3&&damage>base)benefit(p,damage-base,landed-base)
  }
  const skill=attackName(p,k)
  p.lastBlow={time:S.time,duel,skill,alsoWall:duel&&S.p[j].hp<beforeHP}
  emit(i,k.kind===2?'slam':k.kind?'special':'clash',skill,aim)
  S.events[S.events.length-1].duel=duel
  S.events[S.events.length-1].gap=contactGap
  S.events[S.events.length-1].meeting=k.meeting
 }
 // Apply the captain's curse after both hits so seat order cannot consume it early.
 for(const [i,k] of blows)if(S.p[i].pet===20&&k.kind===2){
  const target=S.p[1-i]
  if(S.observe)S.observe(20,12,0)
  target.tide=Math.min(18,target.tide+12)
  emit(1-i,'perk','潮汐减怒')
 }
 S.p.forEach((p,i)=>{
  const pos=combatPosition(p,!alive(S.p[1-i]))
  if(!S.finishing&&alive(p)&&pos>towerRangeStart&&t>=(p.tower||0)){
   p.tower=t+1250
   emit(i,'turret','',pos)
   hurt(i,4,0)
  }
 })
}
function answer(i,id,k){
 let p=S.p[i],q=p.q
 if(S.phase!=='play'||S.paused||S.finishing||p.waiting||!q||id!==q.id||!Number.isInteger(k)||k< -1||k>3)return
 let ok=q.choices[k]===q.v
 p.waiting=true;p.count++;p.combo=ok?p.combo+1:0;p.right+=+ok
 p.last={ok,at:S.time,k}
 record(i,q,k,ok)
 if(!S.sync){
  if(ok)strike(i,gain(q.t,(S.time-q.start)/1000))
  p.next=S.time+(ok?480:1550)
 }
}
function finish(raceWinner){
 S.phase='over';S.film=null
 let [a,b]=S.p
 S.winner=a.hp===b.hp?-1:a.hp>b.hp?0:1
 if(tutorial())S.winner=a.right>=3?0:1
 if(raceWinner!==undefined)S.winner=raceWinner
 S.losses=S.opponent?.advanced!==undefined&&S.winner===1?S.losses+1:0
 award()
}
function tick(dt){
 if(S.paused||!['play','count'].includes(S.phase))return
 if(S.finishing){
  if(S.film)evolve(dt)
  else war(dt)
  if(!S.film&&!S.committed?.some(Boolean))finish()
  return
 }
 if(S.phase==='play'){
  fire(0);fire(1)
  if(S.film||!S.committed?.some(Boolean))evolve(dt)
 }
 S.time+=dt
 let [a,b]=S.p
 if(S.phase==='count'){if(S.time<0)return;S.phase='play';S.time=0;deal(0);deal(1,S.sync?a.q:null)}
 const cap=S.rules.round*1000, end=cap&&S.time>=cap
 let deadline=S.rules.seconds*1000
 const target=S.solo&&S.opponent.race
 if(target&&a.right>=target)return finish(0)
 if(S.solo&&!tutorial()&&!b.waiting){
  if(!b.q.bot)b.q.bot=b.q.start+b.q.t*rand(S.opponent.pace-90,S.opponent.pace+90)
  if(S.time>=b.q.bot&&(S.rules.seconds||b.count<a.count)){
   answer(1,b.q.id,Math.random()<S.opponent.miss?-1:b.q.choices.indexOf(b.q.v))

  }
 }
 if(target&&b.right>=target)return finish(1)
 if(deadline)S.p.forEach((p,i)=>{
  if(!p.waiting&&S.time-p.q.start>=deadline&&!(i&&S.solo))answer(i,p.q.id,-1)
 })
 if(tutorial()){
  if(a.right>=3||end)return finish()
  if(a.waiting&&S.time>=a.next)deal(0)
  return
 }
 if(S.sync){
  // Resolve the same question once, after both submit. An unfinished pair cannot grant a last-second hit.
  if(a.waiting&&b.waiting&&!a.last.done){
   for(const [i,p] of S.p.entries()){
    const l=p.last,other=S.p[1-i].last
    l.done=true
    l.first=l.ok&&other.ok&&other.at-l.at>200
    if(l.ok)strike(i,roundNum(p.q.t*multiplier(i)),l.first?.4:0)
   }
  }
  if(a.waiting&&b.waiting&&S.time-Math.max(a.last.at,b.last.at)>850){deal(0);deal(1,a.q)}
 }else S.p.forEach((p,i)=>{if(p.waiting&&S.time>=p.next)deal(i)})
 if(!S.film)war(dt)
 if(end||!a.hp||!b.hp){
  if(S.film?.ult||S.committed?.some(Boolean))S.finishing=true
  else finish()
 }
}
function command(i,m){
 let p=S.p[i]

 if(m.type==='challenge'&&!i){
  chooseChallenge(m.kind)
  if(S.phase==='lobby'&&!p.ready&&S.challenge==='random'&&m.kind==='random'&&Number.isInteger(m.stage)&&m.stage>0&&m.stage<=frontier())S.stage=m.stage
  return
 }
 if(m.type==='restore'&&i===0&&S.phase==='lobby'&&!S.p[0].ready){
  const n=readProgress(m.code)
  if(n!==null&&n>cleared){keepProgress(n);selectStage(frontier())}
  return
 }
 if(m.type==='cycle'&&S.phase==='lobby'&&[1,-1].includes(m.step)){
  const available=ownedBy(i)
  p.pet=available[(available.indexOf(p.pet)+m.step+available.length)%available.length]
  p.ready=false
  return
 }
 if(m.type==='ready'&&S.phase==='lobby'){p.ready=true;return}
 if(m.type==='config'&&S.phase==='lobby'){
  if(i===0&&['g','bank','style'].some(k=>Number.isInteger(m[k]))){
   sharedCourse(m.g??p.g,m.bank??(m.g!==undefined?0:p.bank),m.style??p.style)
  }
  if(typeof m.petReceipt==='string'&&/^[a-f0-9]{24}$/.test(m.petReceipt))p.petReceipt=m.petReceipt
  if(Number.isInteger(m.pet)&&m.pet>=0&&ownedBy(i).includes(m.pet))p.pet=m.pet
  p.ready=false
 }else if(m.type==='rules'&&i===0&&S.phase==='lobby'&&m.rules){
  saveRules(m.rules)
 }else if(m.type==='answer')answer(i,m.id,m.k)
 else if(m.type==='stage'&&S.phase==='lobby'&&i===0&&S.solo)selectStage((S.stage+1)%(frontier()+1))
 else if(m.type==='page'&&S.phase==='over'&&Math.abs(m.delta)===1)turnPage(+m.delta)
 else if(m.type==='continue'&&S.phase==='over'&&S.solo&&i===0)continueSolo()
 else if(m.type==='again'&&S.phase==='over')reset(true)
 else if(m.type==='pause'&&S.phase==='play')S.manual=typeof m.paused==='boolean'?m.paused:!S.manual

}
function saveRules(v){
 if(!times.includes(v.seconds)||!rounds.includes(v.round))return
 settings={castle:castleOptions.includes(v.castle)?v.castle:0,rate:rates.includes(v.rate)?v.rate:80,parent:[1,2].includes(v.parent)?v.parent:0,seconds:v.seconds,round:v.round,indicator:!!v.indicator,sound:!!v.sound,music:v.music!==false,retry:v.retry!==false}
 if(S.phase==='lobby'&&(S.rules.castle!==settings.castle||S.rules.parent!==settings.parent||S.rules.rate!==settings.rate))S.p.forEach(p=>p.ready=false)
 S.rules={...settings}
 try{localStorage.setItem('summonerRules3',JSON.stringify(settings))}catch{}
}
function pages(){return Math.max(1,...S.p.map((p,i)=>S.solo&&i?0:Math.ceil(p.wrong.length/3)))}
function turnPage(delta){S.page=Math.max(0,Math.min(pages()-1,(S.page||0)+delta))}
function view(i){
 let p=S.p[i],q=p.q,show=p.waiting&&(!S.sync||S.p[1-i].waiting)
 const lib=S.phase==='lobby'?{rev:catalogRev,names:own.map(b=>({name:b.name,grade:b.grade})),...(i?{}:{receipt,library,delivery,openId})}:{}
 return {...lib,lobbyReceipt:i?undefined:S.lobbyReceipt,challenge:S.challenge,wave:S.wave,roundId:S.roundId,reviewCount:i?0:reviewPool().length,cleared,saveFailed,reward:S.reward,page:S.page||0,pages:pages(),rules:S.rules,phase:S.phase,sync:S.sync,time:S.time,winner:S.winner,pairing:!!S.pairing,paused:S.paused,msg:S.msg,solo:S.solo,stage:S.stage,
 p:{g:p.g,bank:p.bank,style:p.style,pet:p.pet,petReceipt:S.phase==='lobby'?p.petReceipt:undefined,ready:p.ready,advance:p.advance,pending:p.pending,form:p.form,
 sleep:p.sleep,waiting:p.waiting,hit:p.hit,count:p.count,right:p.right,last:show?p.last:null,q:q&&{id:q.id,retry:q.retry,v:show?q.v:undefined}}}
}
