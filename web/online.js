'use strict'
// HTTP on the LAN still uses the bundled Node/TV server. ?play is for local browser tests.
const webPlay=location.protocol==='https:'||location.search==='?play'
const relay=webPlay?createRelay():null
function createRelay(){
 const controllerKey=location.hash.slice(1)
 const hostKey=choiceKey(),keys=[choiceKey(),choiceKey()]
 let socket,room='',timer,retry=0,stopped=false,lastReply=0,lastPing=0,opened=0
 const seen=[0,0],ack=['',''],previous=['','']
 function choiceKey(){
  return Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,'0')).join('')
 }
 function link(i){return location.origin+'/'+(location.search==='?play'?'?play':'')+'#'+room+'.'+i+'.'+keys[i]}
 function connected(){return socket?.readyState===1}
 function flush(){
  if(!phone||!connected()||!snap||sent||!outbox.length)return
  sent=outbox[0]
  socket.send(JSON.stringify(sent))
 }
 function publish(i){
  if(!online[i]||!connected()||socket.bufferedAmount>256000)return
  const state=view(i)
  // Controllers need an updated countdown, not a continuous stream of animation frames.
  state.time=Math.floor(state.time/250)*250
  const packet=JSON.stringify({ack:ack[i],state})
  if(packet!==previous[i]){
   socket.send(i+packet)
   previous[i]=packet
  }
 }
 function receive(data){
  lastReply=Date.now()
  if(data==='pong')return
  if(phone){
   // Treat the scanned host's display data as untrusted. Never interpret remote markup.
   const packet=JSON.parse(data,(k,v)=>{
    if(typeof v==='string'&&/<[a-z!/]/i.test(v))return v.replaceAll('<','＜')
    return v
   })
   if(!packet.state?.p||!Number.isSafeInteger(packet.state.p.q?.id??0)||!Number.isInteger(packet.state.p.pet))return
   if(outbox.length&&packet.ack===outbox[0].id){outbox.shift();sent=null}
   pad(packet.state)
   flush()
   return
  }
  if(/^room:[a-f0-9]{32}$/.test(data)){
   room=data.slice(5);lastKey='';return
  }
  if(/^(join|left):[01]$/.test(data)){
   const i=+data.slice(-1)
   online[i]=data.startsWith('join')
   seen[i]=Date.now();previous[i]=''
   publish(i);return
  }
  if(!/^[01]/.test(data))return
  const i=+data[0]
  seen[i]=Date.now()
  online[i]=true
  if(data.slice(1)==='alive'){publish(i);return}
  const {id,m}=JSON.parse(data.slice(1))
  if(typeof id!=='string'||!/^[a-z0-9]{1,24}$/.test(id)||!m||typeof m.type!=='string')return
  if(ack[i]!==id){
   receiveCommands([[i,m]])
   ack[i]=id
  }
  publish(i)
 }
 function disconnected(code){
  clearTimeout(timer)
  socket=null
  if(phone){
   sent=null
   pad(null)
   retry++
   if(code===4001||code===4008||(code===4004&&retry>=4)||retry>10){
    stopped=true
    app.innerHTML='<h2>请重新扫码</h2><p>返回主屏，扫描当前席位的二维码。</p>'
    return
   }
  }else{
   room='';online=[false,false];previous.fill('');lastKey=''
   retry++
  }
  timer=setTimeout(connect,Math.min(5000,500*2**Math.min(4,retry-1))+Math.random()*300)
 }
 function connect(){
  const protocol=phone?'pad.'+controllerKey:'host.'+hostKey+'.'+keys.join('.')
  const ws=socket=new WebSocket((location.protocol==='https:'?'wss://':'ws://')+location.host+'/socket',['summoner',protocol])
  opened=lastReply=lastPing=Date.now()
  ws.onmessage=e=>{
   if(ws!==socket)return
   retry=0
   try{receive(e.data)}catch{ws.close(4000,'Invalid message')}
  }
  ws.onclose=e=>{if(ws===socket)disconnected(e.code)}
 }
 function tickRelay(){
  if(!socket||stopped)return
  const now=Date.now()
  const idle=!phone&&!online.some(Boolean)
  if((!connected()&&now-opened>12000)||now-lastReply>(idle?40000:9000)){
   socket.close();disconnected(1006);return
  }
  if(!connected())return
  if(now-lastPing>(idle?20000:2000)){
   socket.send('ping')
   if(phone)socket.send('alive')
   lastPing=now
  }
  if(!phone)for(let i=0;i<2;i++){
   if(online[i]&&now-seen[i]>7500)online[i]=false
   publish(i)
  }
 }
 function start(){
  if(phone&&!/^#[a-f0-9]{32}\.[01]\.[a-f0-9]{32}$/.test(location.hash)){
   app.textContent=tr('请重新扫码');return
  }
  if(!phone)ips=['web']
  if(!window.WebSocket){app.textContent=tr('请使用支持 WebSocket 的浏览器');return}
  connect()
  setInterval(tickRelay,120)
  window.addEventListener('pageshow',e=>{if(e.persisted&&!stopped){socket?.close();disconnected(1006)}})
 }
 return {start,flush,link,ready:()=>!!room}
}
