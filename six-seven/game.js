const screenRoot = document.querySelector('main')
const modal = document.querySelector('dialog')
const image = name => '<img alt="" src="img/'+name+'.png">'
const button = (action,text,cls='') => '<button data-action="'+action+'" class="'+cls+'">'+text+'</button>'
const tile = (action,text,icon='') => button(action,(icon?image(icon):'')+text,'tile '+action)
const back = (action,label) => '<button class="back" data-action="'+action+'" aria-label="'+label+'">←</button>'
const stars = count => '<div class="stars" aria-label="'+count+' de 3 estrelas">'+[1,2,3].map(i=>'<img alt="" class="'+(i>count?'off':'')+'" src="img/star.png">').join('')+'</div>'
const storageKey = 'portfolio.six-seven.demo.v1'
const initial = () => ({last:1,best:[0,0]})
let progress = initial()
try { progress = JSON.parse(localStorage.getItem(storageKey)) || initial() } catch {}
function save(){
  try { localStorage.setItem(storageKey,JSON.stringify(progress)) } catch {}
}

let frame, timer, previous, elapsed, level
function render(name,html){
  cancelAnimationFrame(frame)
  clearTimeout(timer)
  modal.close()
  screenRoot.className = name
  screenRoot.innerHTML = html
}
function menu(){
  render('menu','<img class="logo" alt="Six Seven Aura Farming" src="img/logo.png">'+
    tile('play','PLAY','icon-playmenu')+tile('levels','LEVELS LIST','icon-list-menu')+
    tile('credits','CREDITS')+tile('reset','RESET'))
}
function popup(title,content){
  modal.innerHTML = '<h2>'+title+'</h2>'+content
  modal.setAttribute('aria-label',title)
  modal.showModal()
}
function levels(){
  let html='<header>'+back('menu','Menu')+'LEVELS LIST</header>'
  for(let i=1;i<=6;i++){
    const soon=i>2
    const locked=soon || (i===2 && progress.best[0]<2)
    html+=button(locked?'locked':'level'+i,
      image(locked?'icon-lock-list':'icon-play-list')+
      (soon?'EM BREVE':'LEVEL '+i+stars(progress.best[i-1])),
      'level'+(locked?' locked':'')+(soon?' soon':''))
  }
  render('levels',html)
}

