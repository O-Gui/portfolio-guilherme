// Ambiente isolado da demonstração. Nenhum dado é persistido.
const campus='Campus UCB'
const locais={'Campus UCB':'Entrada principal · Taguatinga','Águas Claras':'Estação Águas Claras','Guará':'Estação Feira','Taguatinga':'Praça do Relógio'}
const local=nome=>({nome,endereco:locais[nome]||nome})
const dia=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')
const amanha=new Date()
amanha.setDate(amanha.getDate()+1)
const carros=[
 ['Ana Lima','Águas Claras',campus,'07:15',8,3,'Honda Fit','Prata',4.9,['musica','bagagem']],
 ['Pedro Reis','Guará',campus,'08:30',12,2,'Fiat Argo','Branco',4.8,['paradas']],
 ['Luísa Alves','Taguatinga',campus,'13:20',6,1,'VW Polo','Azul',5,['musica','saida-imediata']],
 ['Bruno Costa',campus,'Águas Claras','18:40',9,2,'Renault Sandero','Preto',4.7,['bagagem','paradas']]
]
const viagens=carros.map(([nome,de,para,hora,preco,vagas,modelo,cor,nota,prefs],i)=>({
 id:String(i),motorista:{id:String(i),nome,avaliacaoMedia:nota,totalAvaliacoes:18+i},
 veiculo:{modelo,cor,placa:'ABC ••••'},origem:local(de),destino:local(para),
 dataHoraPartida:dia(amanha)+'T'+hora+':00',vagasTotais:3,vagasDisponiveis:vagas,precoPorPassageiro:preco,
 distanciaKm:[8,14,4,8][i],observacoes:'Encontro em '+locais[de]+'. Chegue cinco minutos antes da saída.',
 status:'ABERTA',solicitacoes:[],coordenadas:{},prefs,verificado:i!==3,
 preferencias:prefs.map(k=>({musica:'Música OK',bagagem:'Aceita bagagem',paradas:'Paradas OK','saida-imediata':'Saída imediata'}[k]))
}))
const texto=s=>(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
const achar=id=>viagens.find(v=>v.id===id)
export const notificacaoService={naoLidas:async()=>({total:0})}
export const usuarioService={estatisticas:async()=>({totalViagens:0,totalGanho:0,totalGasto:0,co2EvitadoKg:0})}
export const veiculoService={principal:async()=>({id:'demo',modelo:'Fiat Uno',placa:'XYZ ••••',capacidadeVagas:4})}
export const caronaService={
 buscar:async(f={})=>viagens.filter(v=>{
  const t=v.dataHoraPartida.slice(11,16)
  return !v.souMotorista && v.status==='ABERTA' &&
   texto(v.origem.nome+' '+v.origem.endereco).includes(texto(f.origem)) &&
   texto(v.destino.nome+' '+v.destino.endereco).includes(texto(f.destino)) &&
   (!f.data||v.dataHoraPartida.startsWith(f.data)) &&
   t>=(f.horaInicio||'00:00') && t<=(f.horaFim||'23:59') &&
   v.precoPorPassageiro>=(f.precoMin??0) && v.precoPorPassageiro<=(f.precoMax??Infinity) &&
   v.vagasDisponiveis>=(f.vagasMinimas||1) && v.motorista.avaliacaoMedia>=(f.notaMinima||0) &&
   (!f.apenasVerificados||v.verificado) && (f.preferencias||[]).every(p=>v.prefs.includes(p))
 }),
 detalhe:async id=>({...achar(id)}),
 minhas:async()=>({reservadas:viagens.filter(v=>v.minhaSolicitacao),oferecidas:viagens.filter(v=>v.souMotorista&&v.status==='ABERTA')}),
 historico:async()=>[],
 criar:async d=>{
  const v={...viagens[0],...d,id:String(viagens.length),origem:local(d.origemNome),destino:local(d.destinoNome),
    veiculo:await veiculoService.principal(),motorista:{nome:'Guilherme Basilio'},souMotorista:true,
    vagasDisponiveis:d.vagas,vagasTotais:d.vagas,distanciaKm:null,minhaSolicitacao:null}
  viagens.push(v);return v
 },
 cancelar:async id=>{achar(id).status='CANCELADA'},
 concluir:async id=>{achar(id).status='CONCLUIDA'}
}
export const solicitacaoService={
 criar:async id=>{
  const v=achar(id)
  if(v.minhaSolicitacao)throw Error('Você já solicitou esta carona.')
  v.minhaSolicitacao={id,status:'PENDENTE'}
 },
 cancelar:async id=>{achar(id).minhaSolicitacao=null}
}
export const chatService={abrir:async()=>({conversaId:'demo'})}
