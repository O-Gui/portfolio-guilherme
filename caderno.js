'use strict'

;(() => {
  const area=document.querySelector('#caderno')
  const tela=area.querySelector('canvas')
  const g=tela.getContext('2d')
  const capa=document.querySelector('#cortina-caderno')
  const iniciar=document.querySelector('#iniciar-caderno')
  const beneficios=document.querySelector('#beneficios-caderno')
  const dialogo=document.querySelector('#premio-caderno')
  const papel=carregar('caderno.svg')
  const fundo=document.createElement('canvas')
  const chao=219, inicio=304, fim=704, alvo=914, ponta=106
  const grafite='#19172a'
  let estado, x, queda, tempo, tracos, ponte, pose
  let ponteiro=null, tecla=null, visivel=false, pedido=0, anterior=0

  function soltar(){
    if(ponteiro!==null && area.hasPointerCapture(ponteiro)) area.releasePointerCapture(ponteiro)
    ponteiro=tecla=null
  }
  function restaurar(caiu=false){
    soltar()
    estado='espera'
    x=122
    tempo=queda=pose=0
    tracos=[]
    ponte=inicio
    capa.hidden=false
    iniciar.textContent=caiu?'Tente de novo':toque.matches?'Toque e segure':'Clique e segure'
    area.setAttribute('aria-label',iniciar.textContent)
    sincronizarCaderno()
    pintar()
  }
  function iniciarFase(){
    if(area.disabled || poseFinal || document.querySelector('dialog[open]')) return false
    if(estado==='espera'){
      if(!document.dispatchEvent(new Event('iniciar-caderno',{cancelable:true}))) return false
      estado='andando'
      capa.hidden=true
      area.setAttribute('aria-label','Segure para desenhar')
      sincronizarCaderno()
    }
    return estado==='andando'
  }
  function pressionado(){return ponteiro!==null || tecla!==null}
  area.onpointerdown=e=>{
    if(!e.isPrimary || e.button!==0 || ponteiro!==null || !iniciarFase()) return
    ponteiro=e.pointerId
    area.setPointerCapture(ponteiro)
  }
  area.onpointerup=area.onpointercancel=area.onlostpointercapture=e=>{
    if(e.pointerId===ponteiro) ponteiro=null
  }
  // Impede que soltar o dedo após vencer gere um clique no link recém-exibido.
  area.addEventListener('touchend',e=>e.preventDefault(),{passive:false})
  area.oncontextmenu=e=>e.preventDefault()
  area.onkeydown=e=>{
    if(![' ','Enter'].includes(e.key)) return
    e.preventDefault()
    if(!e.repeat && !tecla && iniciarFase()) tecla=e.key
  }
  area.onkeyup=e=>{if(e.key===tecla) tecla=null}
  area.onblur=()=>{tecla=null}
  window.addEventListener('blur',soltar)

  // Apenas o trecho contínuo ligado à margem esquerda sustenta a travessia.
  // Recomeçar o desenho após uma falha não preenche o espaço anterior.
  function avancar(dt){
    tempo+=dt
    if(estado==='caindo'){
      queda+=dt
      if(queda>.56) restaurar(true)
      return
    }
    const de=x+ponta
    x+=128*dt
    if(pressionado() && de<fim){
      const ate=Math.min(x+ponta,fim)
      const ultimo=tracos[tracos.length-1]
      if(ultimo && ultimo.ate===de) ultimo.ate=ate
      else tracos.push({de,ate})
      if(de<=ponte) ponte=Math.max(ponte,ate)
    }
    if(ponte<fim && x>ponte+8){
      estado='caindo'
      soltar()
    } else if(x+26>=alvo-27){
      estado='vitoria'
      soltar()
      pose=reduzir.matches?11:10
      if(!reduzir.matches) setTimeout(()=>{pose=11;pintar()},130)
      setTimeout(()=>mostrar(true),reduzir.matches?180:590)
    }
  }

  function linha(de,ate){
    const a=Math.round(de), b=Math.round(ate)
    g.fillStyle=grafite
    g.fillRect(a,chao-2,b-a,4)
    const l=Math.max(a,inicio)
    if(l>=b) return
    g.fillRect(l,chao+9,b-l,2)
    for(let i=l;i<b;i+=12){
      for(let j=0;j<5 && i+j*2<b;j++)
        g.fillRect(i+j*2,chao+8-j*2,Math.min(4,b-i-j*2),2)
    }
  }
  // Ponta na origem. Cada polígono forma uma face do lápis.
  function lapis(){
    function face(c,pontos){
      g.beginPath()
      g.moveTo(...pontos[0])
      for(const p of pontos.slice(1)) g.lineTo(...p)
      g.closePath()
      g.fillStyle=c
      g.fill()
    }
    face('#ff7674',[[-81,-66],[-65,-82],[-55,-72],[-71,-56]])
    face('#ba3441',[[-81,-66],[-75,-72],[-65,-62],[-71,-56]])
    face('#e5effc',[[-72,-56],[-56,-72],[-49,-65],[-65,-49]])
    face('#7a8195',[[-72,-56],[-66,-62],[-59,-55],[-65,-49]])
    face('#ffcc10',[[-65,-49],[-49,-65],[-12,-28],[-28,-12]])
    face('#fff699',[[-53,-61],[-49,-65],[-12,-28],[-16,-24]])
    face('#e98709',[[-65,-49],[-59,-55],[-22,-18],[-28,-12]])
    face('#ffce86',[[-28,-12],[-22,-18],[-16,-24],[-12,-28],[0,0]])
    face(grafite,[[-12,-5],[-5,-12],[0,0]])
    g.lineWidth=3
    g.strokeStyle=grafite
    g.stroke(new Path2D('M0 0L-28 -12L-82 -66L-66 -82L-12 -28ZM-72 -56L-56 -72M-65 -49L-49 -65M-28 -12L-24 -19L-18 -21L-12 -28'))
  }
  // Um quadro por passada, na mesma grade de 2 px do personagem original.
  const poses=[]
  function prepararArtista(){
    const tinta='#090915', moletom='#30385f', sombra='#1c2142'
    const pernas=[
      [-13,0,-10,-19, 12,0, 9,-17],
      [-16,-3,-12,-18, 8,0, 6,-17],
      [-13,-7,-5,-18, 4,0, 3,-17],
      [-5,-6,3,-19, 0,0, 0,-17],
      [3,-4,8,-19,-5,0,-4,-17],
      [10,-2,11,-18,-9,0,-7,-17]
    ]
    for(let i=0;i<12;i++){
      const quadro=document.createElement('canvas')
      quadro.width=64
      quadro.height=56
      const c=quadro.getContext('2d')
      c.imageSmoothingEnabled=false
      c.translate(24,54)
      const bloco=(cor,x,y,w,h)=>{c.fillStyle=cor;c.fillRect(x,y,w,h)}
      function forma(cor,pontos){
        c.fillStyle=cor
        c.fill(new Path2D(pontos))
      }
      function perna(px,py,joelho,altura,frente){
        const cor=frente?'#292938':'#1c1b2b'
        // O quadril acompanha o tronco. O pé de apoio fica na linha do papel.
        const quadril=-4
        const y=-17+(i%6===0?1:0)
        const k=Math.round((altura+py)/2)-1
        c.lineJoin='round'
        c.lineCap='butt'
        c.beginPath()
        c.moveTo(quadril,y)
        c.lineTo(joelho,k)
        c.lineTo(px,py-3)
        c.strokeStyle=tinta
        c.lineWidth=9
        c.stroke()
        c.strokeStyle=cor
        c.lineWidth=6
        c.stroke()
        bloco(tinta,px-4,py-5,9,5)
        bloco(tinta,px+4,py-4,5,4)
        bloco(cor,px-2,py-4,6,2)
        bloco('#e6e2dc',px-3,py-2,10,1)
      }
      const [ax,ay,ak,ah,bx,by,bk,bh]=pernas[i%6]
      const a=[ax,ay,ak,ah], b=[bx,by,bk,bh]
      perna(...(i<6?a:b),false)
      perna(...(i<6?b:a),true)
      c.translate(0,i%6===0?1:0)
      // Barra curta sobre o quadril e capuz baixo atrás do ombro.
      c.save()
      c.scale(1.15,1)
      forma(tinta,'M-12 -18L-11 -24L-8 -30L-4 -34L5 -35L10 -31L7 -24L5 -16L-4 -17Z')
      forma(sombra,'M-10 -20L-9 -24L-5 -31L4 -33L8 -30L4 -18Z')
      forma(moletom,'M-10 -21L-8 -26L-5 -31L3 -31L-2 -27L-5 -20Z')
      forma('#131425','M2 -27L6 -27L4 -18H0Z')
      c.restore()
      forma(tinta,'M-9 -30L-7 -34L-4 -36L4 -34L7 -32L-3 -29H-8Z')
      forma('#414974','M-7 -31L-4 -34L2 -33L-3 -31Z')
      c.drawImage(heroi,38,0,42,40,-4,-54,21,20)
      c.drawImage(heroi,38,40,34,4,-4,-34,17,2)
      poses.push(quadro)
    }
  }
  const manga=document.createElement('canvas')
  function prepararBraco(){
    manga.width=32
    manga.height=18
    const m=manga.getContext('2d')
    // A manga acompanha a diagonal entre o ombro e a mão no lápis.
    const paleta={x:'#090915',m:'#30385f',s:'#1c2142',l:'#454d78',p:'#ffb568',d:'#bb6036',h:'#ffda95'}
    const linhas=[
      '...xxxxx',
      '.xxllllmxx',
      'xlmmmmmmmmxx',
      'xmmmmmmmmmmmx',
      'xmmmmmmmmmmmmxx',
      'xsmmmmmmmmmmmmmxx',
      '.xssmmmmmmmmmmmmmx',
      '..xxssmmmmmmmmmmmmxx',
      '....xxssmmmmmmmmmmmmxxxxx',
      '......xxssmmmmmmmmmsxhpppx',
      '........xxssmmmmmmmsxpppppx',
      '..........xxssmmmmmsxppdddx',
      '............xxssmmssxpppppx',
      '..............xxssssxdppdx',
      '................xxxxxdddxx',
      '.....................xxx'
    ]
    for(let y=0;y<linhas.length;y++){
      for(let j=0;j<linhas[y].length;j++){
        const cor=paleta[linhas[y][j]]
        if(cor){m.fillStyle=cor;m.fillRect(j,y,1,1)}
      }
    }
  }



  function artista(){
    const cae=estado==='caindo'
    const baixo=pressionado() && x+ponta<fim
    const passo=estado==='espera'?0:Math.floor(tempo*10)%8
    const balanco=reduzir.matches?0:Math.round(Math.sin(tempo*15))
    g.save()
    g.translate(Math.round(x),chao+Math.round(queda*queda*880))
    if(cae && !reduzir.matches) g.rotate(queda*.72)
    if(pose || (x>=fim && !cae)){
      g.drawImage(heroi,(pose||passo)*96,0,96,104,-48,-100,96,104)
      g.restore()
      return
    }
    const quadro=estado==='espera'?0:Math.floor(tempo*14)%12
    g.drawImage(poses[quadro],-48,-108,128,112)
    g.save()
    g.translate(ponta,0)
    if(!baixo){
      g.translate(-52,-52)
      g.rotate(-.25)
      g.translate(52,52)
    }
    g.scale(.89,.89)
    lapis()
    g.restore()
    g.translate(12,balanco-1)
    g.drawImage(manga,-10,-66,64,36)
    g.restore()
  }
  function pintar(){
    g.imageSmoothingEnabled=false
    g.setTransform(tela.width/1024,0,0,1,0,0)
    g.drawImage(fundo,0,0)
    for(const t of tracos) linha(t.de,t.ate)
    if(!pose){
      const giro=reduzir.matches?1:Math.abs(Math.cos(Math.floor(tempo*12)*Math.PI/12))
      const w=Math.round(10+48*giro)
      g.drawImage(itens,225,0,58,59,alvo-Math.round(w/2),152,w,59)
    }
    artista()
    if(pressionado() && x+ponta<fim && !reduzir.matches){
      g.fillStyle=grafite
      for(let i=0;i<4;i++){
        const t=(tempo*3+i*.25)%1
        g.fillRect(Math.round(x+ponta-26*t),chao-4-Math.round(10*Math.sin(t*Math.PI)),3,3)
      }
    }
  }
  function emCurso(){return estado==='andando'||estado==='caindo'}
  function atualizar(agora){
    pedido=0
    if(!anterior) anterior=agora
    if(agora-anterior>=1000/30-1){
      avancar(Math.min((agora-anterior)/1000,.08))
      anterior=agora
      pintar()
    }
    if(emCurso()) pedido=requestAnimationFrame(atualizar)
  }
  function sincronizarCaderno(){
    cancelAnimationFrame(pedido)
    pedido=anterior=0
    if(emCurso() && visivel && !document.hidden && !document.querySelector('dialog[open]')){
      pedido=requestAnimationFrame(atualizar)
    } else soltar()
  }
  function mostrar(ganhou){
    document.querySelector('#estado-caderno').textContent=ganhou?'FASE CONCLUÍDA!':'ILUSTRAÇÃO'
    dialogo.showModal()
    sincronizarCaderno()
  }
  beneficios.onclick=()=>{
    if(estado==='vitoria'||poseFinal) return
    if(document.dispatchEvent(new Event('iniciar-caderno',{cancelable:true}))) mostrar(false)
  }
  dialogo.querySelector('button').onclick=()=>dialogo.close()
  dialogo.onclose=()=>{
    if(estado==='vitoria') restaurar()
    else sincronizarCaderno()
  }
  function trocar(e){
    if(e.type==='keydown' && (e.repeat || !['Enter',' '].includes(e.key))) return
    if(estado==='vitoria'){
      e.preventDefault()
      e.stopImmediatePropagation()
    } else if(emCurso()) restaurar()
  }
  for(const outro of document.querySelectorAll('#jogo,#recife,#beneficios,#beneficios-recife,#timeline,#beneficios-video,#fabrica,#beneficios-fabrica')){
    outro.addEventListener('click',trocar,true)
    outro.addEventListener('keydown',trocar,true)
  }
  document.addEventListener('visibilitychange',sincronizarCaderno)
  new IntersectionObserver(([entrada])=>{
    visivel=entrada.isIntersecting
    sincronizarCaderno()
  }).observe(area)
  new ResizeObserver(()=>{
    tela.width=area.clientWidth<640?828:1024
    if(!area.disabled) pintar()
  }).observe(area)
  Promise.all([papel,heroi,itens].map(img=>img.decode())).then(()=>{
    fundo.width=1024
    fundo.height=324
    const c=fundo.getContext('2d')
    c.drawImage(papel,0,0)
    c.fillStyle='#ffbc08'
    for(let i=-3;i<=3;i++){
      c.save()
      c.translate(alvo,181)
      c.rotate(i*.48)
      c.fillRect(-2,-49,5,12)
      c.restore()
    }
    prepararArtista()
    prepararBraco()
    area.disabled=false
    restaurar()
  }).catch(()=>{iniciar.textContent='Não foi possível carregar a fase'})
})()