let notes, lanes, meter, hits, fall
function start(id){
  level=id
  progress.last=id
  save()
  const lane='<div class="lane"><img class="target" src="img/botao-de-impacto.png" alt=""></div>'
  render('field','<header>'+back('pause','Pausar')+'AURA FARMING</header>'+
    '<div class="meter"><div><i></i></div></div>'+
    '<div class="tracks" aria-label="Partida automática em duas pistas">'+lane+lane+'</div><footer>LEVEL '+id+'</footer>')
  lanes=screenRoot.querySelectorAll('.lane')
  meter=screenRoot.querySelector('.meter i')
  const excerpt=trechos[id-1]
  fall=excerpt.fall
  hits=elapsed=0
  notes=excerpt.notes.map(([time,side],i)=>{
    const el=document.createElement('div')
    el.className='note'
    el.hidden=true
    el.innerHTML=image(side?'rastro_azul':'rastro_vermelho')+image(side?'nota-azul7':'nota-vermelho6')
    lanes[side].append(el)
    return {el,side,time,miss:id===1 && i===7,done:false}
  })
  resume()
}
function resume(){
  modal.close()
  previous=performance.now()
  frame=requestAnimationFrame(tick)
}
function pause(){
  cancelAnimationFrame(frame)
  popup('PAUSE',tile('resume','RESUME')+tile('menu','MENU'))
}
function tick(now){
  elapsed+=Math.max(0,Math.min(100,now-previous))
  previous=now
  for(const note of notes){
    const age=elapsed-note.time
    if(age<0 || note.done) continue
    const delta=age-fall
    const el=note.el
    if(delta>=0 && (!note.miss || delta>420)){
      note.done=el.hidden=true
      if(!note.miss){
        hits++
        meter.style.transform='scaleX('+hits/notes.length+')'
        lanes[note.side].firstElementChild.animate([
          {scale:1.1,boxShadow:'0 0 6vw #39ff70',background:'#39ff7055'},
          {scale:1,boxShadow:'0 0 0 transparent',background:'transparent'}
        ],{duration:200})
      }
      continue
    }
    el.hidden=false
    // Centro do alvo a 64% da pista. A nota começa acima do limite visível.
    const t=age/fall
    el.style.top='calc('+64*t+'% + '+11.25*(t-1)+'vw)'
    if(delta>0){
      el.style.opacity=1-delta/420
      el.style.filter='grayscale(1)'
    }
  }
  if(elapsed>notes.at(-1).time+fall+400) result()
  else frame=requestAnimationFrame(tick)
}
function result(){
  const pct=100*hits/notes.length
  const earned=pct===100?3:pct>=65?2:pct>=51?1:0
  progress.best[level-1]=Math.max(progress.best[level-1],earned)
  save()
  const row=(key,value)=>'<div>'+key+'<b>'+Math.round(value)+'%</b></div>'
  const badge=earned===3?'<img src="img/67star.png" alt="SIX SEVEN">':'FASE CONCLUÍDA'
  render('result',stars(earned)+'<div class="reward">'+badge+'</div>LEVEL '+level+
    '<div class="board">'+row('ACERTOS',pct)+row('ERROS',100-pct)+row('ACURÁCIA',pct)+'</div>'+
    '<div class="hits">NOTAS ACERTADAS<b>'+hits+'</b></div><nav>'+
    button('levels','<span>←</span>LEVEL LIST')+button('replay','<span>↻</span>REPLAY')+
    (level===1 && earned>=2?button('level2','NEXT LEVEL<span>→</span>'):'<button disabled>EM BREVE</button>')+'</nav>')
  const nav=screenRoot.querySelector('nav')
  function repeat(){
    if(nav.matches(':focus-within')) timer=setTimeout(repeat,500)
    else start(level)
  }
  nav.onpointermove=()=>{clearTimeout(timer);timer=setTimeout(repeat,4000)}
  timer=setTimeout(repeat,4000)
}
const actions={
  menu, levels, pause, resume,
  play:()=>{screenRoot.inert=true;timer=setTimeout(()=>{screenRoot.inert=false;start(progress.last)},500)},
  level1:()=>start(1),level2:()=>start(2),replay:()=>start(level),
  locked:el=>el.animate([0,-6,6,-6,6,0].map(x=>({translate:x+'px',filter:x?'brightness(1.8)':'none'})),400),
  credits:()=>popup('CREDITS','UNWAKE STUDIO<br>POR GUILHERME BASILIO<small>Toque para fechar</small>'),
  reset:()=>popup('RESET DO PROGRESSO','Apagar todas as estrelas e fases desbloqueadas nesta demonstração?<p>'+
    button('close','CANCELAR','action')+button('confirm','CONFIRMAR','action')+'</p>'),
  close:()=>modal.close(),
  confirm:()=>{progress=initial();save();menu()}
}
document.addEventListener('click',event=>{
  const el=event.target.closest('[data-action]')
  if(el) actions[el.dataset.action](el)
  else if(modal.open && (modal.querySelector('small') || (event.target===modal && !modal.matches(':hover'))) && screenRoot.className!=='field') modal.close()
})
modal.addEventListener('cancel',event=>{
  if(screenRoot.className==='field'){event.preventDefault();resume()}
})
document.addEventListener('keydown',e=>{
  if(e.key!=='Escape'||modal.open||e.repeat)return
  if(screenRoot.className==='field'){e.preventDefault();pause()}
  else if(screenRoot.className==='levels')menu()
})
menu()
