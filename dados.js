// Troque a lista de coordenadas de cada capa por um arquivo, por exemplo capa: "assets/meu-site.webp".
// Para adicionar um link, inclua url: "https://..." no projeto.
const projetos = [
  {id:'gameplay',nome:'GamePlay',titulo:'Web — GamePlay',banner:{imagem:'assets/projetos-trio-v2.png',centro:331},tipo:'Aplicação web',texto:'O projeto simula uma plataforma voltada à comunidade gamer, desenvolvida para conectar jogadores, organizar partidas e facilitar a interação entre amigos em diferentes jogos.'},
  {id:'unicarona',nome:'UniCarona',titulo:'Aplicativo — UniCarona',banner:{imagem:'assets/projetos-trio-v2.png',centro:1003},tipo:'Aplicativo mobile',texto:'Aplicativo de mobilidade universitária desenvolvido para conectar estudantes que compartilham trajetos semelhantes, facilitando o oferecimento e a solicitação de caronas, reduzindo custos de transporte e incentivando a mobilidade colaborativa.'},
  {id:'six-seven',nome:'Six Seven: Aura Farming',titulo:'Jogo — Six Seven: Aura Farming',curto:'Six Seven',banner:{imagem:'assets/projetos-trio-v2.png',centro:1676},tipo:'Jogo de ritmo',texto:'Jogo musical mobile desenvolvido pelo estúdio independente UNWAKE Studio, que combina ritmo, reflexos, precisão e humor inspirado na cultura da internet. O jogador precisa acompanhar as batidas das músicas para superar desafios e desbloquear novas fases.'}
]
const criativos = [
  {nome:'Design gráfico', banner:'assets/design.svg', capa:'assets/galeria/rio.jpg', galeria:'design', texto:'Identidades visuais, cartazes e peças para redes sociais.'},
  {nome:'Ilustração', banner:'assets/ilustracao.svg', capa:'assets/galeria/pudge3.jpg', galeria:'ilustracao', texto:'Personagens, desenhos em preto e branco e ilustrações digitais.'},
  {nome:'Edição de vídeo', banner:'assets/video.svg', galeria:'videos', capa:[683,1336,306,124], texto:'Montagem, cortes e ritmo para vídeos de campanha e conteúdo digital.'},
  {nome:'Automação de processos', capa:'assets/automacao.svg', texto:'Desenvolvo soluções que automatizam tarefas repetitivas e otimizam fluxos de trabalho, reduzindo erros manuais e aumentando a produtividade.'}
]
const tecnologias = [
  'TypeScript','JavaScript','Python','Java','React','React Native','Expo','Node.js',
  'NestJS','Prisma','PostgreSQL','MySQL','Docker','Git','GitHub','VS Code',
  'Power Automate','n8n','Power BI','Figma','Photoshop','Illustrator'
]
const bio = `Sou Guilherme, estudante de Engenharia de Software na Universidade Católica de Brasília (UCB). Desenvolvo sites, aplicativos e automações de processos e, recentemente, comecei a explorar a criação de jogos.

Tenho interesse em inteligência artificial e novas tecnologias, e procuro aprender continuamente, aplicando esse conhecimento em projetos autorais e profissionais.

Também sou técnico em Design Gráfico pela Seven Computação Gráfica, com experiência em design, ilustração e edição de vídeo. Essa base criativa influencia a forma como idealizo e desenvolvo meus projetos, unindo programação, olhar visual e, hoje, ferramentas de IA.`
