'use strict'

;(() => {
  const area=document.querySelector('#timeline')
  const tela=area.querySelector('canvas')
  const g=tela.getContext('2d')
  const mascara=document.querySelector('#cortina-video')
  const iniciar=document.querySelector('#iniciar-video')
  const beneficios=document.querySelector('#beneficios-video')
  const dialogo=document.querySelector('#premio-video')
  const fundo=document.createElement('canvas')
  const plays=[146,225,304,383]
  const piso=114, alvo=475, alcance=46
  const preto='#0e0920', branco='#fff9ff'
  let estado='espera', x, tempo, cortes, ultimoCorte, tesourada, fim
  let visivel=false, pedido=0, anterior=0
  const ret=(c,cor,x,y,w,h)=>{c.fillStyle=cor;c.fillRect(x,y,w,h)}
  function forma(c,cor,d,borda=0){
    const path=new Path2D(d)
    c.fillStyle=cor
    c.fill(path)
    if(borda){
      c.lineWidth=borda
      c.strokeStyle=preto
      c.stroke(path)
    }
  }

  // Desenhar a mesa de edição uma única vez, na grade de pixels da fase.
  function cenario(){
    fundo.width=512
    fundo.height=162
    const c=fundo.getContext('2d')
    const r=(...args)=>ret(c,...args)
    const luz=c.createLinearGradient(0,0,0,114)
    luz.addColorStop(0,'#1e113e')
    luz.addColorStop(.65,'#422076')
    luz.addColorStop(1,'#63329a')
    r(luz,0,0,512,162)
    r('#311960',0,6,393,19)
    r('#633b99',0,6,393,2)
    r('#7947b5',0,23,393,2)
    for(let i=0;i<40;i++) r('#8e5cc9',i*10,23-(i%5?3:8),1,i%5?3:8)
    for(let i=0;i<6;i++){
      r('#9f70e513',i*78,25,1,89)
      r('#aa72ee13',i*78,80,78,1)
    }
    // Claquete e monitor de prévia.
    const violeta='#925dd6'
    r('#271647',8,47,46,31)
    r(violeta,9,47,44,29)
    r('#402069',12,50,38,23)
    forma(c,'#b77cf1','M25 54L39 62L25 70Z')
    c.save()
    c.translate(9,42)
    c.rotate(-.21)
    r('#2c174d',0,0,44,7)
    for(let i=0;i<4;i++) forma(c,violeta,'M'+(i*11)+' 0h7l4 7h-7Z')
    c.restore()
    r('#533085',399,6,113,2)
    r(violeta,402,14,52,37)
    r('#301655',405,17,46,31)
    forma(c,violeta,'M422 23L438 32L422 41Z')
    r(violeta,425,51,6,4)
    r('#7245b0',412,55,33,3)
    for(const [i,v] of [25,9,20].entries()){
      r('#8150bc',463,22+i*13,40,3)
      r('#ae73ef',463+v,20+i*13,6,7)
    }
    // Forma de onda com picos em grupos, como uma faixa de voz.
    r('#2c154f',105,29,286,45)
    r('#532887',105,29,286,2)
    r('#66349d',105,73,286,2)
    r('#7c338e',110,51,277,1)
    for(let i=0;i<138;i++){
      const pulso=Math.pow(Math.abs(Math.sin(i*.139+.8*Math.sin(i*.19))),5)
      const h=Math.round(1+(4+pulso*15)*(.16+.84*Math.abs(Math.sin(i*7.23+i*i*.032))))
      r('#a82ab8',110+i*2,51-h,2,h*2+1)
      r(i%3?'#f344e5':'#d937db',110+i*2,51-h,1,h*2+1)
      if(h>7) r('#ff91f7',110+i*2,51-h,1,2)
    }
    // Película perfurada com dois filetes de luz na borda.
    r('#100b24',0,piso,512,48)
    r('#f1d4ff',0,piso+2,512,2)
    r('#c99cef',0,159,512,1)
    for(let i=0;i<512;i+=11){
      for(const y of [120,153]){
        r('#9f84bc',i+2,y,6,5)
        r('#e3c6fb',i+2,y,6,4)
      }
    }
    for(let i=-6;i<512;i+=86){
      r('#403265',i,128,80,22)
      r('#574381',i+1,129,78,20)
      r('#665094',i+2,130,76,2)
    }
  }

  function botao(partido){
    forma(g,'#a51132','M4 0H36L40 4V23L36 27H4L0 23V4Z',2)
    forma(g,'#f82638','M4 1H35L38 4V19L35 22H4L2 19V4Z')
    ret(g,'#ff7070',4,1,31,2)
    ret(g,'#ffb794',2,4,2,11)
    ret(g,'#db1937',4,19,32,3)
    forma(g,branco,'M15 6L28 13L15 20Z')
    if(partido){
      forma(g,'#520c32','M20 -1H26L19 9L25 12L15 28H10L18 14L13 11Z')
      forma(g,'#fff3a6','M21 0H23L16 10L22 13L12 27L18 14L14 11Z')
    }
  }
  function obstaculos(){
    const atual=Math.floor(cortes/2)
    const t=tempo-ultimoCorte
    for(let i=atual;i<plays.length;i++){
      g.save()
      g.translate(plays[i],piso-28)
      const perto=i===atual && estado==='cortando'
      const rachado=perto && cortes%2
      if(perto){
        const y=reduzir.matches?-13:-13+Math.round(2*Math.sin(tempo*6))
        forma(g,'#ffe861','M14 '+y+'h12l-6 7Z',1)
      }
      if(rachado && !reduzir.matches && t<.15) g.translate(2,-2)
      botao(rachado)
      g.restore()
    }
    if(!cortes || reduzir.matches || t>.34) return
    g.save()
    g.translate(plays[Math.floor((cortes-1)/2)]+20,piso-15)
    if(cortes%2===0){
      const f=t/.34
      g.globalAlpha=1-f*f
      for(const sinal of [-1,1]){
        g.save()
        g.translate(sinal*22*f,55*f*f-33*f)
        g.rotate(sinal*f*.85)
        g.beginPath()
        g.rect(sinal<0?-22:0,-15,22,30)
        g.clip()
        g.translate(-20,-13)
        botao(true)
        g.restore()
      }
    }
    for(let i=0;i<7;i++){
      const a=i*2.4, r=8+100*t
      ret(g,i%2?branco:'#ffcf45',Math.round(Math.cos(a)*r),Math.round(Math.sin(a)*r-6),3,3)
    }
    g.restore()
  }
  function tesoura(fecho){
    g.save()
    g.translate(30,-19)
    for(const sinal of [-1,1]){
      g.save()
      g.rotate(sinal*(.37-.35*fecho)-.06)
      forma(g,'#e92d32','M-2 -2H-9C-13 -10 -26 -8 -26 0C-26 8 -13 10 -9 2H-2Z',1.7)
      forma(g,'#311641','M-13 0C-13 5 -22 5 -22 0C-22 -5 -13 -5 -13 0Z',1)
      forma(g,sinal===1?'#b3b5d0':'#e9eafa','M-3 -3H20L36 0L25 3H-3Z',1.6)
      ret(g,'#9697ac',3,1,21,1)
      ret(g,branco,0,-2,19,1)
      g.restore()
    }
    ret(g,preto,-2,-2,5,5)
    ret(g,'#f9f8ff',-1,-1,2,2)
    g.restore()
  }
  function editor(){
    const t=tempo-tesourada
    const passo=estado==='andando'?Math.floor(tempo*10)%8:0
    g.save()
    g.translate(Math.round(x),piso)
    if(estado==='vitoria'||cortes===8 && tempo-ultimoCorte>.24){
      const frame=estado==='vitoria'?(reduzir.matches||tempo-fim>.13?11:10):passo
      g.drawImage(heroi,frame*96,0,96,104,-24,-51,48,52)
    }else{
      g.drawImage(heroi,passo*96,69,96,35,-24,-17,48,18)
      g.translate(0,passo%4===2?1:0)
      // O capuz repousa atrás do pescoço, com a cintura centrada nas pernas.
      forma(g,'#232849','M-10 -17V-30L-7 -34H4L8 -30V-17L4 -16H-7Z',2)
      forma(g,'#323962','M-9 -19V-28L-6 -31H-2L-5 -19Z')
      ret(g,'#111329',3,-30,4,12)
      forma(g,'#30385e','M-11 -29V-32L-8 -35H-2L1 -32L-5 -29Z',1.5)
      ret(g,'#48507d',-8,-34,5,1)
      g.drawImage(heroi,38,0,42,40,-10,-54,21,20)
      g.drawImage(heroi,38,40,34,4,-10,-34,17,2)
      const fecho=reduzir.matches?0:Math.max(0,1-Math.abs(t-.09)/.12)
      tesoura(fecho)
      forma(g,'#303860','M-6 -29L-3 -32H1L4 -29L5 -24L14 -23V-15H1L-4 -18L-6 -25Z',1.8)
      forma(g,'#1c2142','M-5 -25L-1 -19L3 -18H12V-16H1L-3 -19Z')
      ret(g,'#424b78',-3,-30,4,1)
      ret(g,'#191931',11,-23,2,8)
      g.translate(3,-1)
      forma(g,'#ffb46a','M10 -22H15L18 -19V-16L15 -14H10L8 -17Z',1.5)
      ret(g,'#b65a34',15,-18,2,1)
    }
    g.restore()
  }

  function pintar(){
    g.imageSmoothingEnabled=false
    g.setTransform(tela.width/512,0,0,2,0,0)
    g.drawImage(fundo,0,0)
    const marcador=reduzir.matches?268:Math.round(110+(x-60)*.71)
    ret(g,'#e9c9ff99',marcador-1,23,2,56)
    forma(g,branco,'M'+(marcador-5)+' 20h10l-5 7Z')
    obstaculos()
    const ganhou=estado==='vitoria'
    if(!ganhou || !reduzir.matches){
      g.save()
      g.translate(alvo,95)
      const giro=reduzir.matches?1:Math.abs(Math.cos(Math.floor(tempo*12)*Math.PI/12))
      const w=Math.round(5+24*giro)
      const y=reduzir.matches?0:Math.round(Math.sin(tempo*4)*2)
      if(!ganhou) g.drawImage(itens,225,0,58,59,-Math.round(w/2),y-14,w,30)
      for(let i=-3;i<=3;i++){
        g.save()
        g.rotate(i*.48)
        ret(g,i%2?'#ffcf25':'#fffa77',-1,y-24-(ganhou?Math.round((tempo-fim)*58):0),2,6)
        g.restore()
      }
      g.restore()
    }
    editor()
  }
  function restaurar(){
    estado='espera'
    x=60
    tempo=cortes=fim=0
    ultimoCorte=tesourada=-1
    mascara.hidden=false
    iniciar.textContent=toque.matches?'Toque para começar':'Clique para começar'
    area.setAttribute('aria-label',iniciar.textContent)
    sincronizarVideo()
    pintar()
  }
  function mostrar(ganhou){
    document.querySelector('#estado-video').textContent=ganhou?'FASE CONCLUÍDA!':'EDIÇÃO DE VÍDEO'
    dialogo.showModal()
    sincronizarVideo()
  }
  function avancar(dt){
    tempo+=dt
    if(estado==='andando'){
      const limite=cortes===8?alvo-26:plays[cortes/2]-alcance
      x=Math.min(limite,x+dt*82)
      if(x===limite){
        if(cortes===8){
          estado='vitoria'
          fim=tempo
        }else{
          estado='cortando'
          area.setAttribute('aria-label','Botão '+(cortes/2+1)+' de 4. Corte duas vezes.')
        }
      }
    }
    if(estado==='vitoria' && tempo-fim>=(reduzir.matches ? .18 : .59)) mostrar(true)
  }
  function ativoVideo(){return estado!=='espera' && visivel && !document.hidden && !document.querySelector('dialog[open]')}
  function atualizar(agora){
    pedido=0
    if(!ativoVideo()) return
    if(!anterior) anterior=agora
    if(agora-anterior>=1000/30-1){
      avancar(Math.min((agora-anterior)/1000,.08))
      anterior=agora
      pintar()
    }
    if(ativoVideo()) pedido=requestAnimationFrame(atualizar)
  }
  function sincronizarVideo(){
    cancelAnimationFrame(pedido)
    pedido=anterior=0
    if(ativoVideo()) pedido=requestAnimationFrame(atualizar)
  }
  function podeIniciar(){
    if(poseFinal||document.querySelector('dialog[open]')) return false
    // O Recife já coordena a interrupção das duas primeiras fases neste evento.
    return document.dispatchEvent(new CustomEvent('iniciar-caderno',{cancelable:true,detail:area}))
  }
  function comando(){
    if(area.disabled) return
    if(estado==='espera'){
      if(!podeIniciar()) return
      mascara.hidden=true
      estado='andando'
      area.setAttribute('aria-label','Aguarde o próximo botão de play')
      sincronizarVideo()
      return
    }
    if(estado==='vitoria' || cortes===8) return
    tesourada=tempo
    if(estado==='cortando'){
      ultimoCorte=tempo
      cortes++
      if(cortes%2===0){
        estado='andando'
        area.setAttribute('aria-label',cortes===8?'Caminho livre':'Aguarde o próximo botão de play')
      }else area.setAttribute('aria-label','Falta um corte neste botão')
    }
    pintar()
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
  beneficios.onclick=()=>{
    if(estado!=='vitoria' && podeIniciar()) mostrar(false)
  }
  dialogo.querySelector('button').onclick=()=>dialogo.close()
  dialogo.onclose=()=>{
    if(estado==='vitoria') restaurar()
    else sincronizarVideo()
  }
  document.addEventListener('visibilitychange',sincronizarVideo)
  new IntersectionObserver(([entrada])=>{
    visivel=entrada.isIntersecting
    sincronizarVideo()
  }).observe(area)
  new ResizeObserver(()=>{
    tela.width=area.clientWidth<640?828:1024
    if(!area.disabled) pintar()
  }).observe(area)
  Promise.all([heroi,itens].map(img=>img.decode())).then(()=>{
    cenario()
    area.disabled=false
    restaurar()
  }).catch(()=>{iniciar.textContent='Não foi possível carregar a fase'})
})()
