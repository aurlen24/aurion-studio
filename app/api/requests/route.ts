import {env,waitUntil} from 'cloudflare:workers'
import {quote,validContact} from '../../../lib/model.js'
const settings=env as unknown as Record<string,string>
async function notify(db:D1Database){
 const token=settings.TELEGRAM_BOT_TOKEN,chat=settings.TELEGRAM_CHAT_ID
 if(!token||!chat)return
 const now=Date.now()
 const {results}=await db.prepare("SELECT * FROM requests WHERE status='pending' AND retry<=? ORDER BY created LIMIT 5").bind(now).all<any>()
 for(const item of results){
 const lock=await db.prepare("UPDATE requests SET retry=?, attempts=attempts+1 WHERE id=? AND status='pending' AND retry<=?").bind(now+60000*Math.min(60,2**item.attempts),item.id,now).run()
 if(!lock.meta.changes)continue
 try{
 const text=['AURION · '+item.id.slice(0,8),item.name,item.contact,item.manager,item.note,JSON.parse(item.quote).lines.map((l:any)=>l.name+' × '+l.q).join(', ')].filter(Boolean).join('\n').slice(0,4000)
 const r=await fetch('https://api.telegram.org/bot'+token+'/sendMessage',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({chat_id:chat,text})})
 if(r.ok)await db.prepare("UPDATE requests SET status='sent' WHERE id=?").bind(item.id).run()
 }catch{}
 }
}
export async function POST(req:Request){
 const fail=(status=400)=>Response.json({error:true},{status})
 if(!req.headers.get('content-type')?.startsWith('application/json')||req.headers.get('sec-fetch-site')==='cross-site')return fail(403)
 if(Number(req.headers.get('content-length'))>20000)return fail(413)
 const db=env.DB
 if(!db)return fail(503)
 let args
 try{
 const {id,name,contact,note,bag,ref}=await req.json() as any
 if(!/^[a-f0-9-]{36}$/.test(id)||![name,contact,note].every(v=>typeof v==='string')||!name.trim()||name.length>80||contact.length>150||!validContact(contact)||note.length>2000)return fail()
 const manager=new Map([['m01','Егор'],['m02','Александр'],['m03','Игорь']]).get(ref)||null
 args=[id,new Date().toISOString(),name,contact,note,manager,JSON.stringify(quote(bag))]
 }catch{return fail()}
 try{
 await db.prepare('INSERT INTO requests(id,created,name,contact,note,manager,quote) VALUES (?,?,?,?,?,?,?) ON CONFLICT(id) DO NOTHING').bind(...args).run()
 if(settings.TELEGRAM_BOT_TOKEN)waitUntil(notify(db))
 return Response.json({number:args[0].slice(0,8).toUpperCase()})
 }catch{return fail(503)}
}
