const $ = s => document.querySelector(s)
const modal = $('dialog')
function aplicarCapa(el, capa) {
  el.style.cssText = ''
  el.hidden = !capa
  if (!capa) return
  // Cada banner exibe 654 px da arte de 2007 px, sem as divisórias.
  if (capa.imagem) {
    el.style.backgroundImage = 'url("' + capa.imagem + '")'
    el.style.backgroundSize = (2007 / 654 * 100) + '% auto'
    el.style.backgroundPosition = ((capa.centro - 327) / (2007 - 654) * 100) + '% center'
    return
  }
  if (typeof capa === 'string') {
    el.style.backgroundImage = 'url("' + capa + '")'
    return
  }
  // Recorta a área da prévia original no navegador.
  const [x,y,w,h] = capa
  el.style.aspectRatio = w+'/'+h
  el.style.backgroundImage = 'url(assets/mockup.png)'
  el.style.backgroundSize = (102400/w)+'% '+(153600/h)+'%'
  el.style.backgroundPosition = (100*x/(1024-w))+'% '+(100*y/(1536-h))+'%'
}
function detalhes({nome,texto,capa,url}) {
  aplicarCapa($('#capa'), capa)
  $('#titulo').textContent = nome
  $('#descricao').replaceChildren(...texto.split('\n\n').map(paragrafo => {
    const p = document.createElement('p')
    p.textContent = paragrafo
    return p
  }))
  $('#externo').hidden = !url
  $('#externo').href = url || ''
  modal.showModal()
  $('.corpo-modal').scrollTop = 0
  $('#fechar').focus({preventScroll:true})
}
const reduzir = matchMedia('(prefers-reduced-motion: reduce)')
const toque = matchMedia('(hover: none), (pointer: coarse)')

function refletir(alvo) {
  if (reduzir.matches || document.hidden || modal.open || alvo.classList.contains('brilho')) return
  if (alvo.classList.contains('troca')) {
    // Espelha as letras já medidas sem alterar a pintura do texto original.
    const luz = document.createElement('i')
    luz.className = 'luz-texto'
    luz.setAttribute('aria-hidden','true')
    for (const palavra of alvo.children) luz.append(palavra.cloneNode(true))
    alvo.append(luz)
  }
  alvo.classList.add('brilho')
  setTimeout(() => apagarReflexo(alvo), 1020)
}
function apagarReflexo(alvo) {
  alvo.classList.remove('brilho')
  alvo.querySelector('.luz-texto')?.remove()
}
function prepararBanner(card) {
  const arte = card.querySelector('.art')
  function mover(event) {
    if (event.pointerType !== 'mouse' || reduzir.matches) return
    const box = card.getBoundingClientRect()
    const x = 2 * (event.clientX - box.left) / box.width - 1
    const y = Math.min(1, 2 * (event.clientY - box.top) / arte.offsetHeight - 1)
    arte.style.setProperty('--yaw', x * 5 + 'deg')
    arte.style.setProperty('--pitch', -y * 4 + 'deg')
    arte.style.setProperty('--roll', x * 1.4 + 'deg')
  }
  const parar = () => card.classList.remove('mouse','pressionado')
  card.addEventListener('pointerenter', event => {
    if (event.pointerType !== 'mouse') return
    card.classList.add('mouse')
    mover(event)
    refletir(arte)
  })
  card.addEventListener('pointermove', mover)
  card.addEventListener('pointerdown', event => {
    if (event.button === 0) card.classList.add('pressionado')
  })
  card.addEventListener('pointerup', () => card.classList.remove('pressionado'))
  card.addEventListener('pointerleave', parar)
  card.addEventListener('pointercancel', parar)
  window.addEventListener('blur', parar)
}
function listar(lista, grade) {
  lista.forEach(item => {
    const card = document.createElement('button')
    card.innerHTML = `<span class="cartao">
      <span class="art"></span>
      <span class="legenda">
        <strong></strong>
        ${item.tipo ? '<small></small>' : ''}
        <span class="selo">${item.id ? 'Ver projeto' : 'Explorar'} <span aria-hidden="true">↗</span></span>
      </span>
    </span>`
    aplicarCapa(card.querySelector('.art'), item.banner || item.capa)
    card.querySelector('strong').textContent = item.curto || item.nome
    if (item.tipo) card.querySelector('small').textContent = item.tipo
    card.onclick = () => {
      if (item.id) location.href = 'projeto.html#' + item.id
      else if (item.galeria) location.href = 'galeria.html#' + item.galeria
      else detalhes(item)
    }
    prepararBanner(card)
    grade.append(card)
  })
}
listar(projetos,$('#dev'))
listar(criativos,$('#arte'))
$('#total').textContent = '[ '+String(projetos.length).padStart(2,'0')+' ]'
const faixa = $('#ferramentas')
const lista = document.createElement('div')
for (const nome of tecnologias) {
  const tag = document.createElement('span')
  tag.textContent = nome
  lista.append(tag)
}
const copia = lista.cloneNode(true)
copia.setAttribute('aria-hidden','true')
faixa.append(lista,copia)
$('#pausa-tools').onclick = event => {
  const parado = faixa.classList.toggle('parado')
  event.currentTarget.setAttribute('aria-label', parado ? 'Retomar carrossel' : 'Pausar carrossel')
}
$('#sobre').onclick = () => detalhes({nome:'Sobre mim',texto:bio})
$('#fechar').onclick = () => modal.close()
modal.onclick = e => {if(e.target === modal) modal.close()}
let d = 'M0 28'
for (let x=0; x<=1500; x+=3) {
  const y = 28+10*Math.sin(x/103)+6*Math.cos(x/28)+Math.random()*9+2*Math.sin(x/5)
  d += 'L'+x+' '+y
}
$('#edge').setAttribute('d',d+'V80H0Z')

