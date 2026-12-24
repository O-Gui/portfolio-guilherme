const $ = s => document.querySelector(s)
const demo = $('#demo')
const project = () => projetos.find(p=>p.id===location.hash.slice(1)) || projetos[0]
function reset(){
 demo.onclick=null
 const id=project().id
 if(id==='unicarona' || id==='six-seven'){
  const tela=document.createElement('iframe')
  tela.title=id==='six-seven'?'Six Seven — menus interativos e partida automática':'Demonstração do UniCarona — pedir carona'
  tela.src=id+'/index.html'
  demo.replaceChildren(tela)
  return
 }
 montarGamePlay(demo)
}
function abrir(){
 const p=project(),i=projetos.indexOf(p),next=projetos[(i+1)%projetos.length]
 document.title=(p.titulo || p.nome)+' — Guilherme Basilio'
 $('#tipo').textContent='0'+(i+1)+' / '+p.tipo
 $('h1').textContent=p.titulo || p.nome
 $('.resumo p').textContent=p.texto
 $('#next').href='#'+next.id
 $('#next').textContent=(next.curto||next.nome)+' ↗'
 document.body.classList.toggle('mobile-demo',p.id!=='gameplay')
 document.querySelectorAll('[data-projeto]').forEach(el=>el.hidden=el.dataset.projeto!==p.id)
 demo.className=p.id
 reset()
 window.scrollTo({top:0,behavior:'instant'})
}
$('#reset').onclick=reset
window.addEventListener('hashchange',abrir)
abrir()



