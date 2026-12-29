'use strict'
const jogo = document.querySelector('#jogo')
const tela = jogo.querySelector('canvas')
const ctx = tela.getContext('2d')
const cortina = document.querySelector('#cortina')
const janela = document.querySelector('dialog')
const premio = document.querySelector('#premio')
let poseFinal = 0
const reduzir = matchMedia('(prefers-reduced-motion: reduce)')
const toque = matchMedia('(pointer:coarse)')
const piso = 263
const moeda = {x:946, y:165}
const blocos = [
  {x:200, fim:260, y:230},
  {x:310, fim:380, y:222},
  {x:730, fim:800, y:222},
  {x:865, fim:1024, y:198}
]
const larguraPe = 16
const raioMonstro = 38
const limiteEsq = blocos[1].fim + raioMonstro
const limiteDir = blocos[2].x - raioMonstro
const carregar = nome => {
  const imagem = new Image()
  imagem.src = 'assets/' + nome
  return imagem
}
const fundo = carregar('floresta.webp')
const itens = carregar('itens.png')
const heroi = carregar('jogador.png')
let jogador, monstro, tempo, ultimo, pedido, visivel = true, ativo = false, pronto = false
let compacto = false

function reiniciar(){
  tempo = 0
  jogador = {x:106, y:piso, vy:0, apoiado:true, dano:0, recuo:0}
  monstro = {x:558, sentido:-1}
}

function avancar(dt){
  tempo += dt
  const p = jogador
  const m = monstro
  m.x += m.sentido * 82 * dt
  if (m.x <= limiteEsq || m.x >= limiteDir){
    m.x = Math.max(limiteEsq,Math.min(limiteDir,m.x))
    m.sentido *= -1
  }
  p.dano = Math.max(0,p.dano-dt)
  const anterior = p.y
  // Mesmo ápice, com menos tempo no ar e menor alcance horizontal.
  p.vy += 1300 * dt
  p.y += p.vy * dt
  p.x += (p.recuo > 0 ? -164 : 116) * dt
  p.recuo = Math.max(0,p.recuo-dt)

  // A lateral bloqueia o avanço até os pés passarem do topo.
  let apoio = piso
  for (const b of blocos){
    if (p.x+larguraPe <= b.x || p.x-larguraPe >= b.fim) continue
    if (anterior <= b.y+.01 || p.y <= b.y) apoio = b.y
    else if (p.x < b.x) p.x = b.x-larguraPe
    else p.x = b.fim+larguraPe
  }
  p.apoiado = p.y >= apoio && p.vy >= 0
  if (p.apoiado){p.y=apoio;p.vy=0}

  // Uma batida não dá passagem pelo monstro. Preso na cerca, ainda é possível saltar.
  const distancia = m.x-p.x
  if (p.y > piso-42 && Math.abs(distancia) < raioMonstro+larguraPe){
    if (distancia >= 0){
      p.x = Math.max(blocos[1].fim+larguraPe,m.x-raioMonstro-larguraPe)
      if (!p.dano) p.recuo=.16
    } else {
      // Se já passou pelo centro no ar, o monstro muda de direção ao tocar as costas.
      m.sentido=-1
    }
    if (!p.dano) p.dano=1
  }
  // Se o salto passar por cima do alvo, aterrissar na moeda no mesmo passo.
  if (p.x >= moeda.x){
    p.x=moeda.x
    p.y=blocos[3].y
    return true
  }
  return p.x+18 >= moeda.x-26 && p.y >= moeda.y-27 && p.y-87 <= moeda.y+27
}

function ambiente(){
  ctx.drawImage(fundo,0,0)
  if (reduzir.matches) return
  const fase = tempo%2
  if (fase < .55){
    const vento = Math.round(4*Math.sin(fase/.55*Math.PI*2))
    for (const [x,y,w,h] of [[45,4,76,28],[206,0,60,26],[399,6,74,34],[633,5,64,27],[829,6,80,28],[298,187,39,23],[690,174,59,29]]){
      ctx.drawImage(fundo,x,y,w,h,x+vento,y,w,h)
    }
  }
  ctx.save()
  ctx.globalCompositeOperation='screen'
  const luz=ctx.createLinearGradient(0,12,0,246)
  luz.addColorStop(0,'#fffba900')
  luz.addColorStop(.38,'#fff9aa54')
  luz.addColorStop(1,'#fff7a800')
  ctx.fillStyle=luz
  for (const [x,w] of [[511,13],[542,42],[616,20],[659,8],[709,46]]){
    const dx=Math.sin(tempo*.7+x*.03)*19
    ctx.beginPath()
    ctx.moveTo(x+dx,12)
    ctx.lineTo(x+w+dx,12)
    ctx.lineTo(x+w*2-110+dx*2,246)
    ctx.lineTo(x-135+dx*2,246)
    ctx.fill()
  }
  ctx.restore()
}

