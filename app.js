const $=s=>document.querySelector(s),iso=d=>d.toLocaleDateString('sv-SE'),dt=s=>new Date(s+'T12:00:00'),add=(s,n)=>{let d=dt(s);d.setDate(d.getDate()+n);return iso(d)},fmt=(s,o)=>dt(s).toLocaleDateString('es-MX',o),db=JSON.parse(localStorage.p45||'{}')
let today=iso(new Date()),selected=today
const habits=['Fit at 45','Peace of Mind','Financial Freedom','CEO Mode','Personal Growth']
const habit=(i,t)=>'<label>'+t+'<input type=checkbox name="'+habits[i]+'"></label>'
const choices=(key,arr,compact=true)=>'<div class="'+(compact?'picks':'')+'">'+arr.map(v=>'<label class=choice><input type=radio name="'+key+'" value="'+v+'">'+v+'</label>').join('')+'</div>'
const range=(key,t)=>'<div class=row><h3>'+t+'</h3><output id="'+key+'Val">—</output></div><input type=range min=1 max=10 name="'+key+'" aria-label="'+t+'"><aside class=row><span>1 · Baja</span><span>10 · Alta</span></aside>'
const section=(n,title,html)=>'<section id="s'+n+'"><div class=intro><small>'+ (n===7?'Check-out / 19:00':'0'+n+' / 06')+'</small><h2>'+title+'</h2></div><div class=body>'+html+'</div></section>'
const note=(key,title,placeholder)=>'<h3>'+title+'</h3><textarea aria-label="'+title+'" name="'+key+'" placeholder="'+placeholder+'"></textarea>'
$('main').innerHTML=section(1,'Fit at 45','<aside id=trainingCount></aside><label>Peso · kg<input type=number min=1 step=0.1 name=weight placeholder="—"></label><label>WHOOP Recovery · %<input type=number min=0 max=100 name=whoop placeholder="—"></label>'+range('energy','Energía')+'<h3>Actividad</h3>'+choices('training',['F45','Trekking','Otra','Descanso'])+note('food','¿Qué comiste?','Desayuno, comida y cena…')+habit(0,'Hoy no tomé alcohol'))+
section(2,'Peace of Mind','<h3>¿Cómo te sentiste hoy?</h3>'+choices('mood',['Agotado','Inquieto','Neutral','Tranquilo','Feliz'])+range('anxiety','Ansiedad')+habit(1,'Me di un momento de calma'))+
section(3,'Life with Jan','<h3>¿Hoy estuve presente para Jan y nuestra familia?</h3>'+choices('lifeWithJan',['Sí, disfrutamos un momento juntos','Fue un día normal y tranquilo','Estuve demasiado absorbido por otras cosas','Necesito reconectar'],false))+
section(4,'Financial Freedom',habit(2,'Evité compras impulsivas'))+section(5,'CEO Mode',habit(3,'Cerré el trabajo a mi hora'))+section(6,'Personal Growth',habit(4,'Disfruté música o lectura'))+
section(7,'Mi día',note('win','¿Qué disfrutaste hoy?','Un momento que quiero recordar…')+note('release','¿Qué puedes soltar esta noche?','Lo dejo aquí…')+'<button id=finish></button><aside id=endStatus role=status></aside>')
const fields=[...document.querySelectorAll('main input,main textarea')]
function summary(){
 const d=db[selected]||{},sun=dt(selected).getDay()===0,keys=habits.filter(k=>!sun||k!=='CEO Mode'),p=Math.round(keys.filter(k=>d[k]).length*100/keys.length)
 $('#ring').style.background='conic-gradient(white '+p+'%,#333 0)';$('#ring span').textContent=p+'%';$('#ring').title='Compromisos del día'
 $('#s5').hidden=sun
 const days=Array.from({length:7},(_,i)=>add(selected,i-(dt(selected).getDay()+6)%7)),short=x=>fmt(x,{day:'numeric',month:'short'})
 $('#week').textContent=short(days[0])+' — '+short(days[6]);$('#next').disabled=days[6]>=today
 $('#trainingCount').textContent='F45 esta semana · '+days.filter(x=>db[x]?.training==='F45').length+' / 3'
 $('nav').innerHTML=days.map((x,i)=>'<button data-date="'+x+'" aria-current="'+(x===selected)+'" class="'+(db[x]?.closed?'done':'')+'" '+(x>today?'disabled':'')+'>'+'LMXJVSD'[i]+'<b>'+dt(x).getDate()+'</b></button>').join('')
 $('#finish').textContent=d.closed?'Día cerrado ✓':'Cerrar mi día ↗'
 $('#finish').disabled=!!d.closed
}
function show(s){
 selected=s
 $('time').textContent=fmt(s,{weekday:'long',day:'numeric',month:'long',year:'numeric'})
 let n=Math.round((dt('2027-08-08')-dt(today))/86400000)
 $('#count').textContent=n>0?n+' days left.':'45 años.'
 for(const e of fields){
 const v=db[s]?.[e.name]
 if(e.type==='checkbox')e.checked=!!v
 else if(e.type==='radio')e.checked=e.value===v
 else if(e.type==='range'){e.value=v||5;$('#'+e.name+'Val').textContent=v||'—'}
 else if(e.value!==(v??''))e.value=v??''
 }
 summary()
}
function update(key,value){
 const d=db[selected]??={}
 d[key]=value
 try{localStorage.p45=JSON.stringify(db);queueSync()}catch{state('No se pudo guardar. Exporta tu historial.')}
 summary()
}
$('main').oninput=event=>{
 const e=event.target
 if(!e.name)return
 if(!e.validity.valid){e.reportValidity();return}
 if(e.type==='range')$('#'+e.name+'Val').textContent=e.value
 update(e.name,e.type==='checkbox'?e.checked:e.value)
}
$('#finish').onclick=()=>{for(const e of fields)if(!e.reportValidity())return;update('closed',true)}
$('nav').onclick=e=>{const s=e.target.closest('button')?.dataset.date;if(s&&s<=today)show(s)}
function move(n){const s=add(selected,n);show(s>today?today:s)}
$('#prev').onclick=()=>move(-7);$('#next').onclick=()=>move(7);$('#today').onclick=()=>show(today=iso(new Date()))
let start
$('nav').ontouchstart=e=>start=e.touches[0].clientX
$('nav').ontouchend=e=>{const dx=e.changedTouches[0].clientX-start;if(Math.abs(dx)>50)move(dx<0?7:-7)}
function backup(){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(db,null,2)],{type:'application/json'}));a.download='Project45-'+today+'.json';a.click()}
show(today)