// A área de detecção fica imóvel enquanto o retrato se inclina.
const scene = $('.scene')
const hit = $('.hit')
function inclinar(event) {
  if (event.pointerType !== 'mouse') return
  const box = hit.getBoundingClientRect()
  // Normaliza a �rea vis�vel da foto entre -1 e 1, com repouso no centro.
  const x = ((event.clientX - box.left) / box.width - .52) / .38
  const y = ((event.clientY - box.top) / box.height - .48) / .44
  scene.style.setProperty('--yaw', x * 12 + 'deg')
  scene.style.setProperty('--pitch', -y * 11 + 'deg')
  scene.style.setProperty('--roll', x * 7 + 'deg')
  scene.classList.add('active')
}
function repousar() {
  scene.classList.remove('active')
}
hit.addEventListener('pointerenter', inclinar)
hit.addEventListener('pointermove', inclinar)
hit.addEventListener('pointerleave', repousar)
hit.addEventListener('pointercancel', repousar)
window.addEventListener('blur', repousar)

// A posição inicial de cada letra em em mantém o movimento proporcional ao título.
const palavras = document.querySelectorAll('.troca > span')
for (const palavra of palavras) {
  const letras = Array.from(palavra.textContent, caractere => {
    const letra = document.createElement('span')
    letra.className = 'letra'
    letra.textContent = caractere
    return letra
  })
  palavra.replaceChildren(...letras)
}
function medirLetras() {
  for (const palavra of palavras) {
    const tamanho = parseFloat(getComputedStyle(palavra).fontSize)
    const direita = palavra.closest('.cargo') !== null
    const posicoes = Array.from(palavra.children, letra => {
      const distancia = direita
        ? letra.offsetLeft + letra.offsetWidth - palavra.offsetWidth
        : letra.offsetLeft
      return distancia / tamanho
    })
    posicoes.forEach((posicao, i) => palavra.children[i].style.setProperty('--origem', posicao + 'em'))
  }
}
document.fonts.ready.then(medirLetras)
new ResizeObserver(medirLetras).observe(document.querySelector('h1'))

// Uma passagem por alvo a cada nove segundos. O hover usa a mesma camada de luz.
const alvos = [...document.querySelectorAll('.troca, .grid .art')]
let ciclo, atrasos = []
function cascata() {
  atrasos = alvos.map((alvo,i) => setTimeout(() => {
    const rect = alvo.getBoundingClientRect()
    if (rect.bottom > 0 && rect.top < innerHeight) refletir(alvo)
  }, 600 + i * 650))
}
function atualizarLuzes() {
  clearInterval(ciclo)
  atrasos.forEach(clearTimeout)
  if (document.hidden || reduzir.matches) {
    alvos.forEach(apagarReflexo)
    return
  }
  cascata()
  ciclo = setInterval(cascata,9000)
}
document.addEventListener('visibilitychange', atualizarLuzes)
reduzir.addEventListener('change', atualizarLuzes)
atualizarLuzes()

// No toque, uma prévia curta apresenta a troca. Um toque alterna a palavra.
const titulos = document.querySelectorAll('.troca')
let previa, retorno
function cancelarPrevia() {
  clearTimeout(previa)
  clearTimeout(retorno)
  for (const titulo of titulos) titulo.classList.remove('previa')
}
for (const titulo of titulos) {
  titulo.addEventListener('click', () => {
    if (!toque.matches) return
    const aberto = titulo.matches('.previa,.alternado')
    cancelarPrevia()
    titulo.classList.toggle('alternado', !aberto)
  })
}
document.fonts.ready.then(() => {
  if (!toque.matches || reduzir.matches || scrollY > 40 || document.hidden) return
  previa = setTimeout(() => {
    if (scrollY > 40 || document.hidden || reduzir.matches || !toque.matches) return
    for (const titulo of titulos) titulo.classList.add('previa')
    retorno = setTimeout(cancelarPrevia, 2400)
  }, 2600)
})

