const filmes = [
  {nome:'Medicina Pet', tipo:'Institucional · 2021', id:'5fvSUpaXppI', tempo:'0:30'},
  {nome:'SP Cursos', tipo:'Institucional · 2023', id:'2SzBMWbtcPs', tempo:'0:18'},
  {nome:'Yuta — O mais honrado', tipo:'Edit', id:'AbynRvdt7nI', tempo:'1:09'},
  {nome:'Toxic', tipo:'Lyric video · BoyWithUke', id:'jSvzQ3uvBaQ', tempo:'1:34', previa:true}
]
function montarVideos(main) {
  const area = document.createElement('section')
  area.className = 'cinema'
  area.innerHTML = '<div class="tela"></div><div class="lista"><h2>Trabalhos <small>[ 04 ]</small></h2></div>'
  main.append(area)
  const tela = area.querySelector('.tela')
  const lista = area.querySelector('.lista')
  const ajustar = new ResizeObserver(([entrada]) => {
    entrada.target.style.setProperty('--escala', entrada.contentRect.width / 200)
  })
  function escolher(filme) {
    ajustar.disconnect()
    for(const botao of lista.querySelectorAll('button')){
      botao.setAttribute('aria-pressed',String(botao.dataset.id===filme.id))
    }
    tela.replaceChildren()
    if (filme.previa) {
      const capa = document.createElement('img')
      capa.src = 'https://i.ytimg.com/vi/'+filme.id+'/hqdefault.jpg'
      capa.alt = filme.nome+' — prévia do lyric video'
      tela.append(capa)
      const aviso = document.createElement('p')
      const link = document.createElement('a')
      link.href = 'https://www.youtube.com/watch?v=' + filme.id
      link.target = '_blank'
      link.rel = 'noopener noreferrer'
      link.textContent = 'Assistir no YouTube ↗'
      aviso.append(link)
      tela.append(aviso)
    } else if(location.protocol==='file:'){
      const aviso = document.createElement('p')
      aviso.textContent = 'Para carregar o YouTube, abra o portfólio pelo servidor local.'
      const link=document.createElement('a')
      link.href='http://127.0.0.1:4173/galeria.html#videos'
      link.textContent='Abrir galeria local →'
      tela.append(aviso,link)
    } else {
      const frame = document.createElement('iframe')
      frame.width = '656'
      frame.height = '1175'
      frame.title = filme.nome
      frame.src = 'https://www.youtube-nocookie.com/embed/'+filme.id+'?playsinline=1&rel=0'
      frame.referrerPolicy = 'strict-origin-when-cross-origin'
      frame.allow = 'accelerometer; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen'
      frame.allowFullscreen = true
      const caixa = document.createElement('div')
      caixa.className = 'vertical'
      tela.append(caixa)
      caixa.append(frame)
      ajustar.observe(caixa)
    }
  }
  filmes.forEach((filme,i)=>{
    const botao = document.createElement('button')
    botao.dataset.id = filme.id
    botao.innerHTML = '<img alt=""><span><small></small><strong></strong></span><time></time>'
    botao.firstChild.src='https://i.ytimg.com/vi/'+filme.id+'/hqdefault.jpg'
    botao.querySelector('small').textContent = '0'+(i+1)+' / '+filme.tipo+(filme.previa?' · Prévia':'')
    botao.querySelector('strong').textContent = filme.nome
    botao.lastChild.textContent = filme.tempo
    botao.onclick = ()=>{
      if(botao.getAttribute('aria-pressed')==='true')return
      escolher(filme)
      if(matchMedia('(max-width:720px)').matches)tela.scrollIntoView({block:'start'})
    }
    lista.append(botao)
  })
  escolher(filmes[0])
}



