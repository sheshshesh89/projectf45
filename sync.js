const url='https://sheets.googleapis.com/v4/spreadsheets/1lTXcyY-4WGOaNHRTBZJXtKFhosB1DOSWYzpKMiOU0fA/values/Historial!A:G'
const base=JSON.parse(localStorage.getItem('p45base')||'{}')
let token='',running=false,retry=false,timer,expire,auth,revision=0
const clean=o=>JSON.stringify(o,Object.keys(o).sort())
function status(s,ok=false){
 $('#status').textContent=$('#bottom').textContent=s
 $('#cloud').classList.toggle('ok',ok)
 $('#connect').textContent=token?'Sincronizar':'Conectar Google'
 $('#cloud').title=$('#cloud').ariaLabel=$('#connect').textContent
}
function store(){
 localStorage.setItem('p45',JSON.stringify(data))
 localStorage.setItem('p45base',JSON.stringify(base))
}
function save(){
 revision++
 try{store()}catch{status('Sin espacio local. Exporta tu historial.');return}
 status(token?'Guardando…':'Solo local · Conecta Google')
 clearTimeout(timer);if(token)timer=setTimeout(sync,1100)
}
function disconnect(){token='';status('Solo local · Reconecta Google')}
async function sheets(rows){
 const r=await fetch(url+(rows?':append?valueInputOption=RAW&insertDataOption=INSERT_ROWS':''),{method:rows?'POST':'GET',cache:'no-store',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:rows?JSON.stringify({values:rows}):undefined,signal:AbortSignal.timeout(20000)})
 if(r.status===401)disconnect()
 if(!r.ok)throw Error(r.status===403?'Revisa los permisos de Wire':'Sheets sin confirmar')
 return r.json()
}
async function read(){
 const {values}=await sheets()
 if(values?.[0]?.[6]!=='Registro JSON')throw Error('Revisa Historial')
 const out={}
 for(const row of values.slice(1)){
 if(!row.length)continue
 const o=JSON.parse(row[6])
 if(!/^\d{4}-\d\d-\d\d$/.test(row[0])||!o||typeof o!=='object'||Array.isArray(o)||Object.values(o).some(x=>!['number','string','boolean'].includes(typeof x)))throw Error('Registro inválido')
 out[row[0]]=clean(o)
 }
 return out
}
function conflict(s,l,c){
 $('#conflict').hidden=false
 $('#conflict p').textContent='Dos versiones del '+s+'. Elige cuál conservar.'
 $('#theirs').hidden=!c
 function resolve(useCloud){
 if(clean(data[s])!==l)return sync()
 localStorage.setItem('p45backup-'+s+'-'+Date.now(),l)
 if(useCloud)data[s]=JSON.parse(c)
 base[s]=c;$('#conflict').hidden=true;render();save()
 }
 $('#mine').onclick=()=>resolve(false);$('#theirs').onclick=()=>resolve(true)
}
async function sync(){
 if(!token)return
 if(running){retry=true;return}
 running=true;const rev=revision
 status('Sincronizando…')
 try{
 const cloud=await read(),pending=[],conflicts=[]
 let redraw=false
 $('#conflict').hidden=true
 for(const s of new Set([...Object.keys(cloud),...Object.keys(data)])){
 if(!/^\d{4}-\d\d-\d\d$/.test(s))continue
 const l=data[s]&&clean(data[s]),c=cloud[s]
 if(l===c){base[s]=c;continue}
 if(c&&(!l||l===base[s])){
 if(s===day&&$('main').contains(document.activeElement)&&document.activeElement.matches('textarea,input')){status('Actualización pendiente');document.activeElement.addEventListener('blur',sync,{once:true});return}
 data[s]=JSON.parse(c);base[s]=c;if(s===day)redraw=true
 }else if(c!==base[s])conflicts.push([s,l,c])
 else if(l){let d=data[s];pending.push([s,new Date().toISOString(),d.win||'',d.release||'',d.training||'',d.energy||'',l])}
 }
 store();if(redraw)render();else paint()
 if(conflicts.length)conflict(...conflicts[0])
 if(pending.length){
 await sheets(pending)
 const check=await read()
 for(const row of pending){
 if(check[row[0]]!==row[6])throw Error('Revisa las versiones')
 base[row[0]]=row[6]
 }
 store()
 }
 if(rev!==revision)retry=true
 else if(conflicts.length)status('Versiones pendientes')
 else status('✓ Sheets verificado',true)
 }catch(e){status('Sin confirmar · '+e.message)}
 finally{running=false;if(retry){retry=false;clearTimeout(timer);timer=setTimeout(sync,1100)}}
}
function connect(){if(token)sync();else if(auth)auth.requestAccessToken({prompt:'select_account'});else status('Revisa Google y GOOGLE_CLIENT_ID')}
$('#connect').onclick=$('#cloud').onclick=connect
window.addEventListener('online',sync)
document.addEventListener('visibilitychange',()=>{if(!document.hidden){if(iso(new Date())!==today&&day===today)change(iso(new Date()));sync()}})
window.addEventListener('load',async()=>{
 try{
 const {clientId}=await (await fetch('/api/config',{cache:'no-store'})).json()
 if(!clientId)throw Error()
 auth=google.accounts.oauth2.initTokenClient({client_id:clientId,scope:'https://www.googleapis.com/auth/spreadsheets',callback:r=>{
 if(!r.access_token)return disconnect()
 token=r.access_token;clearTimeout(expire);expire=setTimeout(disconnect,Math.max(1,r.expires_in-30)*1000);sync()
 },error_callback:disconnect})
 status('Solo local · Wire')
 }catch{status('Solo local · Revisa Google y Vercel')}
})