// O retrato reage à posição do toque sem capturar o gesto de rolagem.
let soltarFoto
hit.addEventListener('click', e => {
  if (!toque.matches || reduzir.matches) return
  const box = hit.getBoundingClientRect()
  const lado = e.clientX < box.left + box.width / 2 ? -1 : 1
  scene.style.setProperty('--yaw', lado * 9 + 'deg')
  scene.style.setProperty('--pitch', '-4deg')
  scene.style.setProperty('--roll', lado * 3 + 'deg')
  scene.classList.add('active')
  clearTimeout(soltarFoto)
  soltarFoto = setTimeout(repousar, 1150)
})

// A posição é medida no botão imóvel. A pequena margem evita trocas na divisa.
const cards = [...document.querySelectorAll('.grid button')]
let atual = null, quadro = 0
function atualizarCentro() {
  quadro = 0
  const meio = innerHeight / 2
  // Perto do rodapé, o último banner não consegue alcançar o meio da tela.
  const restante = toque.matches ? document.documentElement.scrollHeight - scrollY - innerHeight : meio
  const centro = meio + Math.max(0, meio * .45 - Math.max(0, restante))
  const limite = meio * .55
  let escolhido = null, menor = Infinity, desvio = 0
  if (toque.matches && !document.hidden) {
    if (!reduzir.matches) {
      const foto = hit.getBoundingClientRect()
      if (foto.bottom > 0 && foto.top < innerHeight) {
        const pos = Math.max(-1, Math.min(1, (foto.top + foto.height / 2 - meio) / meio))
        scene.style.setProperty('--giro', (pos * 4).toFixed(2) + 'deg')
      }
    }
    for (const card of cards) {
      const {top,bottom,height} = card.getBoundingClientRect()
      const visivel = Math.min(innerHeight,bottom) - Math.max(0,top)
      const distancia = (top + bottom) / 2 - centro
      if (visivel < height * .6 || Math.abs(distancia) > limite) continue
      const peso = Math.abs(distancia) - (card === atual ? 12 : 0)
      if (peso < menor) {
        escolhido = card
        menor = peso
        desvio = distancia
      }
    }
  }
  if (escolhido !== atual) {
    atual?.classList.remove('central')
    atual = escolhido
    atual?.classList.add('central')
    const arte = atual?.querySelector('.art')
    if (arte) refletir(arte)
  }
  if (atual?.matches('.grid button')) atual.style.setProperty('--angulo', (desvio / limite * 3).toFixed(2) + 'deg')
}
function agendarCentro() {
  if (!quadro) quadro = requestAnimationFrame(atualizarCentro)
}
function configurarToque() {
  window.removeEventListener('scroll',agendarCentro)
  if (!toque.matches) {
    cancelarPrevia()
    for (const titulo of titulos) titulo.classList.remove('alternado')
  }
  if (toque.matches) window.addEventListener('scroll',agendarCentro,{passive:true})
  agendarCentro()
}
toque.addEventListener('change',configurarToque)
window.addEventListener('resize',agendarCentro)
window.addEventListener('pageshow',agendarCentro)
document.addEventListener('visibilitychange',agendarCentro)
document.fonts.ready.then(agendarCentro)
configurarToque()

// A cópia mascarada acompanha a onda sem deslocar o texto no fluxo da página.
function prepararOnda(titulo, comSeta = false) {
  const frase = titulo.textContent
  const linha = document.createElement('span')
  linha.setAttribute('aria-hidden','true')
  let indice = 0
  for (const texto of frase.split(' ')) {
    const palavra = document.createElement('span')
    palavra.className = 'palavra'
    for (const caractere of texto) {
      const letra = document.createElement('span')
      letra.className = 'letra'
      letra.textContent = caractere
      letra.style.setProperty('--atraso', (indice++ * 36) + 'ms')
      palavra.append(letra)
    }
    if (linha.childNodes.length) linha.append(' ')
    linha.append(palavra)
  }
  titulo.setAttribute('aria-label',frase)
  if (comSeta) {
    const seta = document.createElement('span')
    seta.className = 'letra seta-contato'
    seta.style.setProperty('--atraso', (indice * 36) + 'ms')
    linha.append(seta)
    titulo.replaceChildren(linha)
    return
  }
  const luz = linha.cloneNode(true)
  luz.className = 'luz-onda'
  titulo.replaceChildren(linha,luz)
}
prepararOnda($('#titulo-servicos'))

