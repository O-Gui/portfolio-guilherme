function montarGamePlay(root) {
  const games = [
    ['League of Legends','lol','MOBA','Lendários'],
    ['Counter-Strike','cs','FPS','Rumo ao topo'],
    ['Apex Legends','apex','Battle royale','Bora queimar tudo'],
    ['Valorant','valorant','FPS','Valorantos'],
    ['Minecraft','minecraft','Sandbox','Construtores'],
    ['Battlefield 1','bf1','FPS','Elite']
  ]
  const modes = ['Todas','Ranqueada','Duelo 1x1','Diversão']
  const $ = selector => root.querySelector(selector)
  const cover = i => '<img src="assets/demos/logo-'+games[i][1]+'.png" alt="">'
  const localDay = date => [date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-')
  const tomorrow = new Date()
  tomorrow.setDate(tomorrow.getDate()+1)
  const matches = games.map((game,i)=>{
    const date = new Date(tomorrow)
    date.setDate(date.getDate()+Math.floor(i/2))
    return {game:i, mode:i%3+1, day:localDay(date), time:i%2?'21:00':'18:30', joined:i===0}
  })
  let mode=0, game=-1
  root.innerHTML = `
    <div class="gp-top">
      <button class="gp-logo" data-go="home">Game<span>Play</span></button>
      <div class="gp-nav" role="navigation" aria-label="GamePlay">
        <button data-go="home">Início</button>
        <button data-go="catalog">Jogos</button>
        <button data-go="schedule">Agenda</button>
      </div>
      <button class="gp-primary" data-new>＋ Criar partida</button>
      <img class="gp-avatar" src="gameplay/img/perfil-de-usuario-tiago.png" alt="Tiago">
    </div>
    <div class="gp-content">
      <section class="gp-hero">
        <small>LEAGUE OF LEGENDS</small>
        <h2>Seu time,<br>sua próxima vitória.</h2>
        <button class="gp-primary" data-match="0">Ver partida　→</button>
      </section>
      <section id="catalog">
        <div class="gp-title"><h3>Catálogo de jogos</h3><small>06 jogos</small></div>
        <div class="gp-games"></div>
      </section>
      <section id="schedule">
        <div class="gp-title"><h3>Partidas agendadas</h3><button class="gp-clear" hidden></button></div>
        <div class="gp-filters"></div>
        <p class="gp-message" role="status"></p>
        <div class="gp-list"></div>
      </section>
    </div>
    <dialog aria-labelledby="gp-heading"></dialog>`
  const dialog = $('dialog')
  const dateText = m => new Date(m.day+'T12:00').toLocaleDateString('pt-BR',{day:'2-digit',month:'short'})+' · '+m.time
  const option = (label,i) => '<option value="'+i+'">'+label+'</option>'
  $('.gp-games').innerHTML = games.map(([name,,genre],i)=>
    `<button data-game="${i}">${cover(i)}<strong>${name}</strong><small>${genre}</small></button>`).join('')
  $('.gp-filters').innerHTML = modes.map((label,i)=>`<button data-mode="${i}">${label}</button>`).join('')
  function agenda(message=''){
    $('.gp-message').textContent=message
    root.querySelectorAll('[data-game]').forEach((el,i)=>el.setAttribute('aria-pressed',i===game))
    root.querySelectorAll('[data-mode]').forEach((el,i)=>el.setAttribute('aria-pressed',i===mode))
    $('.gp-clear').hidden=game<0
    if(game>=0) $('.gp-clear').textContent=games[game][0]+' ×'
    const items=matches.filter(m=>(game<0||game===m.game)&&(!mode||mode===m.mode))
    items.sort((a,b)=>(a.day+a.time).localeCompare(b.day+b.time))
    $('.gp-list').innerHTML=items.map(m=>`
      <button class="gp-match" data-match="${matches.indexOf(m)}">
        ${cover(m.game)}
        <span><strong>${games[m.game][0]}</strong><small>${modes[m.mode]} · ${games[m.game][3]}</small></span>
        <span class="gp-date">${dateText(m)}<small>${m.owner?'Você criou':m.joined?'Confirmado':'Ver detalhes'} →</small></span>
      </button>`).join('') || '<div class="gp-empty">Nenhuma partida com esses filtros. <button data-new>Criar partida</button></div>'
  }
  function go(id){
    const target=id==='home'?root:$('#'+id)
    target.scrollIntoView({block:'start'})
  }
  function open(title,html){
    dialog.innerHTML='<button class="gp-close" aria-label="Fechar">×</button><h3 id="gp-heading">'+title+'</h3>'+html
    dialog.showModal()
  }
  function details(i){
    const m=matches[i],g=games[m.game]
    const players=m.owner?['Tiago']:['Diego','Rodrigo',...(m.joined?['Tiago']:[])]
    open(g[0],`<div class="gp-detail">${cover(m.game)}<div><strong>${modes[m.mode]}</strong><p>${dateText(m)}</p></div></div>
      <p>Servidor Discord · ${g[3]}</p><p>Participantes · ${players.join(', ')}</p>
      <button class="gp-primary" data-join="${i}">${m.owner?'Cancelar partida':m.joined?'Sair da partida':'Confirmar presença'}</button>`)
  }
  function create(){
    open('Criar partida',`<form>
      <label>Jogo<select name="game">${games.map((g,i)=>option(g[0],i)).join('')}</select></label>
      <label>Categoria<select name="mode">${modes.slice(1).map((name,i)=>option(name,i+1)).join('')}</select></label>
      <label>Data<input name="day" type="date" required min="${localDay(new Date())}" value="${localDay(tomorrow)}"></label>
      <label>Horário<input name="time" type="time" required value="20:00"></label>
      <p role="alert"></p><button class="gp-primary">Agendar partida</button></form>`)
    const form=$('form')
    form.elements.game.value=Math.max(game,0)
    form.elements.mode.value=mode||1
    form.onsubmit=e=>{
      e.preventDefault()
      const data=Object.fromEntries(new FormData(form))
      if(new Date(data.day+'T'+data.time)<=new Date()){
        $('form p').textContent='Escolha uma data e um horário futuros.'
        return
      }
      game=Number(data.game)
      mode=Number(data.mode)
      matches.push({...data,game,mode,owner:true,joined:true})
      dialog.close()
      agenda('Partida criada para '+dateText(data)+'.')
      go('schedule')
    }
  }
  root.onclick=e=>{
    const el=e.target.closest('button')
    if(!el)return
    const d=el.dataset
    if(el.matches('.gp-close')) dialog.close()
    if(d.go) go(d.go)
    if('new' in d) create()
    if('match' in d) details(Number(d.match))
    if('game' in d){game=Number(d.game);mode=0;agenda();go('schedule')}
    if('mode' in d){mode=Number(d.mode);agenda()}
    if(el.matches('.gp-clear')){game=-1;agenda()}
    if('join' in d){
      const m=matches[d.join]
      if(m.owner) matches.splice(Number(d.join),1)
      else m.joined=!m.joined
      dialog.close()
      agenda(m.owner?'Partida cancelada.':m.joined?'Presença confirmada.':'Você saiu da partida.')
      go('schedule')
    }
  }
  agenda()
}
