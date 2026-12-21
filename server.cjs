const http=require('http'),os=require('os'),fs=require('fs'),crypto=require('crypto'),cp=require('child_process')
const key=()=>crypto.randomBytes(12).toString('hex')
const host=key(),seats=[key(),key()],states=[null,null],seen=[0,0],ids=['','']
let queue=[],last=0
const ips=Object.values(os.networkInterfaces()).flat().filter(n=>n.family==='IPv4'&&!n.internal&&/^(192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/.test(n.address)).map(n=>n.address).sort((a,b)=>+b.startsWith('192.')-+a.startsWith('192.'))
if(!ips.length)ips.push('127.0.0.1')
const server=http.createServer((req,res)=>{
 const path=req.url.split('?')[0].slice(1)||'index.html'
 const send=(data,type='application/json',status=200)=>{res.writeHead(status,{'Content-Type':type,'Cache-Control':'no-store','Referrer-Policy':'no-referrer'});res.end(data)}
 if(req.method==='GET'&&/^[\w-]+\.(html|js|css|png|wav)$/.test(path)){
  return fs.readFile(__dirname+'/web/'+path,(e,d)=>e?send('','text/plain',404):send(d,({'html':'text/html','js':'application/javascript','css':'text/css','png':'image/png','wav':'audio/wav'})[path.split('.')[1]]))
 }
 if(req.method!=='POST'||!req.headers['x-game'])return send('','text/plain',403)
 let body='';req.on('data',d=>{body+=d;if(body.length>500000)req.destroy()})
 req.on('end',()=>{try{
  const v=JSON.parse(body),now=Date.now(),i=seats.indexOf(path)
  if(path===host){
   last=now;states[0]=v[0];states[1]=v[1]
   send(JSON.stringify({ips,seats,online:seen.map(t=>now-t<4500),queue}));queue=[]
  }else if(i>=0){
   seen[i]=now
   if(v.id&&v.id!==ids[i]&&v.m&&queue.length<50){ids[i]=v.id;queue.push([i,v.m])}
   send(JSON.stringify(now-last<4000?states[i]:null))
  }else send('','text/plain',403)
 }catch{send('','text/plain',400)}})
})
server.on('error',e=>{if(e.code==='EADDRINUSE')server.listen(0,'0.0.0.0');else throw e})
server.listen(Number(process.env.PORT||8765),'0.0.0.0',()=>{
 const url='http://127.0.0.1:'+server.address().port+'/#'+host
 console.log('电视主屏 / TV screen: '+url)
 if(!process.env.NO_OPEN)cp.spawn('cmd.exe',['/c','start','',url],{windowsHide:true})
})
