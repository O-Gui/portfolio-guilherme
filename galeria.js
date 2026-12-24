const colecoes = {
  design: [
    ['Logofolio', 'Identidade visual · 16 peças', 'logo', [
      ['07fb87','Simians'], ['cb607b','Bio Caos'], ['e14e4e','Leandro Silva Kickboxing'], ['467c79','Kana Baus'],
      ['8f0b98','Açaí Expresso'], ['177207','Siri Beer · APA'], ['0a385d','Siri Beer · Witbier'], ['f505d2','Siri Beer · Brown Porter'],
      ['18b898','Dentista Colorido'], ['813319','GelAr Climatização'], ['82b619','Espaço Valéria Leite'], ['ce782d','Valéria Leite · Monograma'],
      ['69ea37','GM'], ['ecb54c','G Play'], ['667c3e','GB · Símbolo'], ['f71afe','Guilherme Basilio']]],
    ['Rio de Janeiro', '2019 · Fotomontagem', 'cor', [
      ['rio','Composição final'], ['rio2','Imagens de referência']]],
    ['Chapéu preto', '2019 · Tratamento fotográfico', 'cor', [
      ['chapeu','Retrato em três etapas']]],
    ['Brinde', '2019 · Retoque digital', 'cor', [
      ['brinde','Antes e depois']]]
  ],
  ilustracao: [
    ['Crisp Jiu-Jitsu', '2025 · Ilustração de mascote', 'traco', [
      ['crisp2','Mascote em cores'], ['crisp','Estudos de expressão e movimento']]],
    ['Elden Ring', '2024 · Ilustração digital', 'traco', [
      ['elden','Malenia e Let Me Solo Her'], ['elden2','Estudo de Malenia'], ['elden3','Estudo de Let Me Solo Her']]],
    ['Pudge', '2024 · Dota 2', '', [
      ['pudge','Personagem completo'], ['pudge2','Detalhe do olho'], ['pudge3','Detalhe do rosto']]]
  ]
}
const $ = selector => document.querySelector(selector)
const dialogo = $('dialog')
const painel = $('.obra')
const imagem = $('.obra img')
let obras = [], atual = 0
function mostrar(indice) {
  atual = (indice + obras.length) % obras.length
  const obra = obras[atual]
  imagem.src = obra.src
  imagem.alt = obra.alt
  imagem.className = obra.classe
  painel.classList.remove('zoom')
  painel.scrollTo(0,0)
  $('#legenda').textContent = (atual+1)+' / '+obras.length+' · '+obra.alt
}
function montar() {
  if (dialogo.open) dialogo.close()
  const categoria = ['videos','ilustracao'].includes(location.hash.slice(1)) ? location.hash.slice(1) : 'design'
  const nome = {design:'Design gráfico',ilustracao:'Ilustração',videos:'Edição de vídeo'}[categoria]
  document.title = nome + ' — Guilherme Basilio'
  $('h1').textContent = nome
  for (const aba of document.querySelectorAll('.abas a')) {
    if (aba.hash === '#'+categoria) aba.setAttribute('aria-current','page')
    else aba.removeAttribute('aria-current')
  }
  $('main').replaceChildren()
  obras = []
  if (categoria === 'videos') {
    montarVideos($('main'))
    window.scrollTo({top:0,behavior:'instant'})
    return
  }
  colecoes[categoria].forEach(([titulo,info,classe,fotos],i)=>{
    const bloco = document.createElement('article')
    bloco.innerHTML = '<small></small><h2></h2><div class="fotos"></div>'
    bloco.querySelector('small').textContent = '0'+(i+1)+' / '+info
    bloco.querySelector('h2').textContent = titulo
    if (classe === 'logo') bloco.classList.add('logofolio')
    for(const [arquivo,legenda] of fotos) {
      const src = classe === 'logo'
        ? 'assets/galeria/logofolio/'+arquivo+'.webp'
        : 'assets/galeria/'+arquivo+'.jpg'
      const alt = titulo+' — '+legenda
      const indice = obras.push({src,alt,classe})-1
      const figura = document.createElement('figure')
      figura.innerHTML = '<button><img alt=""></button><figcaption></figcaption>'
      Object.assign(figura.querySelector('img'),{src,alt,className:classe})
      figura.querySelector('figcaption').textContent = legenda
      figura.querySelector('button').onclick = () => {
        mostrar(indice)
        dialogo.showModal()
      }
      bloco.lastChild.append(figura)
    }
    $('main').append(bloco)
  })
  window.scrollTo({top:0,behavior:'instant'})
}
$('#fechar').onclick = () => dialogo.close()
$('#anterior').onclick = () => mostrar(atual-1)
$('#proxima').onclick = () => mostrar(atual+1)
$('#original').onclick = e => {
  const original = painel.classList.toggle('sem-filtro')
  e.currentTarget.setAttribute('aria-pressed',String(original))
  e.currentTarget.textContent = original ? 'Ver com ajustes' : 'Ver original'
}
imagem.onclick = e => {
  const box = imagem.getBoundingClientRect()
  const x = (e.clientX-box.left)/box.width
  const y = (e.clientY-box.top)/box.height
  if(painel.classList.toggle('zoom')){
    painel.scrollLeft = x*imagem.width - painel.clientWidth/2
    painel.scrollTop = y*imagem.height - painel.clientHeight/2
  }
}
dialogo.onkeydown = e => {
  if (e.key==='ArrowRight' || e.key==='ArrowLeft'){
    e.preventDefault()
    mostrar(atual + (e.key==='ArrowRight'?1:-1))
  }
}
$('#subir').onclick = e => {e.preventDefault(); window.scrollTo(0,0)}
window.addEventListener('hashchange', montar)
montar()
