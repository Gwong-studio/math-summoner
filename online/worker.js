// Each page load gets a random host key. Its digest identifies the room;
// the two QR codes carry different seat keys and never reveal the host key.
const reject=status=>new Response(null,{status})
export default {
 async fetch(request,env){
  const url=new URL(request.url)
  if(url.pathname!=='/socket')return reject(404)
  if(request.headers.get('Origin')!==url.origin||request.headers.get('Upgrade')?.toLowerCase()!=='websocket')return reject(403)
  const protocol=request.headers.get('Sec-WebSocket-Protocol')||''
  const match=/^summoner,\s*(host|pad)\.([a-f0-9]{32})\.([a-f0-9]{32}|[01])\.([a-f0-9]{32})$/.exec(protocol)
  if(!match)return reject(400)
  const [,kind,key,first,second]=match
  const host=kind==='host'
  if(host!==(first.length===32)||host&&(key===first||key===second||first===second))return reject(400)
  let room=key
  if(host){
   const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(key))
   room=Array.from(new Uint8Array(digest,0,16),b=>b.toString(16).padStart(2,'0')).join('')
  }
  const headers=new Headers({Upgrade:'websocket',room,role:host?'host':first,proof:host?first+'.'+second:second})
  return env.ROOMS.get(env.ROOMS.idFromName(room)).fetch('https://room.internal/',{headers})
 }
}

// Only active socket attachments hold the seat keys. No room database or game history.
export class Room {
 constructor(ctx){
  this.ctx=ctx
  ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping','pong'))
 }
 peer(role){return this.ctx.getWebSockets(role).find(ws=>ws.readyState===1)}
 fetch(request){
  const role=request.headers.get('role'),proof=request.headers.get('proof')
  const host=this.peer('host')
  const pair=new WebSocketPair(),client=pair[0],socket=pair[1]
  const response=new Response(null,{status:101,webSocket:client,headers:{'Sec-WebSocket-Protocol':'summoner'}})
  if(role!=='host'&&(!host||host.deserializeAttachment().proof.split('.')[+role]!==proof)){
   socket.accept()
   socket.close(4004,'Rescan')
   return response
  }
  const old=this.peer(role)
  if(old)old.close(4001,'Replaced')
  this.ctx.acceptWebSocket(socket,[role])
  socket.serializeAttachment({role,proof,start:Date.now(),count:0})
  if(role==='host'){
   socket.send('room:'+request.headers.get('room'))
   for(const i of ['0','1'])if(this.peer(i))socket.send('join:'+i)
  }else host.send('join:'+role)
  return response
 }
 webSocketMessage(socket,data){
  const meta=socket.deserializeAttachment()
  if(socket.readyState!==1)return
  const now=Date.now()
  if(now-meta.start>=1000){meta.count=0;meta.start=now}
  if(typeof data!=='string'||data.length>300000||++meta.count>64){socket.close(4008,'Limit');return}
  socket.serializeAttachment(meta)
  if(meta.role==='host'){
   if(!/^[01]\{/.test(data))return
   this.peer(data[0])?.send(data.slice(1))
  }else{
   const host=this.peer('host')
   if(!host){socket.close(4004,'Rescan');return}
   if(data==='alive'||data.startsWith('{'))host.send(meta.role+data)
  }
 }
 disconnected(socket){
  const {role}=socket.deserializeAttachment()
  if(this.ctx.getWebSockets(role).some(s=>s!==socket&&s.readyState===1))return
  if(role==='host'){
   for(const s of this.ctx.getWebSockets())if(s!==socket&&s.readyState===1)s.close(4004,'Host disconnected')
  }else this.peer('host')?.send('left:'+role)
 }
 webSocketClose(socket,code,reason){socket.close(1000);this.disconnected(socket)}
 webSocketError(socket){this.disconnected(socket)}
}