function desenhar(){
  ctx.imageSmoothingEnabled=false
  ctx.setTransform(tela.width/1024,0,0,1,0,0)
  ambiente()
  const sprite=(u,w,h,x,y,l=w,a=h)=>ctx.drawImage(itens,u,0,w,h,Math.round(x),Math.round(y),l,a)
  sprite(0,64,36,198,229)
  for(const x of [309,729]) sprite(66,72,42,x,221)
  sprite(286,159,119,865,194,159,130)
  sprite(140,83,49,monstro.x-41,216)
  const giro=reduzir.matches?1:Math.abs(Math.cos(Math.floor(tempo*12)*Math.PI/12))
  const largura=Math.round(10+48*giro)
  if (!poseFinal) sprite(225,58,59,moeda.x-largura/2,moeda.y-29,largura,59)
  const p=jogador
  const quadro=poseFinal || (p.apoiado?Math.floor(tempo*10)%8:(p.vy<0?8:9))
  const imagem=p.dano && (reduzir.matches || Math.floor(p.dano*6)%2) ? vermelho : heroi
  const w=compacto?110:96
  ctx.drawImage(imagem,quadro*96,0,96,104,Math.round(p.x-w/2),Math.round(p.y-96),w,100)
}

function quadro(agora){
  pedido=0
  if (!ativo || !visivel || document.hidden || janela.open) return
  if (!ultimo) ultimo=agora
  const delta=agora-ultimo
  if (delta>=1000/30-1){
    ultimo=agora
    let restante=Math.min(delta/1000,.08)
    while(restante>0){
      const dt=Math.min(restante,1/120)
      if(avancar(dt)){concluir();return}
      restante-=dt
    }
    desenhar()
  }
  pedido=requestAnimationFrame(quadro)
}
function sincronizar(){
  if(pedido) cancelAnimationFrame(pedido)
  pedido=ultimo=0
  if(ativo && visivel && !document.hidden && !janela.open) pedido=requestAnimationFrame(quadro)
}
function instrucao(){
  const frase=toque.matches?'Toque para começar':'Clique para começar'
  document.querySelector('#iniciar').textContent=frase
  jogo.setAttribute('aria-label',ativo?'Pular':frase)
}
function acao(){
  if(!pronto || janela.open || poseFinal) return
  if (!ativo){
    ativo=true
    cortina.hidden=true
    instrucao()
    sincronizar()
  } else if(jogador.apoiado){
    jogador.vy=-515
    jogador.recuo=0
    jogador.apoiado=false
  }
}
function mostrarBeneficios(){
  document.querySelector('#resultado').textContent='Serviços'
  janela.showModal()
  sincronizar()
}
function concluir(){
  ativo=false
  jogador.y=blocos[3].y
  jogador.dano=0
  poseFinal=reduzir.matches?11:10
  desenhar()
  if(!reduzir.matches) setTimeout(()=>{
    poseFinal=11
    desenhar()
  },130)
  setTimeout(()=>premio.showModal(),reduzir.matches?180:590)
}
premio.querySelector('button').onclick=()=>premio.close()
premio.onclose=()=>{
  poseFinal=0
  reiniciar()
  desenhar()
  cortina.hidden=false
  instrucao()
}
jogo.onclick=acao
jogo.onkeydown=e=>{
  if(e.key===' ' || e.key==='Enter'){
    e.preventDefault()
    if(!e.repeat) acao()
  }
}
document.querySelector('#beneficios').onclick=()=>{if(!poseFinal) mostrarBeneficios()}
document.querySelector('#sair').onclick=document.querySelector('#voltar').onclick=()=>janela.close()
janela.onclose=sincronizar
document.addEventListener('visibilitychange',sincronizar)
new IntersectionObserver(([entrada])=>{
  visivel=entrada.isIntersecting
  sincronizar()
}).observe(jogo)
function dimensionar(){
  compacto=jogo.clientWidth<640
  tela.width=compacto?828:1024
  if(pronto) desenhar()
}
new ResizeObserver(dimensionar).observe(jogo)
const vermelho=document.createElement('canvas')
Promise.all([fundo,itens,heroi].map(img=>img.decode())).then(()=>{
  vermelho.width=heroi.width
  vermelho.height=heroi.height
  const tinta=vermelho.getContext('2d')
  tinta.drawImage(heroi,0,0)
  tinta.globalCompositeOperation='source-atop'
  tinta.fillStyle='#ff2020b8'
  tinta.fillRect(0,0,vermelho.width,vermelho.height)
  reiniciar()
  pronto=true
  jogo.disabled=false
  dimensionar()
  instrucao()
}).catch(()=>{document.querySelector('#iniciar').textContent='Não foi possível carregar a fase'})