// Só as fases disponíveis abrem o jogo. As demais áreas mantêm o modal.
const servicos = [
  {nome:'Desenvolvimento', destino:'servicos.html', animacao:{arquivo:'dev', quadros:6, duracao:0.6}, beneficio:'Tire sua ideia do papel.', texto:'Desenvolvo sites, aplicativos e jogos, da interface à programação das funcionalidades.'},
  {...criativos[0], destino:'servicos.html#design', animacao:{arquivo:'design', quadros:12, duracao:1.2}, beneficio:'Fortaleça sua marca.'},
  {...criativos[1], destino:'servicos.html?v=3#ilustracao', animacao:{arquivo:'arte', quadros:15, duracao:1.5}, beneficio:'Dê vida às suas ideias.'},
  {...criativos[2], destino:'servicos.html?v=4#video', animacao:{arquivo:'video', quadros:12, duracao:1.2}, beneficio:'Capture a atenção.'},
  {...criativos[3], destino:'servicos.html?v=5#automacao', animacao:{arquivo:'auto', quadros:17, duracao:1.5, virada:true}, beneficio:'Economize tempo.'}
]
servicos.forEach(item => {
  const card = document.createElement(item.destino ? 'a' : 'button')
  if (item.destino) card.href = item.destino
  else {
    card.type = 'button'
    card.setAttribute('aria-haspopup','dialog')
    card.onclick = () => detalhes({nome:item.nome, texto:item.texto})
  }
  card.className = 'servico'
  card.innerHTML = `<span class="personagem" aria-hidden="true"></span>
    <span class="nome"></span><span class="beneficio"></span>
    <span class="seta-servico" aria-hidden="true">↗</span>`
  card.querySelector('.nome').textContent = item.nome
  card.querySelector('.beneficio').textContent = item.beneficio
  const personagem = card.querySelector('.personagem')
  const {arquivo, quadros, duracao, virada} = item.animacao
  personagem.style.setProperty('--folha-animacao', 'url(assets/servico-' + arquivo + '.webp)')
  personagem.style.setProperty('--altura-animacao', (quadros + 1) * 100 + '%')
  personagem.style.setProperty('--quadros', quadros)
  personagem.style.setProperty('--duracao', duracao + 's')
  if (virada) personagem.classList.add('virada')
  // Hover real apenas com mouse, para não manter um card tocado aceso.
  card.addEventListener('pointerenter', e => {
    if (e.pointerType === 'mouse') card.classList.add('mouse')
  })
  card.addEventListener('pointerleave', () => card.classList.remove('mouse'))
  cards.push(card)
  $('#areas').append(card)
})
prepararOnda($('#falar'), true)

function prepararContato() {
  const botao = $('#copiar-email')
  const aviso = $('#aviso-email')
  const campo = aviso.querySelector('input')
  let fechar
  function posicionar() {
    const alvo = botao.getBoundingClientRect()
    const largura = document.documentElement.clientWidth
    const altura = window.innerHeight
    const acima = alvo.top - aviso.offsetHeight - 12
    aviso.style.left = Math.max(12, Math.min(alvo.right - aviso.offsetWidth, largura - aviso.offsetWidth - 16)) + 'px'
    aviso.style.top = Math.max(12, Math.min(acima >= 12 ? acima : alvo.bottom + 12, altura - aviso.offsetHeight - 16)) + 'px'
  }
  campo.addEventListener('click', () => campo.select())
  aviso.addEventListener('toggle', () => {
    const aberto = aviso.matches(':popover-open')
    botao.setAttribute('aria-expanded', String(aberto))
    if (aberto) {
      window.addEventListener('resize', posicionar)
      window.addEventListener('scroll', posicionar)
    } else {
      clearTimeout(fechar)
      window.removeEventListener('resize', posicionar)
      window.removeEventListener('scroll', posicionar)
    }
  })
  botao.addEventListener('click', async () => {
    let copiado = false
    try {
      await navigator.clipboard.writeText(campo.value)
      copiado = true
    } catch {
      // Sem permissão, manter o endereço disponível para seleção manual.
    }
    $('#resultado-email').textContent = copiado ? '✓ E-MAIL COPIADO!' : 'COPIE O E-MAIL'
    aviso.querySelector('p').textContent = copiado
      ? 'O endereço foi copiado para sua área de transferência.'
      : 'A cópia automática falhou. Selecione o endereço e copie manualmente.'
    aviso.showPopover({source: botao})
    posicionar()
    campo.setAttribute('aria-describedby','resultado-email')
    campo.focus({preventScroll:true})
    campo.select()
    clearTimeout(fechar)
    fechar = setTimeout(() => aviso.hidePopover(), 4000)
  })
}
prepararContato()
