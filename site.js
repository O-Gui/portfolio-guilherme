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
  $('dialog p').textContent = texto
  $('#externo').hidden = !url
  $('#externo').href = url || ''
  modal.showModal()
}
const movimentoBanner = matchMedia('(any-hover:hover) and (prefers-reduced-motion:no-preference)')
function prepararBanner(card) {
  const arte = card.querySelector('.art')
  function mover(event) {
    if (!movimentoBanner.matches || event.pointerType !== 'mouse') return
    const box = card.getBoundingClientRect()
    const x = 2 * (event.clientX - box.left) / box.width - 1
    const y = Math.min(1, 2 * (event.clientY - box.top) / arte.offsetHeight - 1)
    arte.style.setProperty('--yaw', x * 5 + 'deg')
    arte.style.setProperty('--pitch', -y * 4 + 'deg')
    arte.style.setProperty('--roll', x * 1.4 + 'deg')
    arte.classList.add('ativa')
  }
  const parar = () => arte.classList.remove('ativa')
  card.addEventListener('pointerenter', mover)
  card.addEventListener('pointermove', mover)
  card.addEventListener('pointerleave', parar)
  card.addEventListener('pointercancel', parar)
  window.addEventListener('blur', parar)
  movimentoBanner.addEventListener('change', parar)
}
function listar(lista, grade) {
  lista.forEach(item => {
    const card = document.createElement('button')
    card.innerHTML = '<div class="art"></div><h3></h3><small></small>'
    aplicarCapa(card.firstChild, item.banner || item.capa)
    card.querySelector('h3').textContent = item.curto || item.nome
    card.lastChild.textContent = item.tipo || ''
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


