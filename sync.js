const baseURL='https://sheets.googleapis.com/v4/spreadsheets/1lTXcyY-4WGOaNHRTBZJXtKFhosB1DOSWYzpKMiOU0fA/values/Historial!A:G'
const state=t=>{$('#status').textContent=t;$('#endStatus').textContent=t}
let conflictChoice=null
let token='',busy=false,again=false,timer,expiry
const baseline=JSON.parse(localStorage.p45base||'{}')
const clean=d=>JSON.stringify(d,Object.keys(d).sort())
function disconnect(){
 token='';$('#connect').hidden=false;$('#sync').hidden=true
 state('Solo local · Reconecta Google para sincronizar.')
}
async function sheets(row){
 const r=await fetch(baseURL+(row?':append?valueInputOption=RAW&insertDataOption=INSERT_ROWS':''),{
 method:row?'POST':'GET',cache:'no-store',signal:AbortSignal.timeout(20000),
 headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},
 body:row?JSON.stringify({values:[row]}):undefined})
 if(r.status===401){disconnect();throw Error('Reconecta Google.')}
 if(!r.ok)throw Error(r.status===403?'Verifica la cuenta de Wire y los permisos.':'Sheets no disponible.')
 return r.json()
}
async function read(){
 const {values}=await sheets()
 if(values?.[0]?.[6]!=='Registro JSON')throw Error('Revisa la pestaña Historial.')
 const result={}
 for(const row of values.slice(1)){
 if(!row.length)continue
 if(!/^\d{4}-\d\d-\d\d$/.test(row[0]))throw Error('Fecha inválida en Historial.')
 const d=JSON.parse(row[6])
 if(!d||typeof d!=='object'||Array.isArray(d)||Object.values(d).some(x=>!['string','number','boolean'].includes(typeof x)))throw Error('Revisa el registro '+row[0])
 result[row[0]]=clean(d)
 }
 return result
}
function queueSync(){
 clearTimeout(timer)
 state(token?'Guardando…':'Solo local · Conecta Google para subir tus cambios.')
 if(token)timer=setTimeout(sync,950)
}
async function sync(){
 if(!token)return
 if(busy){again=true;return}

 busy=true;$("#conflict").hidden=true;state('Sincronizando…')
 try{
 const remote=await read()
 let pending=0,uploads=[]
 for(const day of new Set([...Object.keys(remote),...Object.keys(db)])){
 if(!/^\d{4}-\d\d-\d\d$/.test(day))continue
 const local=db[day]&&clean(db[day]),cloud=remote[day],last=baseline[day]
 if(local===cloud){baseline[day]=cloud;continue}
 if(cloud&&(!local||local===last)){
 db[day]=JSON.parse(cloud);baseline[day]=cloud;continue
 }
 if(cloud!==last){
 const answer=conflictChoice?.day===day&&conflictChoice.cloud===cloud?conflictChoice.answer:null
 if(!answer){
 if(!pending){
 $('#conflict').hidden=false
 $('#issue').textContent='Hay dos versiones del '+day+'. Elige cuál conservar como actual.'
 const choose=answer=>{conflictChoice={day,cloud,answer};$('#conflict').hidden=true;sync()}
 $('#local').onclick=()=>choose('LOCAL')
 $('#remote').hidden=!cloud
 $('#remote').onclick=()=>choose('SHEETS')
 }
 pending++;continue
 }
 conflictChoice=null
 if(answer==='SHEETS'&&cloud){localStorage['p45backup-'+day+'-'+Date.now()]=local;db[day]=JSON.parse(cloud);baseline[day]=cloud;continue}
 if(answer!=='LOCAL'){pending++;continue}
 }
 if(local)uploads.push([day,local])
 }
 persist()
 for(const [day,local] of uploads){
 const d=JSON.parse(local)
 if(clean(db[day])!==local){again=true;continue}
 const latest=await read()
 if(latest[day]!==remote[day]){again=true;continue}
 await sheets([day,new Date().toISOString(),d.win||'',d.release||'',d.training||'',d.energy||'',local])
 const confirmed=await read()
 if(confirmed[day]!==local)throw Error('Revisa las versiones del '+day)
 baseline[day]=local;persist()
 }
 if(!again)state(pending?'Hay días pendientes de resolver. Pulsa Sincronizar.':'✓ Sheets verificado · '+new Date().toLocaleTimeString('es-MX'))
 }catch(e){state('Sin confirmar · '+(e instanceof SyntaxError?'Revisa el formato de Historial.':e.message)+' Reintenta la sincronización.')}
 finally{busy=false;if(again){again=false;queueSync()}}
}
function persist(){localStorage.p45=JSON.stringify(db);localStorage.p45base=JSON.stringify(baseline);show(selected)}

$('#sync').onclick=sync
window.addEventListener('online',sync)
document.addEventListener('visibilitychange',()=>{if(!document.hidden)sync()})
window.addEventListener('load',async()=>{
 try{
 const {clientId}=await (await fetch('/api/config',{cache:'no-store'})).json()
 if(!clientId)throw Error()
 const auth=google.accounts.oauth2.initTokenClient({client_id:clientId,scope:'https://www.googleapis.com/auth/spreadsheets',
 callback:r=>{
 if(!r.access_token)return disconnect()
 token=r.access_token;clearTimeout(expiry);expiry=setTimeout(disconnect,Math.max(1,r.expires_in-30)*1000)
 $('#connect').hidden=true;$('#sync').hidden=false;sync()
 },error_callback:disconnect})
 $('#connect').disabled=false
 $('#connect').onclick=()=>auth.requestAccessToken({prompt:'select_account'})
 state('Conecta tu cuenta de Wire para cargar Sheets y subir los registros locales.')
 }catch{state('Solo local · Falta configurar Google en Vercel o cargar el inicio de sesión.')}
})
