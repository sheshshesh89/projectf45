
const $=s=>document.querySelector(s),icon=d=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+d+'"/></svg>',pen=icon('M4 16L17 3l4 4L8 20l-5 1zM14 6l4 4')
$('#cloud').innerHTML=icon('M7 19H6a5 5 0 0 1-1-10A7 7 0 0 1 18 8a5.5 5.5 0 0 1 0 11H7M9 13l2 2 4-4')
const data=JSON.parse(localStorage.getItem('p45')||'{}')
const iso=d=>d.toLocaleDateString('sv-SE'),dt=s=>new Date(s+'T12:00:00'),add=(s,n)=>{let d=dt(s);d.setDate(d.getDate()+n);return iso(d)}
let today=iso(new Date()),day=today
const names={sport:'training',jan:'lifeWithJan',alcohol:'Fit at 45',money:'Financial Freedom',music:'Personal Growth',calm:'Peace of Mind',work:'CEO Mode'}
const choices={sport:['F45','Trekking','Otra','Descanso'],jan:['Sí, disfrutamos un momento juntos','Fue un día normal y tranquilo','Estuve demasiado absorbido por otras cosas','Necesito reconectar'],mood:['Agotado','Inquieto','Neutral','Tranquilo','Feliz']}
function value(k,i){return choices[k]?choices[k][i]:(k==='alcohol'||k==='money')?i===0:i===1}
const get=()=>(data[day]??={}),section=(name,extra='')=>'<section><h2>'+name+'</h2>'+extra+'</section>',card=x=>'<article>'+x+'</article>'
const group=(key,labels,kind='chips')=>'<div class="'+kind+'">'+labels.map((s,i)=>'<button type=button data-key="'+key+'" data-i="'+i+'">'+s+'</button>').join('')+'</div>'
const binary=(k,t)=>card('<div class=line><h3>'+t+'</h3><button aria-label="No" data-key="'+k+'" data-i="0">×</button><button aria-label="Sí" data-key="'+k+'" data-i="1">✓</button></div>')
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
function render(){
 $('#body').innerHTML=section('Fit at 45','<div class=row><span class=dial></span><span id=progress></span></div>')+
 card('<div class=metrics>'+metric('weight','Peso','M4 7Q12 0 20 7v12q0 2-2 2H6q-2 0-2-2zM9 10a3 3 0 1 0 6 0a3 3 0 1 0-6 0M12 10l1-2')+metric('whoop','WHOOP','M2 12h5l4-9 4 18 3-9h4')+'</div>'+scale('energy','Energía','M14 2L4 14h7l-1 8 10-12h-7z'))+
 card('<h3>¿Entrenaste hoy?</h3>'+group('sport',['F45','Trekking','Otra','Descanso']))+binary('alcohol','¿Tomaste alcohol?')+note('food','¿Qué comiste?','Desayuno, comida y cena…')+
 section('Peace of Mind')+card('<h3>¿Cómo te sentiste hoy?</h3>'+group('mood',['Agotado','Inquieto','Neutral','Tranquilo','Feliz'],'options'))+card(scale('anxiety','Ansiedad','M2 12q5-15 10 0t10 0'))+binary('calm','¿Tuviste un momento de calma?')+
 section('Life with Jan '+icon('M12 21L3 12C-3 4 7-1 12 6C17-1 27 4 21 12z'))+card('<h3>¿Hoy estuve presente para Jan y nuestra familia?</h3>'+group('jan',['Sí, disfrutamos un momento juntos','Fue un día normal y tranquilo','Estuve demasiado absorbido por otras cosas','Necesito reconectar'],'options'))+
 financeSection()+((dt(day).getDay()===0)?'':section('CEO Mode')+binary('work','¿Cerraste el trabajo a tu hora?'))+section('Personal Growth')+binary('music','¿Disfrutaste música o lectura?')+
 section('Mi día')+note('win','¿Qué disfrutaste hoy?','Un momento para recordar…')+note('release','¿Qué puedes soltar esta noche?','Escribe aquí…')
 document.querySelectorAll('input,textarea').forEach(e=>{e.value=data[day]?.[e.name]??(e.type==='range'?5:'');if(e.inputMode==='decimal'){let unit=e.name==='weight'?' kg':'%';e.onfocus=()=>e.value=data[day]?.[e.name]||'';e.onblur=()=>e.value=data[day]?.[e.name]?data[day]?.[e.name]+unit:'';e.onblur()}})
 paint()
}
function paint(){
 const d=data[day]||{}
 document.querySelectorAll('[data-key]').forEach(e=>{let active=d[names[e.dataset.key]||e.dataset.key]===value(e.dataset.key,+e.dataset.i);e.classList.toggle('yes',active);e.setAttribute('aria-pressed',active)})
 document.querySelectorAll('[data-day]').forEach(e=>{e.classList.toggle('on',e.dataset.day===day);e.classList.toggle('done',!!data[e.dataset.day]?.closed)})
 document.querySelectorAll('input[type=range]').forEach(e=>{let n=d[e.name];$('#'+e.name).textContent=n?n+'/10':'—';e.style.setProperty('--v',n?(n-1)/9*100+'%':'0%')})
 let n=Array.from({length:7},(_,i)=>data[add(day,i-(dt(day).getDay()+6)%7)]?.training==='F45').filter(Boolean).length
 $('#progress').textContent=n+'/3 F45';$('.dial').style.setProperty('--v',Math.min(100,n/3*100)+'%')
 $('#finish').textContent=d.closed?'Día cerrado ✓':'Cerrar mi día';$('#finish').disabled=!!d.closed
}
document.onclick=e=>{let b=e.target.closest('button');if(!b)return;let {key,i,day:s}=b.dataset;if(s){day=s;$('#date').textContent=dt(day).toLocaleDateString('es-MX',{dateStyle:'long'});$('#next').disabled=day===today;render();return}
if(key){const k=names[key]||key,v=value(key,+i);if(get()[k]===v)delete get()[k];else get()[k]=v}
else if(b.id==='finish')get().closed=true;else return
paint();save()}
document.oninput=e=>{let f=e.target;get()[f.name]=f.inputMode==='decimal'?f.value.replace(',','.').replace(/[^0-9.]/g,''):f.value;paint();save()}

$('#export').onclick=()=>{let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));a.download='Project45-'+today+'.json';a.click()}
change(today)

function financeSection(){
 const question=(key,label)=>'<div role="group" class="line" aria-label="'+label+'"><h3>'+label+'</h3><button data-key="'+key+'" data-i="0">No</button><button data-key="'+key+'" data-i="1">Sí</button></div>'
 let reminders=[]
 if(day>='2027-01-02'&&day<='2027-12-31'){
 const d=dt(day)
 if(d.getDay()===5)reminders.push('Viernes · Capturas de Amex personal, Amex casa y Plata.')
 if(d.getDate()===15||dt(add(day,1)).getDate()===1)reminders.push('Cierre quincenal · Revisa tu hoja de finanzas.')
 }
 return '<div class="finance">'+section('Financial Freedom')+card(
 question('money','¿Compré por impulso?')+
 question('delivery','¿Pedí delivery?')+
 question('financialCommitments','¿Respeté mis compromisos?'))+
 reminders.map(t=>'<p>'+t+'</p>').join('')+'</div>'
}
