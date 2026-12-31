
const $=s=>document.querySelector(s),icon=d=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+d+'"/></svg>',pen=icon('M4 16L17 3l4 4L8 20l-5 1zM14 6l4 4')
$('#cloud').innerHTML=icon('M7 19H6a5 5 0 0 1-1-10A7 7 0 0 1 18 8a5.5 5.5 0 0 1 0 11H7M9 13l2 2 4-4')
const data=JSON.parse(localStorage.getItem('p45')||'{}')
const iso=d=>d.toLocaleDateString('sv-SE',{timeZone:'America/Mexico_City'}),dt=s=>new Date(s+'T12:00:00-06:00'),add=(s,n)=>{let d=dt(s);d.setDate(d.getDate()+n);return iso(d)}
let today=iso(new Date()),day=today
const names={sport:'training',jan:'lifeWithJan',alcohol:'Fit at 45',money:'Financial Freedom',music:'Personal Growth',calm:'Peace of Mind',work:'CEO Mode'}
const choices={kitchenClean:['Sí','No','No cociné'],sport:['F45','Trekking','Otra','Descanso'],jan:['Sí, disfrutamos un momento juntos','Fue un día normal y tranquilo','Estuve demasiado absorbido por otras cosas','Necesito reconectar'],mood:['Agotado','Inquieto','Neutral','Tranquilo','Feliz']}
function value(k,i){return choices[k]?choices[k][i]:(k==='alcohol'||k==='money')?i===0:i===1}
const get=()=>(data[day]??={}),section=(name,extra='')=>'<section><h2>'+name+'</h2>'+extra+'</section>',card=x=>'<article>'+x+'</article>'
const group=(key,labels,kind='chips')=>'<div class="'+kind+'">'+labels.map((s,i)=>'<button type=button data-key="'+key+'" data-i="'+i+'">'+s+'</button>').join('')+'</div>'
const binary=(k,t)=>card('<div class=line><h3>'+t+'</h3><button aria-label="No" data-key="'+k+'" data-i="0">No</button><button aria-label="Sí" data-key="'+k+'" data-i="1">Sí</button></div>')
const scale=(k,t,symbol)=>'<label><span class=row><span class="row left">'+icon(symbol)+t+'</span><output id="'+k+'"></output></span><input type=range name="'+k+'" min=1 max=10 aria-label="'+t+'"></label>'
const note=(k,t,h)=>card('<label><span class="row left">'+pen+t+'</span><textarea rows=2 name="'+k+'" placeholder="'+h+'"></textarea></label>')
const metric=(k,t,d)=>'<label>'+icon(d)+'<span><small>'+t+'</small><input type=text inputmode=decimal placeholder="—" name="'+k+'"></span></label>'
function calendar(){
 const start=add(day,-13)
 $('nav').innerHTML=Array.from({length:14},(_,i)=>{let s=add(start,i),d=dt(s);return '<button data-day="'+s+'">'+['Dom','Lun','Mar','Mié','Jue','Vie','Sáb'][d.getDay()]+'<strong>'+d.getDate()+'</strong><i></i></button>'}).join('')
 $('nav').scrollLeft=$('nav').scrollWidth
 $('#date').textContent=(day===today?'Hoy · ':'')+dt(day).toLocaleDateString('es-MX',{day:'numeric',month:'long',year:'numeric'})
 $('#next').disabled=day===today
 let hr=new Date().getHours(),n=Math.round((dt('2027-08-08')-dt(today))/86400000)
 $('h1').textContent=(hr<12?'Buenos días':hr<19?'Buenas tardes':'Buenas noches')+', Shesh.'
 $('header p').textContent=n>0?n+' días para tus 45':'Project 45 · 2027'
}
function change(s){today=iso(new Date());day=s>today?today:s;calendar();render()}
$('#back').onclick=()=>change(add(day,-7))
$('#next').onclick=()=>change(add(day,7))
$('#date').onclick=()=>change(iso(new Date()))
let mode=new Date().getHours()<14&&!data[today]?.checkedIn?0:1
const agenda={
'2027-01-02':'Empieza P45. Elige un disco y disfrútalo completo.',
'2027-01-03':'InBody, fotos y súper con Jan. Deja lista tu ropa para mañana.',
'2027-01-04':'F45 a las 6:00 · Kickoff de Wire a las 9:30.',
'2027-01-05':'Dale seguimiento a la clase de cocina.',
'2027-01-10':'Día de viaje. Guarda un rato para ti.',
'2027-01-14':'Regreso a casa. Date tiempo para descansar.',
'2027-01-31':'Aniversario con Jan en Puerto Escondido. Disfruten el día juntos.',
'2027-08-08':'¡Felices 45, Shesh! ¿Qué promesa te hizo sentir mejor?',
'2027-12-31':'Cierre de P45. ¿Qué quieres llevarte a tus 46?'}
function focus(){
 const w=dt(day).getDay()
 return agenda[day]||(day>'2027-01-10'&&day<'2027-01-14'?'Convención · Usa el cierre breve y protege tu descanso.':
 !w?'Domingo libre. ¿Qué te gustaría compartir con Jan?':
 day.startsWith('2027-01')&&day>='2027-01-04'&&[1,3,5].includes(w)?'Plan de hoy · F45 a las 6:00.':
 w===6?'Cocina algo con un disco de fondo.': '¿Qué espacio quieres reservar para ti hoy?')
}
function summary(){
 const start=add(day,-((dt(day).getDay()+6)%7))
 const entries=Object.keys(data).filter(s=>s<=day&&s>='2027-01-02')
 const week=entries.filter(s=>s>=start).map(s=>data[s]),month=entries.filter(s=>s.slice(0,7)===day.slice(0,7)).map(s=>data[s])
 const count=(arr,k,v=true)=>arr.filter(d=>d[k]===v).length
 const row=(t,n)=>'<div class=stat><span>'+t+'</span><b>'+n+'</b></div>'
 const ratio=(k,v=true)=>count(month,k,v)+' / '+month.filter(d=>typeof d[k]==='boolean').length
 let streak=0
 while(data[add(day,-streak)]?.['Fit at 45']===true&&add(day,-streak)>='2027-01-02')streak++
 return section('Esta semana')+card(row('F45',count(week,'training','F45')+' / 3')+row('Otras sesiones',week.filter(d=>['Otra','Trekking'].includes(d.training)).length)+row('Citas con Jan',count(week,'dateJan'))+row('Discos completos',count(week,'album')))+
 section(dt(day).toLocaleDateString('es-MX',{month:'long',year:'numeric'}))+card(row('Check-ins',count(month,'checkedIn'))+row('Días cerrados',count(month,'closed'))+row('Sin compras impulsivas',ratio('Financial Freedom'))+row('Sin delivery',ratio('delivery',false))+row('Momentos con Jan',count(month,'lifeWithJan',choices.jan[0]))+row('Momentos de calma',ratio('Peace of Mind'))+row('Sin alcohol',ratio('Fit at 45'))+'<p>Las fracciones muestran días cumplidos sobre días respondidos.</p>')+
 section('Desde el 2 de enero')+card(row('Días sin alcohol',count(entries.map(s=>data[s]),'Fit at 45'))+row('Racha confirmada',streak+' días')+'<p>Hasta la fecha seleccionada. Un día sin respuesta interrumpe la racha confirmada. Los ensayos de diciembre quedan fuera.</p>')
}
function render(){
 const d=data[day]||{},sun=dt(day).getDay()===0
 $('#tabs').innerHTML=['Inicio','Cierre','Breve','Avance'].map((t,i)=>'<button data-mode="'+i+'" aria-pressed="'+(mode===i)+'" class="'+(mode===i?'active':'')+'">'+t+'</button>').join('')
 const hero='<article class=hero><div class=accent>'+ (mode===0?'CHECK-IN · 08:30':mode===2?'DÍA PESADO · LO ESENCIAL':'CHECK-OUT · 19:00')+'</div><h2>'+(mode===0?focus():mode===2?'Con esto basta por hoy.':'¿Cómo estuvo tu día?')+'</h2><p id=intent></p></article>'
 const jan=card('<h3>¿Cómo estuvo tu tiempo con Jan?</h3>'+group('jan',choices.jan,'options'))
 const mind=card('<h3>¿Cómo te sentiste?</h3>'+group('mood',choices.mood,'options'))+card(scale('anxiety','Ansiedad','M2 12q5-15 10 0t10 0'))
 const sport=card('<h3>¿Entrenaste hoy?</h3>'+group('sport',choices.sport))+binary('alcohol','¿Tomaste alcohol?')
 const release=note('release','¿Qué puedes soltar?','Lo dejo aquí por hoy…')
 $('#body').innerHTML=mode===3?'<div id=summary></div>':hero+(mode===0?
 section('Esta mañana')+card('<div class=metrics>'+metric('weight','Peso','M4 7Q12 0 20 7v12q0 2-2 2H6q-2 0-2-2zM9 10a3 3 0 1 0 6 0a3 3 0 1 0-6 0M12 10l1-2')+metric('whoop','WHOOP','M2 12h5l4-9 4 18 3-9h4')+'</div>'+scale('energy','Energía','M14 2L4 14h7l-1 8 10-12h-7z'))+note('priority','Mi prioridad personal','Hoy voy a…')+ '<p>Peso y WHOOP son opcionales. Puedes volver a esta pestaña para editarlos.</p>':
 mode===2?mind+jan+binary('money','¿Compraste por impulso?')+sport+release:
 financeSection()+section('Life with Jan')+jan+binary('dateJan','¿Tuvieron una cita?')+
 section('Peace of Mind')+mind+binary('calm','¿Tuviste un momento de calma?')+
 section('Fit at 45')+sport+note('food','¿Qué comiste?','Desayuno, comida y cena…')+
 card('<h3 id="kitchen-question">¿Dejaste la cocina limpia después de cocinar?</h3><div role="group" aria-labelledby="kitchen-question">'+group('kitchenClean',choices.kitchenClean)+'</div>')+
 (sun?'':section('CEO Mode')+binary('work','¿Cerraste a tu hora?')+binary('delegated','¿Delegaste algo hoy?'))+
 section('Personal Growth')+binary('music','¿Disfrutaste música, cocina o lectura?')+binary('album','¿Escuchaste un disco completo?')+
 section('Mi día')+note('win','¿Qué disfrutaste?','Un momento para recordar…')+release)
 if($('#intent'))$('#intent').textContent=mode===0?'Mi recompensa es estar mejor.':d.priority||'Puedes dejar en blanco lo que no aplique.'
 document.querySelectorAll('input,textarea').forEach(e=>{e.value=data[day]?.[e.name]??(e.type==='range'?5:'');if(e.inputMode==='decimal'){let unit=e.name==='weight'?' kg':'%';e.onfocus=()=>e.value=data[day]?.[e.name]||'';e.onblur=()=>e.value=data[day]?.[e.name]?data[day]?.[e.name]+unit:'';e.onblur()}})
 paint()
}
function paint(){
 const d=data[day]||{}
 document.querySelectorAll('[data-key]').forEach(e=>{let active=d[names[e.dataset.key]||e.dataset.key]===value(e.dataset.key,+e.dataset.i);e.classList.toggle('yes',active);e.setAttribute('aria-pressed',active)})
 document.querySelectorAll('[data-day]').forEach(e=>{e.classList.toggle('on',e.dataset.day===day);e.classList.toggle('done',!!data[e.dataset.day]?.closed)})
 document.querySelectorAll('input[type=range]').forEach(e=>{let n=d[e.name];$('#'+e.name).textContent=n?n+'/10':'—';e.style.setProperty('--v',n?(n-1)/9*100+'%':'0%')})
 if(mode===3)$('#summary').innerHTML=summary()
 $('#finish').hidden=mode===3
 $('#finish').textContent=mode===0?(d.checkedIn?'Check-in listo ✓ · Ir al cierre':'Guardar check-in'):d.closed?'Día cerrado ✓':'Cerrar mi día'
 $('#finish').disabled=mode!==0&&!!d.closed
}
document.onclick=e=>{let b=e.target.closest('button');if(!b)return;let {key,i,day:s}=b.dataset;if(b.dataset.mode!=null){mode=+b.dataset.mode;render();$('#tabs').scrollIntoView();return}
if(s){day=s;$('#date').textContent=dt(day).toLocaleDateString('es-MX',{dateStyle:'long'});$('#next').disabled=day===today;render();return}
if(key){const k=names[key]||key,v=value(key,+i);if(get()[k]===v)delete get()[k];else get()[k]=v}
else if(b.id==='finish'){
 if(mode===0){if(get().checkedIn){mode=1;render();$('#tabs').scrollIntoView();return}get().checkedIn=true}
 else get().closed=true
}else return
paint();save()}
document.oninput=e=>{let f=e.target;get()[f.name]=f.inputMode==='decimal'?f.value.replace(',','.').replace(/[^0-9.]/g,''):f.value;paint();save()}

$('#export').onclick=()=>{let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));a.download='Project45-'+today+'.json';a.click()}
change(today)

function financeSection(){
 const question=(key,label)=>'<div role="group" class="line" aria-label="'+label+'"><h3>'+label+'</h3><button data-key="'+key+'" data-i="0">No</button><button data-key="'+key+'" data-i="1">Sí</button></div>'
 let reminders=[]
 if(day>='2027-01-02'&&day<='2027-12-31'){
 const d=dt(day)
 
 if(d.getDate()===15||dt(add(day,1)).getDate()===1)reminders.push('Cierre quincenal · Revisa Amex personal, Amex casa y Plata.')
 }
 return '<div class="finance">'+section('Financial Freedom')+card(
 question('money','¿Compré por impulso?')+
 question('delivery','¿Pedí delivery?')+
 question('financialCommitments','¿Respeté mis compromisos?'))+
 reminders.map(t=>'<p>'+t+'</p>').join('')+'</div>'
}
