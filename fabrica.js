'use strict'

;(() => {
  const area=document.querySelector('#fabrica')
  const tela=area.querySelector('canvas')
  const g=tela.getContext('2d')
  const capa=document.querySelector('#cortina-fabrica')
  const iniciar=document.querySelector('#iniciar-fabrica')
  const premio=document.querySelector('#premio-fabrica')
  const fundo=document.createElement('canvas')
  const preto='#0a0e19', lima='#b6ff10', metal='#929fb5'
  const piso=116, partida=80, alvo=472, etapas=16, passo=(alvo-24-partida)/etapas
  let estado='espera', posicao=0, cliques=0, fim=0
  let visivel=false, pedido=0, anterior=0
  const ret=(c,cor,x,y,w,h)=>{c.fillStyle=cor;c.fillRect(x,y,w,h)}
  function forma(c,cor,d,borda=0){
    const p=new Path2D(d)
    c.fillStyle=cor
    c.fill(p)
    if(borda){
      c.strokeStyle=preto
      c.lineWidth=borda
      c.stroke(p)
    }
  }
  function disco(c,cor,x,y,r){
    c.fillStyle=cor
    c.beginPath()
    c.arc(x,y,r,0,Math.PI*2)
    c.fill()
  }
  function eixo(c,x,y){
    disco(c,preto,x,y,9)
    disco(c,'#c7d3e2',x,y,7)
    disco(c,'#76839a',x,y+1,6)
    disco(c,preto,x,y,4)
    ret(c,'#465066',x-2,y-3,4,3)
  }
  function engrenagem(x,y,r,dentes,angulo){
    g.save()
    g.translate(x,y)
    g.rotate(angulo)
    const passo=Math.PI*2/dentes
    const perfil=new Path2D()
    for(let i=0;i<dentes;i++){
      for(const [t,h] of [[0,.8],[.08,1],[.48,1],[.56,.8]]){
        const a=(i+t)*passo
        perfil.lineTo(Math.cos(a)*r*h,Math.sin(a)*r*h)
      }
    }
    perfil.closePath()
    g.lineWidth=3
    g.strokeStyle=preto
    g.stroke(perfil)
    g.fillStyle='#b4bfd3'
    g.fill(perfil)
    g.scale(.94,.94)
    g.fillStyle='#748197'
    g.fill(perfil)
    disco(g,preto,0,0,r*.68)
    disco(g,'#212936',0,0,r*.6)
    for(let i=0;i<6;i++){
      g.rotate(Math.PI/3)
      ret(g,'#657187',-3,0,6,r*.7)
      ret(g,'#909db3',-3,0,1,r*.7)
    }
    eixo(g,0,0)
    g.restore()
  }
  function prepararFundo(){
    fundo.width=512
    fundo.height=162
    const c=fundo.getContext('2d')
    const r=(...args)=>ret(c,...args)
    r('#121924',0,0,512,162)
    for(let y=0;y<120;y+=40){
      for(let x=-(y%80?34:7);x<512;x+=70){
        r('#384454',x,y,69,39)
        r('#263140',x+1,y+2,68,37)
        r('#202a38',x+1,y+33,68,6)
        r('#121d2a',x+4,y+5,2,2)
        r('#465262',x+5,y+7,2,1)
        r('#131c29',x+64,y+32,2,2)
      }
    }
    for(const x of [101,196,351,452]){
      r('#121b29',x,0,9,117)
      r('#394456',x+2,0,4,117)
      r('#4d596e',x+2,0,1,117)
    }
    for(const [x,y] of [[68,88],[175,2],[311,85],[483,57]]){
      for(let i=0;i<5;i++){
        r('#435064',x,y+i*4,23,3)
        r('#121b27',x,y+i*4,23,2)
      }
    }
    const tubo=new Path2D('M34 69V37H124L133 46V76L140 83H148L155 90V118')
    for(const [cor,w] of [[preto,13],['#4c791b',9],['#88cd11',6],['#c3ff3c',2]]){
      c.lineWidth=w
      c.strokeStyle=cor
      c.stroke(tubo)
    }
    for(const [x,y,a] of [[59,37,0],[87,37,0],[133,58,1],[155,102,1]]){
      c.save()
      c.translate(x,y)
      c.rotate(a*Math.PI/2)
      r(preto,-4,-8,9,16)
      r(metal,-3,-6,6,11)
      r('#454f61',-3,0,6,5)
      r('#ccd9eb',-3,-5,6,2)
      c.restore()
    }
    // Reservatório e tubulação de retorno.
    for(const y of [61,92]){
      r(preto,0,y,28,12)
      r('#65768c',0,y+2,28,7)
      r('#becce1',0,y+3,28,2)
    }
    r(preto,14,29,40,89)
    r('#59657b',16,31,36,86)
    r('#141e27',19,37,30,68)
    r('#365416',21,39,26,64)
    r('#78ba0e',22,52,24,50)
    r('#bdfc1c',22,51,24,3)
    r('#e7ff9d',25,44,2,45)
    for(const y of [30,103]){
      r(preto,10,y-3,47,13)
      r('#6f7c90',12,y-1,43,9)
      r('#bec9db',12,y,43,2)
      for(let x=17;x<55;x+=29) r('#27354a',x,y+3,3,3)
    }
    // Diagrama de automação no monitor.
    r(preto,363,13,98,57)
    r('#65738a',365,15,94,53)
    r('#374558',366,17,92,51)
    r('#101b22',369,19,86,45)
    for(let y=20;y<64;y+=3) r('#17292b',370,y,84,1)
    for(const x of [173,338,480]){
      r(preto,x-3,0,6,20)
      r('#68778b',x-1,0,2,19)
      forma(c,'#647184','M'+(x-16)+' 29l7 -12h18l7 12Z',2)
      r('#aebad2',x-8,18,10,2)
      r(preto,x-18,28,36,5)
      r('#ecff9c',x-12,29,24,2)
      const luz=c.createLinearGradient(0,31,0,103)
      luz.addColorStop(0,'#c2fc493d')
      luz.addColorStop(1,'#beff4200')
      forma(c,luz,'M'+(x-12)+' 31h24l24 73h-72Z')
    }
    // Estrutura fixa e roletes da esteira.
    for(let x=22;x<500;x+=73){
      r(preto,x,144,24,18)
      r('#465365',x+3,151,18,11)
      r('#748298',x+3,156,18,2)
    }
    forma(c,'#65748a','M16 116H496L505 119L511 128V139L504 148L496 151H16L8 148L1 139V128L7 119Z',3)
    r('#c2cbd8',16,116,480,4)
    r('#343d50',14,144,484,5)
    r(preto,14,121,484,24)
    r('#303b4a',17,123,478,20)
    r('#424e60',17,124,478,3)
    eixo(c,16,133)
    eixo(c,496,133)
  }
  function maquinas(ligada,distancia){
    const cor=ligada?lima:'#80b738'
    const r=(...args)=>ret(g,...args)
    const giro=reduzir.matches?0:distancia/34
    engrenagem(278,39,37,12,giro)
    engrenagem(229,62,21,7,-giro*12/7+.22)
    engrenagem(321,76,24,8,-giro*1.5+.15)
    if(ligada){
      for(const x of [173,338,480]) r(lima,x-16,31,32,2)
      r('#d5ff45',22,51,24,3)
    }
    for(let i=0;i<8;i++){
      r('#cff85b',30+(i*7)%14,98-Math.floor((i*13+giro*5)%40),2,2)
    }
    for(let i=0;i<etapas;i++){
      r(i<Math.floor(posicao)?lima:'#42545b',374+i*4,58,3,2)
    }
    g.strokeStyle=cor
    g.lineWidth=1.5
    g.stroke(new Path2D('M375 34H390V48H375ZM390 41H404L413 32L422 41L413 50L404 41M413 32V25H440V33M422 41H433'))
    forma(g,cor,'M380 37L387 41L380 45Z')
    g.save()
    g.translate(440,41)
    g.rotate(giro)
    for(let i=0;i<8;i++){
      g.rotate(Math.PI/4)
      r(cor,-1.5,-9,3,5)
    }
    disco(g,cor,0,0,7)
    disco(g,'#102026',0,0,3)
    g.restore()
    // Os frisos e as setas deslocam-se exatamente como os pés.
    for(let x=17+distancia%12;x<496;x+=12) r('#465065',x,116,1,5)
    g.save()
    g.beginPath()
    g.rect(27,123,458,20)
    g.clip()
    for(let x=distancia%57-15;x<490;x+=57){
      r('#182130',x-13,123,2,20)
      r('#505f73',x-11,123,1,20)
      for(const dx of [0,8]){
        for(let j=0;j<6;j++){
          r(cor,x+dx+j,127+j,5,1)
          r(cor,x+dx+j,138-j,5,1)
        }
      }
    }
    g.restore()
  }
  function personagem(x){
    if(estado==='vitoria'){
      const frame=reduzir.matches||fim>.13?11:10
      g.drawImage(heroi,frame*96,0,96,104,x-24,piso-51,48,52)
      return
    }
    // Postura de descanso, sem quadros de caminhada.
    g.save()
    g.translate(x,piso)
    const r=(...args)=>ret(g,...args)
    forma(g,'#262634','M-9 -20H7L8 -3H0L-2 -12L-4 -3H-11Z',2)
    for(const dx of [-12,0]){
      r(preto,dx,-5,12,5)
      r('#f5eedf',dx+1,-2,10,1)
    }
    forma(g,'#262d52','M-10 -17L-10 -29L-6 -35H4L9 -31V-17Z',2)
    r('#131222',3,-32,4,15)
    forma(g,'#393f6b','M-12 -29L-11 -34L-6 -36L1 -34L-5 -29Z',1.5)
    g.drawImage(heroi,38,0,42,40,-10,-54,21,20)
    g.drawImage(heroi,38,40,34,4,-10,-34,17,2)
    forma(g,'#ffb266','M-9 -17H-2V-11L-7 -10L-10 -13Z',1.5)
    forma(g,'#303861','M-11 -16L-10 -28L-7 -31L-2 -30L0 -26L-1 -16Z',1.6)
    r('#202440',-10,-19,9,3)
    r('#485278',-8,-28,2,7)
    g.restore()
  }
  function pintar(){
    const distancia=Math.round(posicao*passo)
    const venceu=estado==='vitoria'
    g.setTransform(tela.width/512,0,0,2,0,0)
    g.imageSmoothingEnabled=false
    g.drawImage(fundo,0,0)
    maquinas(posicao<cliques,distancia)
    if(!venceu){
      const giro=reduzir.matches?1:Math.abs(Math.cos(posicao*Math.PI))
      const w=Math.round(5+24*giro)
      const y=99-Math.round(3*(1-giro))
      g.drawImage(itens,225,0,58,59,alvo-Math.round(w/2),y-15,w,30)
    }
    if(!venceu || (!reduzir.matches && fim<.36)){
      g.save()
      g.translate(alvo,99)
      for(let i=-3;i<=3;i++){
        g.save()
        g.rotate(i*.48)
        ret(g,i%2?'#ffcb18':'#fffb87',-1,-25-Math.round(fim*68),2,6)
        g.restore()
      }
      g.restore()
    }
    personagem(partida+distancia)
  }
  function restaurar(){
    estado='espera'
    posicao=cliques=fim=0
    capa.hidden=false
    iniciar.textContent=toque.matches?'Toque para começar':'Clique para começar'
    area.setAttribute('aria-label',iniciar.textContent)
    sincronizarFabrica()
    pintar()
  }
  function mostrar(ganhou){
    document.querySelector('#estado-fabrica').textContent=ganhou?'FASE CONCLUÍDA!':'AUTOMAÇÃO'
    premio.showModal()
    sincronizarFabrica()
  }
  function precisaAnimar(){
    return (posicao<cliques || estado==='vitoria') && visivel && !document.hidden && !document.querySelector('dialog[open]')
  }
  function atualizar(agora){
    pedido=0
    if(!precisaAnimar()) return
    if(!anterior) anterior=agora
    if(agora-anterior>=1000/30-1){
      const dt=Math.min(.08,(agora-anterior)/1000)
      anterior=agora
      if(estado==='vitoria'){
        fim+=dt
        if(fim>=(reduzir.matches ? .18 : .59)) mostrar(true)
      }else{
        // Cliques rápidos acrescentam trechos ao percurso sem reiniciar o movimento.
        posicao=Math.min(cliques,posicao+dt/.38)
        if(posicao===etapas) estado='vitoria'
      }
      pintar()
    }
    if(precisaAnimar()) pedido=requestAnimationFrame(atualizar)
  }
  function sincronizarFabrica(){
    cancelAnimationFrame(pedido)
    anterior=pedido=0
    if(precisaAnimar()) pedido=requestAnimationFrame(atualizar)
  }
  function podeIniciar(){
    if(poseFinal||document.querySelector('dialog[open]')) return false
    return document.dispatchEvent(new CustomEvent('iniciar-caderno',{cancelable:true,detail:area}))
  }
  function comando(){
    if(area.disabled) return
    if(estado==='espera'){
      if(!podeIniciar()) return
      estado='pronta'
      capa.hidden=true
      area.setAttribute('aria-label','Avançar esteira')
      return
    }
    if(cliques===etapas) return
    cliques++
    area.setAttribute('aria-label','Avançar esteira. '+cliques+' de '+etapas+' trechos ativados.')
    if(!pedido) sincronizarFabrica()
  }
  function trocar(e){
    if(e.detail===area || e.type==='keydown' && (e.repeat||![' ','Enter'].includes(e.key))) return
    if(estado==='vitoria'){
      e.preventDefault()
      e.stopImmediatePropagation()
    }else if(estado!=='espera') restaurar()
  }
  for(const el of document.querySelectorAll('#jogo,#recife,#beneficios,#beneficios-recife')){
    el.addEventListener('click',trocar,true)
    el.addEventListener('keydown',trocar,true)
  }
  document.addEventListener('iniciar-caderno',trocar,true)
  area.onclick=comando
  area.onkeydown=e=>{
    if([' ','Enter'].includes(e.key)){
      e.preventDefault()
      if(!e.repeat) comando()
    }
  }
  document.querySelector('#beneficios-fabrica').onclick=()=>{
    if(estado!=='vitoria' && podeIniciar()) mostrar(false)
  }
  premio.querySelector('button').onclick=()=>premio.close()
  premio.onclose=()=>{
    if(estado==='vitoria') restaurar()
    else sincronizarFabrica()
  }
  document.addEventListener('visibilitychange',sincronizarFabrica)
  new IntersectionObserver(([entrada])=>{
    visivel=entrada.isIntersecting
    sincronizarFabrica()
  }).observe(area)
  new ResizeObserver(()=>{
    tela.width=area.clientWidth<640?828:1024
    if(!area.disabled) pintar()
  }).observe(area)
  Promise.all([heroi,itens].map(img=>img.decode())).then(()=>{
    prepararFundo()
    area.disabled=false
    restaurar()
  }).catch(()=>{iniciar.textContent='Não foi possível carregar a fase'})
})()
