import crypto from 'node:crypto';

export function createTelegram(db,{fetchImpl=fetch,clock=()=>new Date()}={}){
 db.exec('CREATE TABLE IF NOT EXISTS telegram_config(id INTEGER PRIMARY KEY,body TEXT)');
 const load=()=>{const r=db.prepare('SELECT body FROM telegram_config WHERE id=1').get();return r?JSON.parse(r.body):{};};
 const save=c=>db.prepare('INSERT OR REPLACE INTO telegram_config VALUES(1,?)').run(JSON.stringify(c));
 async function api(token,method,body={}){
  let response,data;
  try{response=await fetchImpl('https://api.telegram.org/bot'+token+'/'+method,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(12000)});data=await response.json();}catch{throw Error('Telegram could not be reached. Check your internet connection.');}
  if(!response.ok||!data.ok)throw Error('Telegram rejected '+method+' (code '+(data.error_code||response.status)+'). Check the bot token, chat connection, and whether the bot is blocked.');
  return data.result;
 }
 function status(){const c=load(),pairing=!!c.pairCode&&clock().getTime()<c.pairExpires;return {configured:!!c.token,connected:!!c.chatId,username:c.username||null,recipient:c.recipient||null,pairing,pairLink:pairing?'https://t.me/'+c.username+'?start='+c.pairCode:null,pairCommand:pairing?'/start '+c.pairCode:null};}
 async function setup(raw){const token=String(raw||'').trim();if(!/^\d+:[A-Za-z0-9_-]{20,}$/.test(token))throw Error('Paste the bot token from BotFather.');const me=await api(token,'getMe');if(!me.is_bot||!me.username||!/^\w+$/.test(me.username))throw Error('Telegram did not identify a valid bot.');save({token,username:me.username,pairCode:crypto.randomBytes(18).toString('hex'),pairExpires:clock().getTime()+900000});return status();}
 async function pair(){const c=load();if(!c.pairCode||clock().getTime()>c.pairExpires)throw Error('Connection link expired. Save the token again to create a new link.');const updates=await api(c.token,'getUpdates',{timeout:0,limit:100,allowed_updates:['message']});const matches=updates.map(u=>u.message).filter(m=>m?.chat?.type==='private'&&m.text==='/start '+c.pairCode&&m.date*1000>=c.pairExpires-900000);const ids=new Set(matches.map(m=>String(m.chat.id)));if(ids.size!==1)throw Error('Open the connection link in Telegram and tap Start first. No unique matching private chat found.');const m=matches.at(-1);save({...c,chatId:String(m.chat.id),recipient:m.chat.first_name||m.chat.username||'Your private chat',pairCode:null,pairExpires:null});return status();}
 async function send(payload){const c=load();if(!c.token||!c.chatId)throw Error('Connect your Telegram bot and private chat first.');const result=await api(c.token,'sendMessage',{chat_id:c.chatId,text:(payload.title+'\n\n'+payload.message).slice(0,4096),disable_notification:false,...(payload.click?{reply_markup:{inline_keyboard:[[{text:'Open listing',url:payload.click}]]}}:{})});if(!result?.message_id)throw Error('Telegram did not return a message ID.');return String(result.message_id);}
 return {status,setup,pair,send};
}
