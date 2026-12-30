'use strict'

// A floresta já está carregada. Seus controles e seu ciclo permanecem independentes.
;(() => {
  const area = document.querySelector('#recife')
  const canvas = area.querySelector('canvas')
  const g = canvas.getContext('2d')
  const mascara = document.querySelector('#cortina-recife')
  const iniciar = document.querySelector('#iniciar-recife')
  const beneficios = document.querySelector('#beneficios-recife')
  const dialogo = document.querySelector('#premio-recife')
  const mar = carregar('recife.webp')
  const sprites = carregar('nado.png')
  const dano = document.createElement('canvas')
  const superficie = 86, altura = 62, fundoMar = 257
  const alvo = {x:946, y:46}
  let estado = 'espera', nadador, peixe, tempo, respingo
  let animacao = 0, anterior = 0, naTela = true, pose = 0

  function restaurar(){
    tempo = 0
    pose = 0
    respingo = null
    nadador = {x:120, destino:120, y:135, vy:0, impulso:0, vermelho:0, contato:false}
    peixe = {x:540, sentido:1}
    estado = 'espera'
    mascara.hidden = false
    iniciar.textContent = toque.matches ? 'Toque para começar' : 'Clique para começar'
    area.setAttribute('aria-label',iniciar.textContent)
    sincronizarRecife()
    pintar()
  }

  // Somente iniciar uma fase descarta a partida anterior. Rolar não troca de fase.
  function pararFloresta(){
    if(!ativo) return
    ativo = false
    sincronizar()
    reiniciar()
    desenhar()
    cortina.hidden = false
    instrucao()
  }
  function trocar(evento){
    if(evento.type==='keydown' && (evento.repeat || !['Enter',' '].includes(evento.key))) return
    if(estado==='vitoria'){
      evento.preventDefault()
      evento.stopImmediatePropagation()
    } else if(estado==='nadando') restaurar()
  }
  jogo.addEventListener('click',trocar,true)
  jogo.addEventListener('keydown',trocar,true)

  // O caderno compartilha a mesma regra de troca entre partidas.
  document.addEventListener('iniciar-caderno',evento=>{
    trocar(evento)
    if(!evento.defaultPrevented) pararFloresta()
  })

  function comando(){
    if(area.disabled || poseFinal || document.querySelector('dialog[open]')) return
    if(estado==='espera'){
      pararFloresta()
      estado='nadando'
      mascara.hidden=true
      area.setAttribute('aria-label','Impulsionar nadador')
      sincronizarRecife()
      return
    }
    const n=nadador
    const imersao=(n.y+altura/2-superficie)/altura
    if(estado!=='nadando' || imersao<.3) return
    n.destino=Math.min(alvo.x,n.destino+145)
    n.impulso=.62
    n.vy=-226
  }

  function avancarRecife(dt){
    tempo+=dt
    const n=nadador
    const antes=n.y
    n.impulso=Math.max(0,n.impulso-dt)
    n.vermelho=Math.max(0,n.vermelho-dt)
    n.x=Math.min(n.destino,n.x+dt*248)
    // A corrente limita a descida debaixo d'água. No ar, a queda é livre.
    n.vy+=dt*(n.y<superficie ? 620 : 360)
    if(n.y>=superficie) n.vy=Math.min(n.vy,48)
    n.y=Math.min(fundoMar,n.y+n.vy*dt)
    if(n.y>=fundoMar) n.vy=0
    if(n.y<39){n.y=39;n.vy=Math.max(0,n.vy)}
    if((antes<superficie)!==(n.y<superficie)) respingo={x:n.x, inicio:tempo}

    peixe.x+=peixe.sentido*102*dt
    if(peixe.x>=730 || peixe.x<=354){
      peixe.x=Math.min(730,Math.max(354,peixe.x))
      peixe.sentido*=-1
    }
    const tocando=Math.abs(n.x-peixe.x)<92 && Math.abs(n.y-183)<42
    if(tocando && !n.contato && !n.vermelho) n.vermelho=1
    n.contato=tocando
    // O alcance da cabeça define a coleta. No limite, o impulso continua vertical.
    return n.x+52>=alvo.x-26 && n.y-28<=alvo.y+27
  }

  const azul = document.createElement('canvas')
  const poseRecife = document.createElement('canvas')
  const algas = [
    [2,233,51,63],[232,292,31,24],[483,294,34,29],
    [679,269,39,47],[887,238,49,67],[957,213,33,21]
  ]
  // Nuvens e ilhas ocupam a mesma imagem. Recortar só o céu livre entre as copas.
  const ceu = new Path2D('M0 0H1024V46H894V44H788V24H672V43H360V30H276V43H166V38H105V31H33V30H0Z')
  function brisa(){
    const vento=Math.round(12*Math.sin(tempo*.48))
    g.save()
    g.clip(ceu)
    g.drawImage(mar,0,0,1024,48,vento,0,1024,48)
    if(vento>0) g.drawImage(mar,1024-vento,0,vento,48,0,0,vento,48)
    if(vento<0) g.drawImage(mar,0,0,-vento,48,1024+vento,0,-vento,48)
    g.restore()
    // A corrente desloca mais as pontas. As raízes permanecem presas ao recife.
    for(const [x,y,w,h] of algas){
      for(let j=0;j<h;j+=4){
        const deslocamento=Math.round(Math.min(5,h*.09)*(1-j/h)*Math.sin(tempo*2.2+x*.05-j*.028))
        if(!deslocamento) continue
        const faixa=Math.min(h-j,4)
        g.drawImage(mar,x-deslocamento,y+j,w,faixa,x,y+j,w,faixa)
      }
    }
  }

  const crista=[86, 88, 92, 89, 84, 81, 82, 86, 90, 92, 94, 90, 86, 82, 82, 84, 87, 90, 92, 93, 90, 86, 82, 82, 88, 90, 93, 92, 90, 84, 82, 82, 84, 89, 92, 94, 94, 91, 88, 84, 82, 83, 88, 92, 92, 88, 84, 82, 84, 87, 92, 92, 90, 85, 82, 83, 88, 92, 92, 87, 84, 82, 86, 88, 86]
  function onda(x){
    return reduzir.matches?0:Math.round(3*Math.sin(tempo*2.4+x*.04))
  }

  // Preparar só os pixels opacos dos sprites. O peixe permanece submerso.
  function prepararCores(){
    azul.width=sprites.width
    azul.height=512
    const tinta=azul.getContext('2d')
    tinta.drawImage(sprites,0,0,960,192,0,0,960,192)
    tinta.drawImage(poseRecife,0,192)
    tinta.drawImage(sprites,0,192,84,54,256,192,84,54)
    tinta.drawImage(dano,0,320)
    tinta.globalCompositeOperation='source-atop'
    tinta.fillStyle='rgba(0,145,223,.36)'
    tinta.fillRect(0,0,azul.width,azul.height)
  }

  function personagem(imagem,x,y,w,h,px,py){
    const faixa=y+(imagem===poseRecife?192:imagem===dano?320:0)
    if(py>=100){
      g.drawImage(azul,x,faixa,w,h,px,py,w,h)
      return
    }
    g.drawImage(imagem,x,y,w,h,px,py,w,h)
    if(py+h<73) return
    g.save()
    // Interpolar a altura da crista entre as faixas de 16 px do mar.
    g.beginPath()
    g.moveTo(px,py+h)
    for(let u=px;u<px+w;u+=2){
      const k=Math.floor(u/16)
      const nivel=Math.round(crista[k]+(crista[k+1]-crista[k])*(u%16)/16)+onda(k*16)
      g.lineTo(u,nivel)
      g.lineTo(u+2,nivel)
    }
    g.lineTo(px+w,py+h)
    g.closePath()
    g.clip()
    g.drawImage(azul,x,faixa,w,h,px,py,w,h)
    g.restore()
  }

  // Dois quadros de vitória: emerge e estende o polegar, com a outra mão na água.
  function prepararPose(){
    poseRecife.width=256
    poseRecife.height=128
    const p=poseRecife.getContext('2d')
    p.imageSmoothingEnabled=false
    // Braço ao fundo, na mesma grade de 2 px do personagem.
    const paleta={x:'#090714',m:'#303860',s:'#1a1e3b',p:'#ffb66b',d:'#c26b38',l:'#ffda94'}
    const braco=[
      '..........xx....',
      '.........xlpx...',
      '.........xppx...',
      '.........xppxxx.',
      '........xlpppppx',
      '........xpppdddx',
      '........xppppppx',
      '........xdppdddx',
      '........xxdddxx.',
      '......xxxxxxxxx.',
      '.....xxmmmmmssx.',
      'xxxxxxmmmmmsssx.',
      'xxxmmmmmmmmsssx.',
      'xmmmmmmmmmsssx..',
      'xmmmmmmmmssssx..',
      'xmmmmmmmssssx...',
      'xmmmmmmsssssx...',
      'xxsssssssssx....',
      '.xxsssssssx.....',
      '..xxxxxxxx......'
    ]
    for(let i=0;i<2;i++){
      p.save()
      p.translate(128*i+12,i?6:18)
      braco.forEach((linha,y)=>{
        for(let x=0;x<linha.length;x++){
          if(linha[x]==='.') continue
          p.fillStyle=paleta[linha[x]]
          p.fillRect(66+x*2,24+y*2+(i?0:6),2,2)
        }
      })
      // Preservar o sprite na escala original, excluindo a mão da corrida.
      p.drawImage(heroi,0,0,80,40,0,0,80,40)
      p.drawImage(heroi,0,40,74,4,0,40,74,4)
      p.drawImage(heroi,0,44,68,14,0,44,68,14)
      p.drawImage(heroi,0,58,62,8,0,58,62,8)
      p.drawImage(heroi,0,66,96,38,0,66,96,38)
      p.fillStyle='#63221d'
      p.fillRect(64,36,8,4)
      p.fillStyle='#fff5eb'
      p.fillRect(64,36,6,2)
      p.restore()
    }
  }

  function agua(){
    g.drawImage(mar,0,0)
    if(reduzir.matches) return
    brisa()
    for(let x=0;x<1024;x+=16){
      const dx=onda(x)
      g.drawImage(mar,x,73,16,28,x,73+dx,16,28)
    }
    for(let i=0;i<24;i++){
      const y=274-((i*97+tempo*(23+i%4*7))%169)
      const x=Math.round(32+i*41+6*Math.sin(tempo*2+i))
      const r=2+i%4
      g.strokeStyle='#affaffaa'
      g.lineWidth=2
      g.beginPath()
      g.arc(x,y,r,0,Math.PI*2)
      g.stroke()
      g.fillStyle='white'
      g.fillRect(x-1,Math.round(y)-r,2,2)
    }
    if(respingo && tempo-respingo.inicio<.42){
      const t=(tempo-respingo.inicio)/.42
      g.fillStyle='#edffff'
      for(let i=-4;i<=4;i++){
        g.fillRect(Math.round(respingo.x+i*(6+11*t)),Math.round(superficie-(32-Math.abs(i)*4)*4*t*(1-t)),5,4)
      }
    }
  }

  function pintar(){
    const n=nadador
    g.imageSmoothingEnabled=false
    g.setTransform(canvas.width/1024,0,0,1,0,0)
    agua()
    g.save()
    g.translate(Math.round(peixe.x),183)
    g.scale(peixe.sentido,1)
    g.drawImage(azul,256,192,84,54,-42,-27,84,54)
    g.restore()
    if(estado==='vitoria'){
      personagem(poseRecife,(pose-10)*128,0,128,128,Math.round(n.x)-64,6)
      return
    }
    const giro=reduzir.matches?1:Math.abs(Math.cos(Math.floor(tempo*12)*Math.PI/12))
    const w=Math.round(10+48*giro)
    g.drawImage(itens,225,0,58,59,Math.round(alvo.x-w/2),alvo.y-29,w,59)
    const frame=n.impulso>0 || n.x<n.destino ? Math.floor(tempo*12)%8 : 8+Math.floor(tempo*3)%2
    const folha=n.vermelho && (reduzir.matches || Math.floor(n.vermelho*6)%2) ? dano : sprites
    personagem(folha,(frame%6)*160,Math.floor(frame/6)*96,160,96,Math.round(n.x)-80,Math.round(n.y)-48)
  }

  function mostrar(ganhou){
    document.querySelector('#estado-recife').textContent=ganhou?'FASE CONCLUÍDA!':'DESIGN GRÁFICO'
    dialogo.showModal()
    sincronizarRecife()
  }
  function vencer(){
    estado='vitoria'
    pose=reduzir.matches?11:10
    pintar()
    if(!reduzir.matches) setTimeout(()=>{pose=11;pintar()},130)
    setTimeout(()=>mostrar(true),reduzir.matches?180:590)
  }
  function atualizar(agora){
    animacao=0
    if(!anterior) anterior=agora
    if(agora-anterior>=1000/30-1){
      let restante=Math.min(.08,(agora-anterior)/1000)
      anterior=agora
      while(restante>0){
        const dt=Math.min(1/120,restante)
        if(avancarRecife(dt)){vencer();return}
        restante-=dt
      }
      pintar()
    }
    animacao=requestAnimationFrame(atualizar)
  }
  function sincronizarRecife(){
    if(animacao) cancelAnimationFrame(animacao)
    animacao=anterior=0
    if(estado==='nadando' && naTela && !document.hidden && !document.querySelector('dialog[open]')){
      animacao=requestAnimationFrame(atualizar)
    }
  }
  area.onclick=comando
  area.onkeydown=e=>{
    if(e.key===' ' || e.key==='Enter'){
      e.preventDefault()
      if(!e.repeat) comando()
    }
  }
  beneficios.onclick=()=>{
    if(estado==='vitoria' || poseFinal) return
    if(ativo) pararFloresta()
    mostrar(false)
  }
  dialogo.querySelector('button').onclick=()=>dialogo.close()
  dialogo.onclose=()=>{
    if(estado==='vitoria') restaurar()
    else sincronizarRecife()
  }
  janela.addEventListener('close',sincronizarRecife)
  document.querySelector('#beneficios').addEventListener('click',e=>{
    if(estado==='vitoria') e.stopImmediatePropagation()
  },true)
  document.querySelector('#beneficios').addEventListener('click',sincronizarRecife)
  document.addEventListener('visibilitychange',sincronizarRecife)
  new IntersectionObserver(([entrada])=>{
    naTela=entrada.isIntersecting
    sincronizarRecife()
  }).observe(area)
  new ResizeObserver(()=>{
    canvas.width=area.clientWidth<640?828:1024
    if(!area.disabled) pintar()
  }).observe(area)
  Promise.all([mar,sprites,itens,heroi].map(img=>img.decode())).then(()=>{
    dano.width=sprites.width
    dano.height=sprites.height
    const tinta=dano.getContext('2d')
    tinta.drawImage(sprites,0,0)
    tinta.globalCompositeOperation='source-atop'
    tinta.fillStyle='#ff2020b8'
    tinta.fillRect(0,0,dano.width,dano.height)
    prepararPose()
    prepararCores()
    area.disabled=false
    restaurar()
  }).catch(()=>{iniciar.textContent='Não foi possível carregar a fase'})
})()
