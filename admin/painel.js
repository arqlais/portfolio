/* Painel do portfólio da Laís.
 * Lê os arquivos de _data/ do repositório no GitHub, mostra formulários simples para editar
 * textos e fotos e, ao salvar, grava tudo num único commit na branch main. O GitHub Pages
 * republica o site sozinho logo depois. */
(() => {
  'use strict';

  const REPO = 'arqlais/portfolio';
  const BRANCH = 'main';
  const API = 'https://api.github.com';
  const CHAVE_TOKEN = 'painel-lais-token';
  const LADO_MAXIMO = 2400; // px — fotos maiores são reduzidas antes de enviar

  /* ---------- Ícones (os mesmos de _includes/icone.html) ---------- */
  const ICONES = {
    formatura: '<path d="M22 10L12 5 2 10l10 5 10-5z"/><path d="M6 12v5c0 1.5 2.7 3 6 3s6-1.5 6-3v-5"/>',
    medalha: '<circle cx="12" cy="8" r="5"/><path d="M8.5 13 7 22l5-3 5 3-1.5-9"/>',
    maleta: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
    alvo: '<path d="M12 3v18M3 12h18"/><circle cx="12" cy="12" r="9"/>',
    imagem: '<rect x="3" y="4" width="18" height="15" rx="2"/><path d="M3 15l5-5 4 4 5-6 4 5"/><circle cx="8" cy="8.5" r="1.3"/>',
    cubo: '<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3z"/><path d="M4 7.5 12 12l8-4.5M12 12v9"/>',
    lapis: '<path d="M14 3 21 10 10 21H3v-7L14 3z"/><path d="M13.5 6.5l4 4"/>',
    prancheta: '<path d="M9 2h6l1 3h3v17H5V5h3l1-3z"/><path d="M9 11h6M9 15h6"/>',
    mapa: '<path d="M9 20l-6-3V4l6 3 6-3 6 3v13l-6-3-6 3z"/><path d="M9 4v13M15 7v13"/>',
    prancha: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 21V9"/>',
  };
  // Ícones do painel (abas, menu e botões).
  const ICONES_UI = {
    globo: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
    arquivo: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>',
    cifrao: '<path d="M12 3v18M16.5 7.5c-.8-1.3-2.5-2-4.5-2-2.5 0-4.5 1.3-4.5 3.2 0 4.3 9 2.3 9 6.6 0 1.9-2 3.2-4.5 3.2-2 0-3.7-.7-4.5-2"/>',
    chave: '<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M17 6l3 3M14 9l2 2"/>',
    paleta: '<path d="M12 3a9 9 0 1 0 0 18c1.2 0 1.8-.9 1.4-2l-.3-.8c-.4-1.1.4-2.2 1.6-2.2H17a4 4 0 0 0 4-4c0-5-4-9-9-9z"/><circle cx="7.5" cy="11" r="1"/><circle cx="10" cy="7" r="1"/><circle cx="14.5" cy="7" r="1"/>',
    casa: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',
    pergunta: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.7M12 17h.01"/>',
    faisca: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/>',
    imagem: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="1.5"/><path d="M21 16l-5-5-8 8"/>',
    caixa: '<path d="M21 8l-9-5-9 5 9 5 9-5z"/><path d="M3 8v8l9 5 9-5V8M12 13v8"/>',
    ferramenta: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.5-.5-.5-2.5z"/>',
    cartao: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20M6 15h4"/>',
    telefone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2A19.8 19.8 0 0 1 3.1 4.2 2 2 0 0 1 5.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.6a2 2 0 0 1-.5 2.1L9 9.7a16 16 0 0 0 5.3 5.3l1.3-1.3a2 2 0 0 1 2.1-.4c.8.3 1.7.6 2.6.7a2 2 0 0 1 1.7 2z"/>',
    pessoa: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    estrela: '<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.2-.9z"/>',
    camadas: '<path d="m12 3 9 5-9 5-9-5 9-5z"/><path d="m3 13 9 5 9-5"/>',
    lista: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
    seta: '<path d="m6 9 6 6 6-6"/>',
    arrastar: '<circle cx="9" cy="6" r="1"/><circle cx="15" cy="6" r="1"/><circle cx="9" cy="12" r="1"/><circle cx="15" cy="12" r="1"/><circle cx="9" cy="18" r="1"/><circle cx="15" cy="18" r="1"/>',
  };
  const svgIcone = (nome, mapa = ICONES) =>
    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6">${mapa[nome] || ''}</svg>`;
  // Ícones da página de orçamento (vêm de orcamento/render.js).
  const ICONES_ORCAMENTO = window.ICONES_ORCAMENTO || {};

  /* ---------- O que cada seção do painel mostra ---------- */
  const CURSIVA = 'o trecho entre *asteriscos* aparece em letra cursiva.';
  const texto = (name, label, extra = {}) => ({ type: 'text', name, label, ...extra });
  const textoLongo = (name, label, extra = {}) => ({ type: 'textarea', name, label, ...extra });
  const cor = (name, label, padrao, hint) => ({ type: 'cor', name, label, padrao, hint });
  const titulo = (name = 'titulo', label = 'título') => texto(name, label, { hint: CURSIVA });
  const cabecalho = [texto('chamada', 'chamada (texto pequeno acima do título)'), titulo(), textoLongo('texto', 'texto')];
  const selos = {
    type: 'list', name: 'selos', label: 'selos', singular: 'selo', resumo: (s) => s.titulo,
    fields: [{ type: 'icon', name: 'icone', label: 'ícone' }, texto('titulo', 'título'), texto('texto', 'texto')],
    novo: () => ({ icone: 'medalha', titulo: '', texto: '' }),
  };

  // Formatos possíveis para a imagem de um estudo de caso ("inteira" = sem corte).
  const FORMATOS_CASO = [
    ['inteira', 'inteira'], ['1.414/1', 'prancha'], ['4/3', 'paisagem'],
    ['16/9', 'panorâmica'], ['1/1', 'quadrada'], ['4/5', 'retrato'],
  ];


  // Lista de projetos (cartão + folha que abre): nome, crédito, arquiteto, capa, imagens, o que eu fiz e softwares.
  const listaProjetos = (name, pasta, rotulo = 'projetos') => ({
    type: 'list', name, label: rotulo, singular: 'projeto', resumo: (x) => [x.nome, x.arquiteto || x.credito].filter(Boolean).join(' · '),
    fields: [
      { type: 'duas', campos: [texto('nome', 'nome (em minúsculo)'), texto('credito', 'descrição curta')] },
      { type: 'duas', campos: [texto('arquiteto', 'arquiteto (sobrenome abreviado, ex.: Natasha V.)'), { type: 'image', name: 'capa', label: 'capa (opcional)', pasta, proporcao: '4/3', curto: true }] },
      { type: 'opcoes', name: 'grupo', label: 'grupo (só em apresentações e portfólios)', opcoes: [['tcc', 'apresentação de TCC'], ['portfolio', 'portfólio']] },
      textoLongo('fiz', 'o que eu fiz'),
      { type: 'list', name: 'softwares', label: 'softwares', singular: 'software', layout: 'chips' },
      { type: 'list', name: 'imagens', label: 'imagens (a primeira é a capa se não tiver capa)', singular: 'imagem', layout: 'grade', fotoEmMassa: 'imagem',
        fields: [{ type: 'image', name: 'imagem', label: '', pasta, proporcao: '4/3', curto: true }, texto('legenda', 'legenda')],
        novo: () => ({ imagem: '', legenda: '' }) },
    ],
    novo: () => ({ nome: '', credito: '', arquiteto: '', imagens: [], fiz: '', softwares: [] }),
  });
  const listaComparacoes = (name, label) => ({
    type: 'list', name, label, singular: 'comparação', resumo: (c) => [c.ambiente, c.credito].filter(Boolean).join(' · '),
    fields: [
      { type: 'duas', classe: 'comparacao-par', campos: [
        { type: 'image', name: 'imagem_print', label: 'antes (print)', pasta: 'assets/img/compare', proporcao: '4/3', par: 'imagem_ia', curto: true },
        { type: 'image', name: 'imagem_ia', label: 'depois (IA)', pasta: 'assets/img/compare', proporcao: '4/3', par: 'imagem_print', curto: true },
      ] },
      { type: 'duas', campos: [texto('ambiente', 'ambiente'), texto('credito', 'arquiteto (ex.: Natasha V.)')] },
    ],
    novo: () => ({ ambiente: '', credito: '', imagem_print: '', imagem_ia: '' }),
  });

  const SECOES = [
    {
      arquivo: 'inicio', nome: 'início', ancora: '#hero',
      titulo: 'início do <span class="script">site</span>',
      descricao: 'a primeira parte que aparece: sua foto, apresentação, selos e números.',
      grupos: [
        { titulo: 'sua foto', campos: [
          { type: 'image', name: 'foto', label: 'foto de perfil', pasta: 'assets/img', proporcao: '3/4', forma: 'arco', enquadramento: 'foto_enquadramento' },
          texto('foto_alt', 'descrição da foto', { hint: 'usada por leitores de tela (acessibilidade).' }),
        ] },
        { titulo: 'apresentação', campos: [
          texto('saudacao', 'saudação (em letra cursiva)'),
          { type: 'markdown', name: 'apresentacao', label: 'texto de apresentação', hint: 'selecione palavras e clique em B para deixar em negrito. deixe uma linha em branco para começar outro parágrafo.' },
          selos,
          { type: 'duas', campos: [texto('botao_portfolio', 'botão “ver portfólio”'), texto('botao_whatsapp', 'botão do WhatsApp')] },
          { type: 'duas', campos: [texto('chamada_topo', 'frase pequena no topo'), texto('ano', 'ano')] },
        ] },
        { titulo: 'ao lado da foto', campos: [
          titulo(),
          { type: 'list', name: 'papeis', label: 'linhas ao lado da foto', singular: 'linha', resumo: (r) => r.texto,
            fields: [{ type: 'icon', name: 'icone', label: 'ícone' }, texto('texto', 'texto')], novo: () => ({ icone: 'lapis', texto: '' }) },
          { type: 'markdown', name: 'texto', label: 'frase embaixo da foto', hint: 'use **palavra** para negrito.' },
          { type: 'markdown', name: 'texto_pc', label: 'frase mais completa (só no computador)', hint: 'aparece no lugar da frase acima em telas grandes. vazio = usa a mesma frase.' },
        ] },
        { titulo: 'faixa rolante', campos: [
          { type: 'list', name: 'faixa_rolante', label: 'palavras que passam na faixa', singular: 'palavra', layout: 'chips' },
        ] },
        { titulo: 'números', campos: [
          { type: 'list', name: 'numeros', label: 'números em destaque', singular: 'número', resumo: (n) => `${n.numero ?? ''}${n.sufixo ?? ''} ${n.legenda ?? ''}`,
            fields: [{ type: 'duas', campos: [{ type: 'number', name: 'numero', label: 'número' }, texto('sufixo', 'depois do número (ex.: +)')] }, texto('legenda', 'legenda')],
            novo: () => ({ numero: 10, sufixo: '+', legenda: '' }) },
        ] },
        { titulo: 'botões do início', campos: [
          { type: 'duas', campos: [texto('botao_arquitetos', 'botão “sou arquiteto”'), texto('botao_estudantes', 'botão “sou estudante”')] },
        ] },
        { titulo: 'caminhos (arquitetos e estudantes)', campos: [
          texto('portas_chamada', 'chamada'), titulo('portas_titulo'), textoLongo('portas_texto', 'texto'),
          { type: 'list', name: 'portas', label: 'os dois cartões', singular: 'cartão', resumo: (p) => p.etiqueta,
            fields: [
              { type: 'image', name: 'imagem', label: 'imagem', pasta: 'assets/img', proporcao: '16/9', enquadramento: 'enquadramento' },
              { type: 'duas', campos: [texto('etiqueta', 'etiqueta'), titulo()] },
              textoLongo('texto', 'texto'),
              { type: 'list', name: 'itens', label: 'itens da lista', singular: 'item', layout: 'chips' },
              { type: 'duas', campos: [texto('botao', 'texto do link'), texto('imagem_alt', 'descrição da imagem')] },
            ],
            novo: () => ({ pagina: 'arquitetos', etiqueta: '', titulo: '', texto: '', imagem: '', itens: [], botao: '' }) },
        ] },
        { titulo: 'destaque da IA', campos: [
          textoLongo('ia_texto', 'texto ao lado da comparação', { hint: 'a imagem é a primeira comparação da página dos arquitetos.' }),
          texto('ia_botao', 'texto do botão'),
        ] },
        { titulo: 'trabalhos recentes', campos: [
          texto('recentes_chamada', 'chamada'), titulo('recentes_titulo'),
          { type: 'list', name: 'recentes', label: '', singular: 'imagem', layout: 'grade', fotoEmMassa: 'imagem',
            fields: [
              { type: 'image', name: 'imagem', label: '', pasta: 'assets/img', proporcao: '16/10', enquadramento: 'enquadramento', curto: true },
              texto('legenda', 'legenda'),
              { type: 'opcoes', name: 'inteira', label: '', opcoes: [['', 'preencher'], ['sim', 'imagem inteira (mapas, slides)']] },
            ],
            novo: () => ({ imagem: '', legenda: '' }) },
        ] },
        { titulo: 'faixa escura (“você projeta”)', campos: [
          texto('destaque_frase', 'frase em letra cursiva'), texto('destaque_titulo', 'título'), textoLongo('destaque_texto', 'texto'),
        ] },
      ],
    },
    {
      arquivo: 'portfolio', nome: 'portfólio', ancora: '#portfolio',
      titulo: 'portfólio de <span class="script">renders</span>',
      descricao: 'a galeria de imagens. adicione várias fotos de uma vez, mude a ordem e ajuste o enquadramento de cada uma.',
      grupos: [
        { titulo: 'fotos', campos: [
          { type: 'list', name: 'imagens', label: '', singular: 'foto', layout: 'grade', fotoEmMassa: 'imagem',
            fields: [
              { type: 'image', name: 'imagem', label: '', pasta: 'assets/img/gallery', proporcao: '4/5', enquadramento: 'enquadramento', curto: true },
              texto('projeto', 'projeto / cliente'),
              { type: 'opcoes', name: 'tipo', label: '', opcoes: [['vray', 'V-Ray'], ['ia', 'IA']] },
              { type: 'opcoes', name: 'pdf', label: '', opcoes: [['sim', 'no PDF'], ['nao', 'fora do PDF']] },
            ],
            novo: () => ({ imagem: '', projeto: '', tipo: 'vray' }) },
        ] },
        { titulo: 'textos da seção', campos: cabecalho },
      ],
    },
    {
      id: 'inicio-avaliacoes', arquivo: 'inicio', nome: 'avaliações', ancora: '#avaliacoes',
      titulo: 'avaliações de <span class="script">clientes</span>',
      descricao: 'as avaliações chegam pela planê. lá você aprova quais aparecem aqui no site, e elas entram sozinhas, sem precisar salvar.',
      grupos: [
        { titulo: 'no site agora', campos: [{ type: 'avaliacoes' }] },
        { titulo: 'texto da seção', campos: [texto('avaliacoes_chamada', 'chamada acima das avaliações', { hint: 'ex.: quem já contratou' })] },
      ],
    },
    {
      arquivo: 'comparar', nome: 'comparar', ancora: '#compare',
      titulo: 'arraste para <span class="script">comparar</span>',
      descricao: 'as imagens “antes e depois” (print × IA). o enquadramento vale para as duas fotos de cada par.',
      grupos: [
        { titulo: 'comparações', campos: [
          { type: 'list', name: 'comparacoes', label: '', singular: 'comparação', resumo: (c) => c.ambiente,
            fields: [
              { type: 'duas', classe: 'comparacao-par', campos: [
                { type: 'image', name: 'imagem_print', label: 'antes (print)', pasta: 'assets/img/compare', proporcao: '4/5', enquadramento: 'enquadramento', par: 'imagem_ia', curto: true },
                { type: 'image', name: 'imagem_ia', label: 'depois (IA)', pasta: 'assets/img/compare', proporcao: '4/5', enquadramento: 'enquadramento', par: 'imagem_print', curto: true },
              ] },
              { type: 'duas', campos: [texto('ambiente', 'ambiente'), texto('credito', 'crédito')] },
              texto('descricao_alt', 'descrição das imagens', { hint: 'usada por leitores de tela (acessibilidade).' }),
            ],
            novo: () => ({ ambiente: '', descricao_alt: '', credito: '', imagem_print: '', imagem_ia: '' }) },
        ] },
        { titulo: 'textos da seção', campos: [...cabecalho, textoLongo('vray_texto', 'texto sobre V-Ray'), textoLongo('ia_texto', 'texto sobre IA')] },
      ],
    },
    {
      arquivo: 'projetos', nome: 'estudos de caso', ancora: '#projetos',
      titulo: 'estudos de <span class="script">caso</span>',
      descricao: 'as pranchas e projetos com descrição e ficha técnica. escolha se a imagem aparece inteira ou num formato fixo — aí dá para enquadrar.',
      grupos: [
        { titulo: 'projetos', campos: [
          { type: 'list', name: 'projetos', label: '', singular: 'projeto', resumo: (p) => p.categoria,
            fields: [
              { type: 'formato', name: 'formato', label: 'formato da imagem no site', opcoes: FORMATOS_CASO },
              { type: 'image', name: 'imagem', label: 'imagem', pasta: 'assets/img/cases', proporcaoDe: 'formato', enquadramento: 'enquadramento', hint: 'use só o recorte que importa: sem carimbo, sem dados do cliente e sem margem sobrando.' },
              { type: 'duas', campos: [texto('categoria', 'categoria (texto pequeno)'), titulo()] },
              textoLongo('texto', 'descrição'),
              textoLongo('texto_servico', 'descrição no portfólio em PDF', { hint: 'o que é esse serviço e por que ele ajuda. se ficar vazio, o PDF usa a descrição acima.' }),
              { type: 'list', name: 'ficha', label: 'ficha técnica', singular: 'linha', layout: 'linhas',
                fields: [texto('rotulo', 'item'), texto('valor', 'valor')], novo: () => ({ rotulo: '', valor: '' }) },
              { type: 'duas', campos: [texto('legenda', 'legenda ao ampliar'), texto('descricao_alt', 'descrição da imagem (acessibilidade)')] },
            ],
            novo: () => ({ imagem: '', descricao_alt: '', legenda: '', categoria: '', titulo: '', texto: '', texto_servico: '', ficha: [{ rotulo: 'projeto', valor: '' }] }) },
        ] },
        { titulo: 'textos da seção', campos: cabecalho },
      ],
    },
    {
      arquivo: 'servicos', nome: 'serviços', ancora: '#servicos',
      titulo: '<span class="script">serviços</span> e softwares',
      descricao: 'os cartões de serviço, o botão de orçamento e a lista de softwares.',
      grupos: [
        { titulo: 'serviços', campos: [
          { type: 'list', name: 'servicos', label: '', singular: 'serviço', resumo: (s) => s.titulo,
            fields: [{ type: 'icon', name: 'icone', label: 'ícone' }, texto('titulo', 'título'), textoLongo('texto', 'texto')],
            novo: () => ({ icone: 'imagem', titulo: '', texto: '' }) },
        ] },
        { titulo: 'botão de orçamento', campos: [
          texto('botao', 'texto do botão'), texto('mensagem_whatsapp', 'mensagem que já vem escrita no WhatsApp'),
        ] },
        { titulo: 'softwares', campos: [
          { type: 'list', name: 'softwares', label: 'softwares', singular: 'software', layout: 'chips' },
          texto('softwares_chamada', 'chamada'), titulo('softwares_titulo'), textoLongo('softwares_texto', 'texto'),
        ] },
        { titulo: 'textos da seção', campos: cabecalho },
      ],
    },
    {
      id: 'arq-topo', arquivo: 'arquitetos', modelo: 'arquitetos/index.html', nome: 'arquitetos · topo', ancora: '#topo',
      titulo: 'página dos <span class="script">arquitetos</span>',
      descricao: 'o começo da página /arquitetos: título, texto, etiquetas, imagem e botão do WhatsApp.',
      grupos: [
        { titulo: 'textos', campos: [texto('chamada', 'chamada'), titulo(), textoLongo('texto', 'texto'),
          { type: 'list', name: 'etiquetas', label: 'etiquetas', singular: 'etiqueta', layout: 'chips' }] },
        { titulo: 'imagem', campos: [
          { type: 'image', name: 'imagem', label: 'imagem em arco', pasta: 'assets/img/ia', proporcao: '4/5', forma: 'arco', enquadramento: 'imagem_enquadramento' },
          texto('imagem_alt', 'descrição da imagem'),
        ] },
        { titulo: 'botão', campos: [texto('botao', 'texto do botão'), texto('mensagem_whatsapp', 'mensagem que já vem escrita no WhatsApp')] },
      ],
    },
    {
      id: 'arq-detalh', arquivo: 'arquitetos', modelo: 'arquitetos/index.html', nome: 'arquitetos · detalhamento por nicho', ancora: '#detalhamento',
      titulo: 'executivo e <span class="script">detalhamento</span>',
      descricao: 'cada cartão é um nicho (marcenaria, marmoraria, elétrica…). dentro, as pranchas de vários clientes. a capa aparece inteira. nunca suba prancha com carimbo, logo ou dados de cliente.',
      grupos: [
        { titulo: 'textos', campos: [texto('detalh_chamada', 'chamada'), titulo('detalh_titulo'), textoLongo('detalh_texto', 'texto'), texto('detalh_botao', 'botão')] },
        { titulo: 'nichos', campos: [listaProjetos('detalhamentos', 'assets/img/nichos', 'nichos')] },
      ],
    },
    {
      id: 'arq-ia', arquivo: 'arquitetos', modelo: 'arquitetos/index.html', nome: 'arquitetos · render com IA', ancora: '#ia',
      titulo: 'render com <span class="script">IA</span>',
      descricao: 'as comparações de arrastar (print × IA) e os projetos com render. nunca escreva o nome da ferramenta de IA: só “IA (método próprio)”.',
      grupos: [
        { titulo: 'textos', campos: [texto('ia_chamada', 'chamada'), titulo('ia_titulo'), textoLongo('ia_texto', 'texto'), texto('ia_botao', 'botão')] },
        { titulo: 'antes e depois', campos: [listaComparacoes('comparacoes', '')] },
        { titulo: 'projetos com IA', campos: [texto('projetos_titulo', 'título da lista'), listaProjetos('projetos', 'assets/img/projetos')] },
      ],
    },
    {
      id: 'arq-modelagem', arquivo: 'arquitetos', modelo: 'arquitetos/index.html', nome: 'arquitetos · modelagem 3D', ancora: '#modelagem',
      titulo: 'o projeto em <span class="script">3D</span>',
      descricao: 'só os prints da modelagem, feita seguindo o projeto do arquiteto.',
      grupos: [
        { titulo: 'textos', campos: [texto('modelagem_chamada', 'chamada'), titulo('modelagem_titulo'), textoLongo('modelagem_texto', 'texto')] },
        { titulo: 'projetos', campos: [listaProjetos('modelagem_projetos', 'assets/img/projetos')] },
      ],
    },
    {
      id: 'arq-vray', arquivo: 'arquitetos', modelo: 'arquitetos/index.html', nome: 'arquitetos · V-Ray', ancora: '#vray',
      titulo: 'renders em <span class="script">V-Ray</span>',
      descricao: 'os renders feitos em V-Ray, separados por projeto.',
      grupos: [
        { titulo: 'textos', campos: [texto('vray_chamada', 'chamada'), titulo('vray_titulo'), textoLongo('vray_texto', 'texto')] },
        { titulo: 'projetos', campos: [listaProjetos('vray_projetos', 'assets/img/gallery')] },
      ],
    },
    {
      id: 'arq-book', arquivo: 'arquitetos', modelo: 'arquitetos/index.html', nome: 'arquitetos · book de vendas', ancora: '#book',
      titulo: 'book de <span class="script">vendas</span>',
      descricao: 'o empreendimento completo. a primeira imagem aparece grande. cada imagem tem um grupo (condomínio, casa ou interiores) para os filtros.',
      grupos: [
        { titulo: 'imagens', campos: [
          { type: 'list', name: 'book_imagens', label: '', singular: 'imagem', layout: 'grade', fotoEmMassa: 'imagem',
            fields: [
              { type: 'image', name: 'imagem', label: '', pasta: 'assets/img/ia', proporcao: '16/10', enquadramento: 'enquadramento', curto: true },
              texto('legenda', 'legenda'),
              { type: 'opcoes', name: 'grupo', label: '', opcoes: [['condominio', 'condomínio'], ['casa', 'casa'], ['interiores', 'interiores']] },
            ],
            novo: () => ({ imagem: '', legenda: '', grupo: 'interiores' }) },
        ] },
        { titulo: 'planta humanizada (ao lado)', campos: [
          { type: 'image', name: 'book_planta', label: 'planta', pasta: 'assets/img/ia', proporcao: '9/16' },
          texto('book_planta_legenda', 'legenda'),
        ] },
        { titulo: 'textos e ficha', campos: [texto('book_chamada', 'chamada'), titulo('book_titulo'), textoLongo('book_texto', 'texto'),
          texto('book_nome', 'nome do empreendimento'),
          { type: 'list', name: 'book_ficha', label: 'ficha', singular: 'linha', resumo: (f) => f.rotulo,
            fields: [{ type: 'icon', name: 'icone', label: 'ícone' }, texto('rotulo', 'item'), texto('valor', 'valor')], novo: () => ({ icone: 'check', rotulo: '', valor: '' }) }] },
        { titulo: 'antes e depois do book', campos: [listaComparacoes('book_comparacoes', '')] },
      ],
    },
    {
      id: 'est-topo', arquivo: 'estudantes', modelo: 'estudantes/index.html', nome: 'estudantes · topo e serviços', ancora: '#topo',
      titulo: 'página dos <span class="script">estudantes</span>',
      descricao: 'o começo da página /estudantes, os cartões de serviço e o passo a passo.',
      grupos: [
        { titulo: 'textos', campos: [texto('chamada', 'chamada'), titulo(), textoLongo('texto', 'texto'),
          { type: 'list', name: 'etiquetas', label: 'etiquetas', singular: 'etiqueta', layout: 'chips' }] },
        { titulo: 'imagem (círculo)', campos: [
          { type: 'image', name: 'imagem', label: 'imagem', pasta: 'assets/img/estudantes', proporcao: '1/1' },
          texto('imagem_alt', 'descrição da imagem'),
        ] },
        { titulo: 'botão', campos: [texto('botao', 'texto do botão'), texto('mensagem_whatsapp', 'mensagem que já vem escrita no WhatsApp')] },
        { titulo: 'serviços', campos: [texto('servicos_chamada', 'chamada'), titulo('servicos_titulo'),
          { type: 'list', name: 'servicos', label: '', singular: 'serviço', resumo: (x) => x.titulo,
            fields: [{ type: 'icon', name: 'icone', label: 'ícone' }, texto('titulo', 'título'), textoLongo('texto', 'texto')],
            novo: () => ({ icone: 'mapa', titulo: '', texto: '' }) }] },
        { titulo: 'passo a passo', campos: [texto('etapas_chamada', 'chamada'), titulo('etapas_titulo'),
          { type: 'list', name: 'etapas', label: '', singular: 'etapa', resumo: (e) => e.titulo,
            fields: [texto('titulo', 'título'), textoLongo('texto', 'texto')], novo: () => ({ titulo: '', texto: '' }) }] },
      ],
    },
    {
      id: 'est-trabalhos', arquivo: 'estudantes', modelo: 'estudantes/index.html', nome: 'estudantes · trabalhos', ancora: '#mapas',
      titulo: 'mapas, pranchas e <span class="script">slides</span>',
      descricao: 'cada bloco é uma parte da página (mapas, pranchas, diagramas, slides…). nos mapas, cada item é um mapa só: lugar + tipo de mapa. nunca use imagem com carimbo, RGM, orientador ou legenda.',
      grupos: [
        { titulo: 'blocos', campos: [
          { type: 'list', name: 'secoes', label: '', singular: 'bloco', resumo: (x) => x.chamada,
            fields: [
              { type: 'opcoes', name: 'tipo', label: 'tipo', opcoes: [['mapas', 'mapas (círculos)'], ['pranchas', 'pranchas'], ['diagramas', 'diagramas'], ['slides', 'slides'], ['docs', 'apresentações e portfólios (dois botões)'], ['galeria', 'galeria']] },
              { type: 'duas', campos: [texto('chamada', 'chamada'), titulo()] },
              textoLongo('texto', 'texto'),
              { type: 'duas', campos: [texto('curto', 'nome curto (início)'), texto('frase', 'frase curta (início)')] },
              { type: 'duas', campos: [{ type: 'icon', name: 'icone', label: 'ícone' }, texto('botao', 'botão')] },
              textoLongo('fiz', 'o que eu fiz (padrão do bloco)'),
              { type: 'list', name: 'softwares', label: 'softwares (padrão do bloco)', singular: 'software', layout: 'chips' },
              listaProjetos('projetos', 'assets/img/estudantes'),
            ],
            novo: () => ({ id: 'bloco-' + Date.now().toString(36), tipo: 'galeria', chamada: '', titulo: '', texto: '', projetos: [] }) },
        ] },
        { titulo: 'passo a passo', campos: [texto('etapas_chamada', 'chamada'), titulo('etapas_titulo'),
          { type: 'list', name: 'etapas', label: '', singular: 'etapa', resumo: (e) => e.titulo,
            fields: [{ type: 'icon', name: 'icone', label: 'ícone' }, texto('titulo', 'título'), textoLongo('texto', 'texto')], novo: () => ({ icone: 'check', titulo: '', texto: '' }) }] },
      ],
    },
    {
      arquivo: 'como_funciona', nome: 'como funciona', ancora: '#como-funciona',
      titulo: 'como <span class="script">funciona</span>',
      descricao: 'o passo a passo do atendimento. a numeração (01, 02…) é automática.',
      grupos: [
        { titulo: 'etapas', campos: [
          { type: 'list', name: 'etapas', label: '', singular: 'etapa', resumo: (e) => e.titulo,
            fields: [{ type: 'icon', name: 'icone', label: 'ícone' }, texto('titulo', 'título'), textoLongo('texto', 'texto')], novo: () => ({ icone: 'check', titulo: '', texto: '' }) },
        ] },
        { titulo: 'aviso sobre prazos', campos: [textoLongo('nota', 'frase embaixo das etapas')] },
        { titulo: 'textos da seção', campos: cabecalho },
      ],
    },
    {
      arquivo: 'sobre_mim', nome: 'sobre mim', ancora: '#cursos',
      titulo: 'sobre <span class="script">mim</span>',
      descricao: 'o bloco “método próprio” com seus selos.',
      grupos: [{ titulo: 'textos', campos: [...cabecalho, selos] }],
    },
    {
      arquivo: 'contato', nome: 'chamada final', ancora: '#contato',
      titulo: 'chamada <span class="script">final</span>',
      descricao: 'o bloco escuro no fim da página, com os botões de orçamento e e-mail.',
      grupos: [{ titulo: 'textos', campos: [
        texto('frase', 'frase em letra cursiva'), texto('titulo', 'título'), textoLongo('texto', 'texto'),
        { type: 'duas', campos: [texto('botao_orcamento', 'botão de orçamento'), texto('botao_email', 'botão de e-mail')] },
      ] }],
    },
    {
      arquivo: 'cores', nome: 'cores', ancora: '',
      titulo: '<span class="script">cores</span> do site',
      descricao: 'as cores de todo o site. toque na bolinha para escolher no quadro, ou digite o HEX ou o RGB. “original” volta à cor da sua identidade.',
      grupos: [
        { titulo: 'fundos e cartões', campos: [
          { type: 'duas', campos: [cor('fundo', 'fundo principal', '#f5f2ee'), cor('fundo_2', 'fundo secundário', '#d9d3c4')] },
          cor('cartao', 'cartões e caixas', '#ffffff'),
        ] },
        { titulo: 'cores da marca', campos: [
          { type: 'duas', campos: [cor('principal', 'principal (azul)', '#4b5e6c'), cor('principal_escuro', 'principal escuro', '#3e4d59')] },
          { type: 'duas', campos: [cor('destaque', 'destaque (rosé)', '#d1ada4'), cor('destaque_escuro', 'destaque escuro', '#ab8e86')] },
          { type: 'duas', campos: [cor('destaque_suave', 'destaque suave', '#e1cac4'), cor('destaque_clarinho', 'destaque clarinho', '#eee0dc')] },
        ] },
        { titulo: 'textos e linhas', campos: [
          { type: 'duas', campos: [cor('texto', 'textos', '#334049'), cor('texto_suave', 'textos suaves', '#86929a')] },
          { type: 'duas', campos: [cor('texto_claro', 'textos sobre fundo escuro', '#ffffff'), cor('linhas', 'linhas e bordas', '#e0dbce')] },
        ] },
      ],
    },
    {
      arquivo: 'geral', nome: 'contato e dados', ancora: '#contato',
      titulo: 'contato e <span class="script">dados gerais</span>',
      descricao: 'WhatsApp, e-mail e Instagram valem para todos os botões e links do site.',
      grupos: [
        { titulo: 'contato', campos: [
          { type: 'duas', campos: [
            texto('whatsapp_numero', 'WhatsApp (só números)', { hint: 'com 55 e DDD. ex.: 5511969288192' }),
            texto('whatsapp_exibicao', 'WhatsApp (como aparece no rodapé)'),
          ] },
          { type: 'duas', campos: [texto('email', 'e-mail'), texto('instagram_usuario', 'Instagram (sem @)')] },
        ] },
        { titulo: 'rodapé', campos: [textoLongo('rodape_descricao', 'descrição'), texto('rodape_servicos', 'linha final')] },
        { titulo: 'Google e aba do navegador', campos: [
          texto('titulo_pagina', 'título da aba do navegador'),
          textoLongo('descricao_pagina', 'descrição que aparece no Google'),
          { type: 'duas', campos: [texto('marca', 'logo (texto)'), texto('nome', 'nome completo')] },
        ] },
      ],
    },
    {
      id: 'orc-aparencia', aba: 'orcamento', arquivo: 'orcamento', nome: 'letras, cores e topo',
      titulo: 'letras, cores <span class="script">e topo</span>',
      descricao: 'tamanho das letras, cores de todo o orçamento e a faixa do topo.',
      grupos: [
        { titulo: 'tamanho das letras', campos: [
          { type: 'escala', name: 'tamanho_textos', label: 'textos', hint: 'todos os textos do orçamento, mantendo a proporção entre eles.' },
          { type: 'escala', name: 'tamanho_titulos', label: 'títulos em letra cursiva' },
          { type: 'escala', name: 'tamanho_saudacao', label: '“muito prazer!”' },
        ] },
        { titulo: 'cores do orçamento', campos: [
          { type: 'duas', campos: [cor('cor_fundo', 'fundo', '#f4efe9'), cor('cor_fundo_alt', 'fundo das seções alternadas', '#fbf9f6')] },
          { type: 'duas', campos: [cor('cor_cartao', 'cartões e tabelas', '#ffffff'), cor('cor_linhas', 'linhas e bordas', '#e5ddd4')] },
          { type: 'duas', campos: [cor('cor_principal', 'principal (azul)', '#4a5d6c'), cor('cor_destaque', 'destaque (rosé)', '#c9938a')] },
          { type: 'duas', campos: [cor('cor_destaque_suave', 'destaque suave', '#f1dcd6'), cor('cor_positivo', 'vantagens e economia (verde)', '#5e8f63')] },
          { type: 'duas', campos: [cor('cor_texto', 'textos', '#2f3a43'), cor('cor_texto_suave', 'textos suaves', '#77828c')] },
          cor('cor_texto_claro', 'textos sobre fundo escuro', '#ffffff'),
        ] },
        { titulo: 'faixa do topo e arquivo', campos: [
          { type: 'duas', campos: [texto('topo_esquerda', 'faixa do topo (esquerda)'), texto('topo_direita', 'faixa do topo (direita)')] },
          texto('titulo_aba', 'nome do arquivo PDF', { hint: 'aparece como nome sugerido ao salvar o PDF.' }),
        ] },
      ],
    },
    {
      id: 'orc-apresentacao', aba: 'orcamento', arquivo: 'orcamento', nome: 'apresentação',
      titulo: 'sua <span class="script">apresentação</span>',
      descricao: 'foto, saudação, texto, programas e os selos de formação.',
      grupos: [
        { titulo: 'topo e apresentação', campos: [
          { type: 'image', name: 'foto', label: 'sua foto', pasta: 'assets/img/orcamento', proporcao: '25/31', forma: 'arco', enquadramento: 'foto_enquadramento' },
          texto('foto_alt', 'descrição da foto', { hint: 'usada por leitores de tela (acessibilidade).' }),
          texto('saudacao', 'saudação (em letra cursiva)'),
          { type: 'markdown', name: 'apresentacao', label: 'texto de apresentação', hint: 'selecione palavras e clique em B para deixar em negrito. deixe uma linha em branco para começar outro parágrafo.' },
          { type: 'list', name: 'ferramentas', label: 'programas (pílulas)', singular: 'programa', layout: 'chips' },
          { type: 'list', name: 'credenciais', label: 'selos abaixo da apresentação', singular: 'selo', resumo: (c) => (typeof c === 'string' ? c : c.titulo),
            fields: [{ type: 'icon', name: 'icone', label: 'ícone', icones: ICONES_ORCAMENTO }, { type: 'duas', campos: [texto('titulo', 'título'), texto('texto', 'texto menor')] }],
            novo: () => ({ icone: 'check', titulo: '', texto: '' }) },
        ] },
      ],
    },
    {
      id: 'orc-metodos', aba: 'orcamento', arquivo: 'orcamento', nome: 'os dois métodos',
      titulo: 'os dois <span class="script">métodos</span>',
      descricao: 'os cartões lado a lado de cada método. o trecho entre *asteriscos* nos títulos sai em letra cursiva; **dois asteriscos** deixam em negrito.',
      grupos: [
        { titulo: 'os dois métodos', campos: [
          texto('metodos_chamada', 'chamada (texto pequeno acima do título)'), titulo('metodos_titulo'), textoLongo('metodos_texto', 'texto'),
          texto('ideal_rotulo', 'título da lista (ex.: ideal para)'),
          { type: 'list', name: 'metodos', label: 'cartões', singular: 'método', resumo: (m) => m.nome,
            fields: [
              { type: 'image', name: 'imagem', label: 'imagem de exemplo', pasta: 'assets/img/orcamento', proporcao: '16/10', enquadramento: 'enquadramento' },
              { type: 'duas', campos: [texto('nome', 'nome'), texto('destaque', 'pílula de destaque', { hint: 'ex.: mais escolhido, em alta. deixe vazio para não mostrar.' })] },
              texto('rotulo', 'texto pequeno acima do nome'),
              textoLongo('descricao', 'descrição', { hint: 'use **dois asteriscos** para negrito.' }),
              { type: 'list', name: 'medidores', label: 'barrinhas (nota de 0 a 5)', singular: 'barrinha', resumo: (b) => `${b.nome || ''} ${b.nota ?? ''}/5`,
                fields: [{ type: 'icon', name: 'icone', label: 'ícone', icones: ICONES_ORCAMENTO }, { type: 'duas', campos: [texto('nome', 'nome'), { type: 'number', name: 'nota', label: 'nota (0 a 5)' }] }],
                novo: () => ({ icone: 'target', nome: '', nota: 3 }) },
              { type: 'list', name: 'ideal', label: 'lista “ideal para”', singular: 'item', resumo: (i) => i.texto,
                fields: [{ type: 'icon', name: 'icone', label: 'ícone', icones: ICONES_ORCAMENTO }, texto('texto', 'texto')],
                novo: () => ({ icone: 'check', texto: '' }) },
              { type: 'icon', name: 'ponto_icone', label: 'ícone do ponto forte', icones: ICONES_ORCAMENTO },
              { type: 'duas', campos: [texto('ponto_titulo', 'ponto forte (título)'), texto('ponto_texto', 'ponto forte (texto)')] },
            ],
            novo: () => ({ imagem: '', nome: '', destaque: '', rotulo: '', descricao: '', medidores: [], ideal: [], ponto_icone: 'star', ponto_titulo: '', ponto_texto: '' }) },
        ] },
      ],
    },
    {
      id: 'orc-tabela', aba: 'orcamento', arquivo: 'orcamento', nome: 'tabela comparativa',
      titulo: 'tabela <span class="script">lado a lado</span>',
      descricao: 'as linhas da comparação e a frase abaixo dela.',
      grupos: [
        { titulo: 'tabela lado a lado', campos: [
          { type: 'duas', campos: [texto('comparativo_coluna_1', 'nome da 1ª coluna'), texto('comparativo_coluna_2', 'nome da 2ª coluna')] },
          texto('comparativo_rotulo', 'título da tabela'),
          { type: 'list', name: 'comparativo', label: 'linhas', singular: 'linha', resumo: (c) => c.criterio,
            fields: [
              { type: 'icon', name: 'icone', label: 'ícone', icones: ICONES_ORCAMENTO },
              texto('criterio', 'critério'),
              { type: 'duas', campos: [texto('vray', '1ª coluna'), texto('vray_detalhe', 'detalhe (menor)')] },
              { type: 'opcoes', name: 'vray_vantagem', label: '1ª coluna é vantagem?', opcoes: [['sim', '✓ sim'], ['nao', 'não']] },
              { type: 'duas', campos: [texto('ia', '2ª coluna'), texto('ia_detalhe', 'detalhe (menor)')] },
              { type: 'opcoes', name: 'ia_vantagem', label: '2ª coluna é vantagem?', opcoes: [['sim', '✓ sim'], ['nao', 'não']] },
            ],
            novo: () => ({ icone: 'check', criterio: '', vray: '', vray_detalhe: '', vray_vantagem: 'nao', ia: '', ia_detalhe: '', ia_vantagem: 'nao' }) },
          textoLongo('comparativo_dica', 'frase abaixo da tabela', { hint: 'use **dois asteriscos** para negrito.' }),
        ] },
      ],
    },
    {
      id: 'orc-valores', aba: 'orcamento', arquivo: 'orcamento', nome: 'valores',
      titulo: '<span class="script">valores</span>',
      descricao: 'os pacotes, o que está incluso e a chamada para projeto completo.',
      grupos: [
        { titulo: 'valores', campos: [
          texto('valores_chamada', 'chamada'), titulo('valores_titulo'),
          { type: 'duas', campos: [texto('valores_rotulo_por_imagem', 'texto “valor por imagem”'), texto('selo_mais_pedido', 'selo do mais pedido')] },
          { type: 'list', name: 'pacotes', label: 'pacotes', singular: 'pacote', resumo: (p) => `${p.quantidade} imagem(ns)`,
            hint: 'digite só o total de cada pacote. o valor por imagem e a economia são calculados sozinhos, comparando com o primeiro pacote.',
            fields: [
              { type: 'number', name: 'quantidade', label: 'quantidade de imagens' },
              { type: 'duas', campos: [{ type: 'number', name: 'vray', label: 'total na 1ª coluna (R$)' }, { type: 'number', name: 'ia', label: 'total na 2ª coluna (R$)' }] },
              { type: 'opcoes', name: 'mais_pedido', label: 'mais pedido em', opcoes: [['nenhum', 'nenhum'], ['vray', '1ª coluna'], ['ia', '2ª coluna'], ['ambos', 'os dois']] },
            ],
            novo: () => ({ quantidade: 20, vray: 0, ia: 0, mais_pedido: 'nenhum' }) },
          texto('inclusos_titulo', 'título dos inclusos'),
          { type: 'list', name: 'inclusos', label: 'o que está incluso', singular: 'item', resumo: (i) => i.texto,
            fields: [{ type: 'icon', name: 'icone', label: 'ícone', icones: ICONES_ORCAMENTO }, texto('texto', 'texto')],
            novo: () => ({ icone: 'check', texto: '' }) },
          { type: 'duas', campos: [texto('mais_titulo', 'chamada “projeto completo”'), texto('mais_botao', 'texto do botão')] },
          textoLongo('mais_texto', 'texto'),
          texto('mais_mensagem', 'mensagem que já vem escrita no WhatsApp'),
        ] },
      ],
    },
    {
      id: 'orc-portfolio', aba: 'orcamento', arquivo: 'orcamento', nome: 'portfólio',
      titulo: 'portfólio do <span class="script">orçamento</span>',
      descricao: 'as fotos que aparecem no orçamento (separadas da galeria do site).',
      grupos: [
        { titulo: 'portfólio', campos: [
          texto('portfolio_chamada', 'chamada'), titulo('portfolio_titulo'),
          { type: 'duas', campos: [texto('legenda_vray', 'legenda do selo V-Ray'), texto('legenda_ia', 'legenda do selo IA')] },
          { type: 'opcoes', name: 'portfolio_colunas', label: 'fotos por linha (menos fotos = imagens maiores)', opcoes: [['3', '3 por linha'], ['4', '4 por linha'], ['5', '5 por linha']] },
          { type: 'duas', campos: [texto('portfolio_rotulo_projeto', 'texto acima do nome (ex.: Projeto)'), texto('portfolio_link_texto', 'link do Instagram')] },
          { type: 'list', name: 'portfolio', label: 'fotos', singular: 'foto', layout: 'grade', fotoEmMassa: 'imagem',
            fields: [
              { type: 'image', name: 'imagem', label: '', pasta: 'assets/img/orcamento', proporcao: '4/5', enquadramento: 'enquadramento', curto: true },
              texto('projeto', 'projeto / cliente'),
              { type: 'opcoes', name: 'tipo', label: '', opcoes: [['vray', 'V-Ray'], ['ia', 'IA']] },
            ],
            novo: () => ({ imagem: '', projeto: '', tipo: 'vray' }) },
        ] },
      ],
    },
    {
      id: 'orc-etapas', aba: 'orcamento', arquivo: 'orcamento', nome: 'etapas e prazos',
      titulo: 'etapas e <span class="script">prazos</span>',
      descricao: 'como funciona, prazos e bom saber.',
      grupos: [
        { titulo: 'como funciona, prazos e bom saber', campos: [
          texto('etapas_chamada', 'chamada'), titulo('etapas_titulo'),
          { type: 'list', name: 'etapas', label: 'etapas (a numeração é automática)', singular: 'etapa', resumo: (e) => e.titulo,
            fields: [{ type: 'icon', name: 'icone', label: 'ícone', icones: ICONES_ORCAMENTO }, texto('titulo', 'título'), textoLongo('texto', 'texto')],
            novo: () => ({ icone: 'check', titulo: '', texto: '' }) },
          texto('prazos_titulo', 'título da coluna de prazos'),
          { type: 'list', name: 'prazos', label: 'prazos', singular: 'item', resumo: (i) => i.texto,
            fields: [{ type: 'icon', name: 'icone', label: 'ícone', icones: ICONES_ORCAMENTO }, texto('texto', 'texto', { hint: 'use **dois asteriscos** para negrito.' })],
            novo: () => ({ icone: 'check', texto: '' }) },
          texto('saber_titulo', 'título da coluna “bom saber”'),
          { type: 'list', name: 'saber', label: 'bom saber', singular: 'item', resumo: (i) => i.texto,
            fields: [{ type: 'icon', name: 'icone', label: 'ícone', icones: ICONES_ORCAMENTO }, texto('texto', 'texto', { hint: 'use **dois asteriscos** para negrito.' })],
            novo: () => ({ icone: 'check', texto: '' }) },
        ] },
      ],
    },
    {
      id: 'orc-contato', aba: 'orcamento', arquivo: 'orcamento', nome: 'contato',
      titulo: 'chamada <span class="script">final</span>',
      descricao: 'o bloco azul do fim, com WhatsApp, e-mail e Instagram.',
      grupos: [
        { titulo: 'chamada final e contatos', campos: [
          texto('final_titulo', 'título (em letra cursiva)'), textoLongo('final_texto', 'texto'),
          { type: 'duas', campos: [texto('final_botao', 'texto do botão'), texto('final_mensagem', 'mensagem que já vem escrita no WhatsApp')] },
          { type: 'duas', campos: [
            texto('whatsapp_numero', 'WhatsApp (só números)', { hint: 'com 55 e DDD. ex.: 5511969288192' }),
            texto('whatsapp_exibicao', 'WhatsApp (como aparece)'),
          ] },
          { type: 'duas', campos: [texto('email', 'e-mail'), texto('instagram_usuario', 'Instagram (sem @)')] },
          texto('site', 'site', { hint: 'ex.: lais3d.com.br. deixe vazio para não mostrar.' }),
        ] },
      ],
    },
    {
      id: 'pdf-capa', aba: 'pdf', arquivo: 'pdf', nome: 'topo e apresentação', modelo: 'portfolio-pdf.html',
      titulo: 'topo e <span class="script">apresentação</span>',
      descricao: 'o título, sua foto, o “muito prazer!”, o botão de orçamento, os 3 selos e a faixa rosa.',
      grupos: [
        { titulo: 'topo', campos: [{ type: 'objeto', name: 'capa', campos: [
          { type: 'duas', campos: [texto('barra', 'texto pequeno do topo'), texto('ano', 'ano')] },
          titulo('titulo', 'título grande'),
          { type: 'image', name: 'foto', label: 'sua foto', pasta: 'assets/img', proporcao: '3/4', forma: 'arco', enquadramento: 'foto_enquadramento' },
        ] }] },
        { titulo: 'muito prazer!', campos: [{ type: 'objeto', name: 'apresentacao', campos: [
          texto('saudacao', 'saudação (em letra cursiva)'),
          { type: 'markdown', name: 'texto', label: 'sua apresentação', hint: 'dois parágrafos curtos funcionam melhor. selecione palavras e clique em B para negrito.' },
          { ...selos, label: 'selos (até 3, lado a lado)' },
        ] }] },
        { titulo: 'botão de orçamento', campos: [{ type: 'objeto', name: 'orcamento', campos: [
          texto('botao', 'texto do botão', { hint: 'aparece no topo e no fim da folha.' }),
          textoLongo('mensagem', 'mensagem que já vem escrita no WhatsApp'),
        ] }] },
        { titulo: 'faixa rosa', campos: [
          { type: 'list', name: 'faixa', label: 'itens da faixa', singular: 'item', layout: 'chips' },
        ] },
      ],
    },
    {
      id: 'pdf-trabalhos', aba: 'pdf', arquivo: 'pdf', nome: 'serviços, renders e casos', modelo: 'portfolio-pdf.html',
      titulo: 'renders e <span class="script">estudos de caso</span>',
      descricao: 'quais fotos entram vem da seção “portfólio” do site: cada foto pode ficar “fora do PDF”. os serviços, os números e os estudos de caso vêm das seções do site.',
      grupos: [
        { titulo: 'serviços', campos: [{ type: 'objeto', name: 'servicos', campos: [
          { type: 'duas', campos: [texto('chamada', 'chamada (texto pequeno)'), titulo()] },
        ] }] },
        { titulo: 'renders', campos: [{ type: 'objeto', name: 'galeria', campos: [
          { type: 'duas', campos: [texto('chamada', 'chamada (texto pequeno)'), titulo()] },
          { type: 'number', name: 'quantidade', label: 'quantas fotos no PDF', hint: '15 é o ideal: com o cartão “+ renders no site”, fecha 4 linhas de 4. use 11 para 3 linhas.' },
          { type: 'liga', name: 'intercalar', label: 'intercalar V-Ray e IA (uma de cada)' },
        ] }] },
        { titulo: 'estudos de caso', campos: [{ type: 'objeto', name: 'casos', campos: [
          { type: 'duas', campos: [texto('chamada', 'chamada (texto pequeno)'), titulo()] },
          textoLongo('texto', 'texto'),
        ] }] },
      ],
    },
    {
      id: 'pdf-final', aba: 'pdf', arquivo: 'pdf', nome: 'print × IA e fechamento', modelo: 'portfolio-pdf.html',
      titulo: 'print × IA e <span class="script">fechamento</span>',
      descricao: 'o bloco print × IA (as imagens vêm da seção “comparar” do site) e o fim azul com orçamento, WhatsApp, site e contatos.',
      grupos: [
        { titulo: 'bloco “print × IA”', campos: [{ type: 'objeto', name: 'botao_site', campos: [
          { type: 'duas', campos: [texto('chamada', 'chamada (texto pequeno)'), titulo()] }, textoLongo('texto', 'texto'),
          { type: 'duas', campos: [texto('botao', 'texto do botão'), texto('link', 'link', { hint: 'ex.: https://www.lais3d.com.br/#compare' })] },
        ] }] },
        { titulo: 'fim da folha', campos: [{ type: 'objeto', name: 'encerramento', campos: [
          { type: 'duas', campos: [texto('frase', 'frase (em letra cursiva)'), texto('titulo', 'título')] },
          textoLongo('texto', 'texto'),
          { type: 'duas', campos: [texto('botao', 'botão do WhatsApp'), texto('botao_site', 'botão do site')] },
        ] }] },
      ],
    },
    {
      id: 'pdf-paginas', aba: 'pdf', arquivo: 'pdf', nome: 'partes do PDF', modelo: 'portfolio-pdf.html',
      titulo: 'partes do <span class="script">PDF</span>',
      descricao: 'uma folha só. escolha o que entra.',
      grupos: [
        { titulo: 'o que entra na folha', campos: [{ type: 'objeto', name: 'secoes', campos: [
          { type: 'liga', name: 'sobre', label: 'foto, “muito prazer!” e selos' },
          { type: 'liga', name: 'faixa', label: 'faixa rosa' },
          { type: 'liga', name: 'numeros', label: 'números (anos, imagens, softwares)' },
          { type: 'liga', name: 'servicos', label: 'serviços' },
          { type: 'liga', name: 'portfolio', label: 'seleção de renders' },
          { type: 'liga', name: 'botao_site', label: 'print × IA' },
          { type: 'liga', name: 'projetos', label: 'estudos de caso' },
          { type: 'liga', name: 'como_funciona', label: 'como funciona e softwares' },
        ] }] },
      ],
    },
    /* ---------- Proposta para moradores (PDF de folha única, 794px) ---------- */
    {
      id: 'mor-aparencia', aba: 'moradores', arquivo: 'moradores', ancora: '#m-topo', nome: 'cores e faixa do topo',
      titulo: 'cores e <span class="script">faixa do topo</span>',
      descricao: 'as cores de toda a proposta, a faixa escura do topo e o nome do arquivo.',
      grupos: [
        { titulo: 'faixa do topo', campos: [
          texto('faixa_rotulo', 'texto pequeno (ex.: proposta exclusiva)'),
          texto('faixa_texto', 'frase da faixa', { hint: 'use **dois asteriscos** para negrito.' }),
          texto('faixa_selo', 'selo à direita', { hint: 'deixe vazio para não mostrar.' }),
          texto('titulo_aba', 'nome do arquivo PDF', { hint: 'aparece como nome sugerido ao salvar o PDF.' }),
        ] },
        { titulo: 'cores', campos: [
          { type: 'duas', campos: [cor('cor_fundo', 'fundo', '#f7f5f1'), cor('cor_cartao', 'cartões brancos', '#ffffff')] },
          { type: 'duas', campos: [cor('cor_cartao_suave', 'cartões bege', '#f2ece6'), cor('cor_linhas', 'linhas e bordas', '#e7e2d9')] },
          { type: 'duas', campos: [cor('cor_principal', 'principal (azul petróleo)', '#2a4352'), cor('cor_secundaria', 'bloco final', '#4a5d6b')] },
          { type: 'duas', campos: [cor('cor_destaque', 'destaque (rosé)', '#af8c86'), cor('cor_destaque_suave', 'rosé suave', '#d0aca3')] },
          { type: 'duas', campos: [cor('cor_destaque_claro', 'rosé bem claro (cartões)', '#e7d5cf'), cor('cor_texto', 'textos', '#584f4a')] },
        ] },
      ],
    },
    {
      id: 'mor-topo', aba: 'moradores', arquivo: 'moradores', ancora: '#m-topo', nome: 'topo, carta e transparência',
      titulo: 'topo e <span class="script">carta</span>',
      descricao: 'a frase de impacto, a imagem, sua foto, a cartinha e o bloco de transparência. nos títulos, o trecho entre *asteriscos* sai na letra The Seasons.',
      grupos: [
        { titulo: 'topo', campos: [
          { type: 'duas', campos: [texto('marca', 'logo (texto)'), texto('marca_sub', 'texto ao lado do logo')] },
          textoLongo('titulo', 'frase de impacto', { hint: 'cada linha do campo vira uma linha na folha. o trecho entre *asteriscos* sai em The Seasons.' }),
          { type: 'markdown', name: 'texto', label: 'texto abaixo da frase', hint: 'use **dois asteriscos** para negrito.' },
          { type: 'image', name: 'imagem_destaque', label: 'imagem do topo', pasta: 'assets/img/moradores', proporcao: '4/5', enquadramento: 'imagem_destaque_enquadramento' },
          texto('imagem_legenda', 'legenda da imagem', { hint: 'deixe vazio para não mostrar.' }),
          { type: 'image', name: 'foto', label: 'sua foto (círculo)', pasta: 'assets/img/moradores', proporcao: '1/1', enquadramento: 'foto_enquadramento' },
        ] },
        { titulo: 'cartinha', campos: [
          { type: 'markdown', name: 'carta', label: 'texto da carta', hint: 'use **dois asteriscos** para negrito.' },
          texto('carta_assinatura', 'assinatura (em The Seasons)'),
        ] },
        { titulo: 'transparência', campos: [
          texto('transparencia_rotulo', 'título pequeno'),
          { type: 'markdown', name: 'transparencia_texto', label: 'texto', hint: 'use **dois asteriscos** para negrito.' },
        ] },
      ],
    },
    {
      id: 'mor-motivos', aba: 'moradores', arquivo: 'moradores', ancora: '#m-motivos', nome: 'por que fazer o projeto',
      titulo: 'por que fazer <span class="script">o projeto</span>',
      descricao: 'os motivos numerados (a numeração é automática).',
      grupos: [
        { titulo: 'motivos', campos: [
          texto('motivos_chamada', 'chamada (texto pequeno acima do título)'), titulo('motivos_titulo'),
          { type: 'list', name: 'motivos', label: 'motivos', singular: 'motivo', resumo: (x) => x.titulo,
            fields: [texto('titulo', 'título'), textoLongo('texto', 'texto')],
            novo: () => ({ titulo: '', texto: '' }) },
        ] },
      ],
    },
    {
      id: 'mor-ia', aba: 'moradores', arquivo: 'moradores', ancora: '#m-ia', nome: 'IA × projeto',
      titulo: 'IA × <span class="script">projeto</span>',
      descricao: 'o aviso sobre imagens de IA e as duas colunas de comparação.',
      grupos: [
        { titulo: 'aviso sobre IA', campos: [
          texto('ia_chamada', 'chamada'), titulo('ia_titulo'),
          { type: 'markdown', name: 'ia_texto', label: 'texto', hint: 'use **dois asteriscos** para negrito.' },
          texto('ia_ruim_titulo', 'título da coluna “imagem de IA”'),
          { type: 'list', name: 'ia_ruim', label: 'itens da coluna “imagem de IA”', singular: 'item', layout: 'simples', resumo: (x) => x.texto,
            fields: [texto('texto', 'texto')], novo: () => ({ texto: '' }) },
          texto('ia_bom_titulo', 'título da coluna “projeto de verdade”'),
          { type: 'list', name: 'ia_bom', label: 'itens da coluna “projeto de verdade”', singular: 'item', layout: 'simples', resumo: (x) => x.texto,
            fields: [texto('texto', 'texto')], novo: () => ({ texto: '' }) },
        ] },
      ],
    },
    {
      id: 'mor-trabalhos', aba: 'moradores', arquivo: 'moradores', ancora: '#m-trabalhos', nome: 'trabalhos',
      titulo: 'trabalhos <span class="script">reais</span>',
      descricao: 'as fotos em 4:5. dá para escolher imagens que já estão no site ou enviar novas.',
      grupos: [
        { titulo: 'trabalhos', campos: [
          texto('trabalhos_chamada', 'chamada'), titulo('trabalhos_titulo'),
          { type: 'list', name: 'trabalhos', label: 'fotos', singular: 'foto', layout: 'grade', fotoEmMassa: 'imagem',
            fields: [
              { type: 'image', name: 'imagem', label: '', pasta: 'assets/img/moradores', proporcao: '4/5', enquadramento: 'enquadramento', curto: true },
              texto('legenda', 'legenda'),
            ],
            novo: () => ({ imagem: '', legenda: '' }) },
        ] },
      ],
    },
    {
      id: 'mor-pacotes', aba: 'moradores', arquivo: 'moradores', ancora: '#m-pacotes', nome: 'pacotes',
      titulo: '<span class="script">pacotes</span>',
      descricao: 'os pacotes, o que cada um inclui e os valores. preencha a pílula de destaque só no pacote que deve aparecer em azul.',
      grupos: [
        { titulo: 'pacotes', campos: [
          texto('pacotes_chamada', 'chamada'), titulo('pacotes_titulo'),
          { type: 'list', name: 'pacotes', label: 'pacotes', singular: 'pacote', resumo: (x) => `${x.nome || ''} · ${x.valor || ''}`,
            fields: [
              { type: 'duas', campos: [texto('nome', 'nome (em The Seasons)'), texto('rotulo', 'texto pequeno acima do nome')] },
              textoLongo('descricao', 'descrição curta'),
              { type: 'list', name: 'itens', label: 'o que inclui (Enter cria o próximo)', singular: 'item', layout: 'simples', resumo: (x) => x.texto,
                fields: [texto('texto', 'texto', { hint: 'use **dois asteriscos** para negrito.' })], novo: () => ({ texto: '' }) },
              { type: 'duas', campos: [texto('valor', 'valor (ex.: R$ 1.190)'), texto('parcelas', 'texto abaixo do valor')] },
              texto('destaque', 'pílula de destaque', { hint: 'ex.: mais escolhido. o pacote com pílula fica em azul. deixe vazio nos outros.' }),
            ],
            novo: () => ({ rotulo: '', nome: '', descricao: '', itens: [], valor: '', parcelas: 'ou em até 6× no cartão', destaque: '' }) },
        ] },
      ],
    },
    {
      id: 'mor-extras', aba: 'moradores', arquivo: 'moradores', ancora: '#m-extras', nome: 'serviços sob consulta',
      titulo: 'serviços <span class="script">sob consulta</span>',
      descricao: 'os serviços complementares, sem valor. a cor do cartão mostra quem faz.',
      grupos: [
        { titulo: 'serviços complementares', campos: [
          { type: 'duas', campos: [texto('extras_rotulo', 'texto pequeno'), texto('extras_titulo', 'título')] },
          textoLongo('extras_texto', 'texto'),
          { type: 'duas', campos: [texto('extras_legenda_engenheiro', 'legenda: engenheiro'), texto('extras_legenda_lais', 'legenda: Laís')] },
          { type: 'list', name: 'extras', label: 'serviços', singular: 'serviço', resumo: (x) => x.titulo,
            fields: [
              texto('titulo', 'nome do serviço'), texto('texto', 'descrição'),
              { type: 'opcoes', name: 'quem', label: 'quem faz', opcoes: [['engenheiro', 'engenheiro'], ['lais', 'Laís']] },
            ],
            novo: () => ({ titulo: '', texto: '', quem: 'lais' }) },
        ] },
      ],
    },
    {
      id: 'mor-pagamento', aba: 'moradores', arquivo: 'moradores', ancora: '#m-pagamento', nome: 'pagamento e regras',
      titulo: 'pagamento e <span class="script">regras</span>',
      descricao: 'as formas de pagamento e as letras miúdas que protegem o seu trabalho.',
      grupos: [
        { titulo: 'pague do seu jeito', campos: [
          texto('pagamento_chamada', 'chamada'), titulo('pagamento_titulo'), textoLongo('pagamento_texto', 'texto'),
        ] },
        { titulo: 'cartão das etapas (em destaque)', campos: [
          { type: 'duas', campos: [texto('etapas_destaque', 'destaque (em The Seasons)'), texto('etapas_titulo', 'título')] },
          { type: 'list', name: 'etapas', label: 'colunas', singular: 'coluna', resumo: (x) => x.nome,
            fields: [texto('nome', 'pacote(s)'), textoLongo('linhas', 'parcelas', { hint: 'uma parcela por linha.' })],
            novo: () => ({ nome: '', linhas: '' }) },
        ] },
        { titulo: 'outras condições', campos: [
          { type: 'list', name: 'condicoes', label: 'cartões', singular: 'cartão', resumo: (x) => x.titulo,
            fields: [{ type: 'duas', campos: [texto('destaque', 'destaque (em The Seasons)'), texto('titulo', 'título')] }, textoLongo('texto', 'texto')],
            novo: () => ({ destaque: '', titulo: '', texto: '' }) },
        ] },
        { titulo: 'letras miúdas', campos: [
          textoLongo('letras_miudas', 'texto', { hint: 'validade, prazos, medidas, ajustes e o que não está incluso.' }),
        ] },
      ],
    },
    {
      id: 'mor-contato', aba: 'moradores', arquivo: 'moradores', ancora: '#m-contato', nome: 'contato',
      titulo: 'chamada <span class="script">final</span>',
      descricao: 'o bloco azul do fim, com contatos e o QR code do WhatsApp (gerado sozinho).',
      grupos: [
        { titulo: 'chamada final e contatos', campos: [
          titulo('final_titulo', 'título'), textoLongo('final_texto', 'texto'),
          texto('final_mensagem', 'mensagem que já vem escrita no WhatsApp (pelo QR code)'),
          { type: 'duas', campos: [
            texto('whatsapp_numero', 'WhatsApp (só números)', { hint: 'com 55 e DDD. ex.: 5511969288192' }),
            texto('whatsapp_exibicao', 'WhatsApp (como aparece)'),
          ] },
          { type: 'duas', campos: [texto('instagram_usuario', 'Instagram (sem @)'), texto('site', 'site', { hint: 'deixe vazio para não mostrar.' })] },
        ] },
      ],
    },
  ];
  SECOES.forEach((sc) => { sc.id = sc.id || sc.arquivo; sc.aba = sc.aba || 'site'; });
  const ABAS = [['site', 'site'], ['pdf', 'portfólio em PDF'], ['orcamento', 'orçamento (PDF)'], ['moradores', 'proposta moradores (PDF)']];
  const ICONE_ABA = { site: 'globo', pdf: 'arquivo', orcamento: 'cifrao', moradores: 'chave' };
  // Ícone de cada parte no menu ao lado (por id da seção ou por palavra no nome).
  const ICONE_SECAO = {
    inicio: 'casa', portfolio: 'imagem', comparar: 'camadas', projetos: 'arquivo', servicos: 'ferramenta', para_quem: 'pessoa',
    como_funciona: 'lista', sobre_mim: 'estrela', contato: 'telefone', cores: 'paleta', geral: 'telefone',
    'orc-aparencia': 'paleta', 'orc-apresentacao': 'pessoa', 'orc-metodos': 'camadas', 'orc-tabela': 'lista', 'orc-valores': 'cifrao',
    'orc-portfolio': 'imagem', 'orc-etapas': 'lista', 'orc-contato': 'telefone',
    'pdf-capa': 'pessoa', 'pdf-trabalhos': 'imagem', 'pdf-final': 'telefone', 'pdf-paginas': 'camadas',
    'mor-aparencia': 'paleta', 'mor-topo': 'casa', 'mor-motivos': 'pergunta', 'mor-ia': 'faisca', 'mor-trabalhos': 'imagem',
    'mor-pacotes': 'caixa', 'mor-extras': 'ferramenta', 'mor-pagamento': 'cartao', 'mor-contato': 'telefone',
  };
  const iconeUi = (nome) => svgIcone(nome, ICONES_UI);
  const secaoPorId = (id) => SECOES.find((sc) => sc.id === id);
  const ARQUIVOS = [...new Set(SECOES.map((sc) => sc.arquivo))];

  /* ---------- Estado ---------- */
  let token = '';
  const dados = {};            // arquivo -> objeto
  const alterados = new Set(); // arquivos com mudanças não salvas
  const fotosNovas = new Map(); // caminho público -> { blob, url, enviada }
  const modelosSite = {};      // index.html, portfolio-pdf.html e _includes/*.html (prévias ao vivo)
  const originais = {};        // arquivo -> conteúdo salvo (JSON), para saber o que mudou
  let secaoAtual = SECOES[0].id;
  // Desfazer/refazer: fotos do conteúdo inteiro, guardadas a cada pausa na edição.
  const historico = [];
  let refazer = [];
  let estavel = '';
  let timerHistorico = null;
  const NOMES_ARQUIVO = { pdf: 'portfólio em PDF', orcamento: 'orçamento', moradores: 'proposta para moradores' };

  /* ---------- Utilidades ---------- */
  const $ = (sel) => document.querySelector(sel);
  const el = (tag, cls, conteudo) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (conteudo != null) e.textContent = conteudo;
    return e;
  };
  // "manter conectada": o token fica no aparelho (localStorage); sem isso, só até fechar o
  // navegador (sessionStorage).
  const guardarToken = (valor, lembrar) => {
    try {
      localStorage.removeItem(CHAVE_TOKEN);
      sessionStorage.removeItem(CHAVE_TOKEN);
      if (valor) (lembrar ? localStorage : sessionStorage).setItem(CHAVE_TOKEN, valor);
    } catch (_) {}
  };
  const lerToken = () => {
    try { return localStorage.getItem(CHAVE_TOKEN) || sessionStorage.getItem(CHAVE_TOKEN) || ''; } catch (_) { return ''; }
  };
  const limitar = (v, min, max) => Math.min(max, Math.max(min, v));

  let timerAviso;
  const avisar = (msg, erro = false) => {
    const a = $('#aviso');
    a.textContent = msg;
    a.classList.toggle('erro-aviso', erro);
    a.hidden = false;
    clearTimeout(timerAviso);
    timerAviso = setTimeout(() => { a.hidden = true; }, erro ? 9000 : 5000);
  };

  const urlFoto = (caminho) => {
    if (!caminho) return '';
    const nova = fotosNovas.get(caminho);
    if (nova) return nova.url;
    return caminho.startsWith('/') || /^https?:/.test(caminho) ? caminho : '/' + caminho;
  };

  /* ---------- GitHub ---------- */
  const gh = async (caminho, { method = 'GET', body, cru = false } = {}) => {
    const headers = {
      Authorization: `Bearer ${token}`,
      Accept: cru ? 'application/vnd.github.raw+json' : 'application/vnd.github+json',
    };
    if (body) headers['Content-Type'] = 'application/json';
    const res = await fetch(API + caminho, { method, headers, body: body && JSON.stringify(body), cache: 'no-store' });
    if (!res.ok) {
      const erro = new Error(`GitHub respondeu ${res.status}`);
      erro.status = res.status;
      throw erro;
    }
    if (cru) return res.text();
    return res.status === 204 ? null : res.json();
  };

  const verificarToken = async () => {
    const repo = await gh(`/repos/${REPO}`);
    if (!repo.permissions || !repo.permissions.push) {
      const e = new Error('sem permissão'); e.status = 403; throw e;
    }
  };

  const carregarDados = async () => {
    const ref = await gh(`/repos/${REPO}/git/ref/heads/${BRANCH}`);
    const sha = ref.object.sha;
    await Promise.all(ARQUIVOS.map(async (arquivo) => {
      const txt = await gh(`/repos/${REPO}/contents/_data/${arquivo}.yml?ref=${sha}`, { cru: true });
      dados[arquivo] = jsyaml.load(txt) || {};
    }));
    // Modelos do site (para a prévia ao vivo): a página e os trechos em _includes/.
    try {
      const inc = await gh(`/repos/${REPO}/contents/_includes?ref=${sha}`);
      const nomes = ['index.html', 'arquitetos/index.html', 'estudantes/index.html', 'portfolio-pdf.html', ...inc.filter((f) => f.type === 'file').map((f) => `_includes/${f.name}`)];
      await Promise.all(nomes.map(async (n) => {
        modelosSite[n.replace(/^_includes\//, '')] = await gh(`/repos/${REPO}/contents/${n}?ref=${sha}`, { cru: true });
      }));
    } catch (_) { /* sem modelos, a prévia do site não aparece */ }
    ARQUIVOS.forEach((a) => { originais[a] = assinatura(dados[a]); });
    alterados.clear();
    historico.length = 0; refazer = []; estavel = JSON.stringify(dados);
    atualizarDesfazer();
  };

  /* ---------- O que mudou, desfazer e refazer ---------- */
  // Compara sem listas/grupos vazios: abrir uma seção cria listas vazias que não são alterações de verdade.
  const normalizar = (v) => {
    if (Array.isArray(v)) return v.map(normalizar);
    if (v && typeof v === 'object') {
      const o = {};
      Object.keys(v).forEach((k) => {
        const x = normalizar(v[k]);
        if (x === undefined || (Array.isArray(x) && !x.length) || (x && typeof x === 'object' && !Array.isArray(x) && !Object.keys(x).length)) return;
        o[k] = x;
      });
      return o;
    }
    return v;
  };
  const assinatura = (v) => JSON.stringify(normalizar(v));
  const recalcularAlterados = () => {
    alterados.clear();
    ARQUIVOS.forEach((a) => { if (dados[a] && assinatura(dados[a]) !== originais[a]) alterados.add(a); });
  };
  const guardarPasso = () => {
    clearTimeout(timerHistorico); timerHistorico = null;
    const atual = JSON.stringify(dados);
    if (atual === estavel) return;
    historico.push(estavel);
    if (historico.length > 80) historico.shift();
    estavel = atual;
    refazer = [];
    atualizarDesfazer();
  };
  const aplicarEstado = (json) => {
    const novo = JSON.parse(json);
    Object.keys(novo).forEach((a) => { dados[a] = novo[a]; });
    estavel = json;
    recalcularAlterados();
    atualizarBarra();
    redesenhar();
    enviarLateral();
    atualizarDesfazer();
  };
  const desfazer = () => {
    guardarPasso();
    if (!historico.length) return;
    refazer.push(estavel);
    aplicarEstado(historico.pop());
    avisar('alteração desfeita.');
  };
  const refazerPasso = () => {
    guardarPasso();
    if (!refazer.length) return;
    historico.push(estavel);
    aplicarEstado(refazer.pop());
    avisar('alteração refeita.');
  };
  function atualizarDesfazer() {
    const d = document.getElementById('botao-desfazer');
    const r = document.getElementById('botao-refazer');
    if (d) d.disabled = !historico.length && !timerHistorico;
    if (r) r.disabled = !refazer.length;
  }

  const blobParaBase64 = (blob) => new Promise((ok, falha) => {
    const r = new FileReader();
    r.onload = () => ok(String(r.result).split(',')[1]);
    r.onerror = falha;
    r.readAsDataURL(blob);
  });

  const paraYaml = (obj) => jsyaml.dump(obj, { lineWidth: -1, noRefs: true, forceQuotes: true, quotingType: '"' });

  const salvar = async () => {
    const arquivos = [...alterados];
    if (!arquivos.length) return;
    const botao = $('#botao-salvar');
    botao.disabled = true;
    botao.textContent = 'salvando…';
    try {
      const ref = await gh(`/repos/${REPO}/git/ref/heads/${BRANCH}`);
      const pai = ref.object.sha;
      const commitPai = await gh(`/repos/${REPO}/git/commits/${pai}`);
      const arvore = [];

      // Fotos novas que estão em uso em algum texto alterado
      const usado = arquivos.map((a) => JSON.stringify(dados[a])).join('\n');
      for (const [caminho, foto] of fotosNovas) {
        if (foto.enviada || !usado.includes(`"${caminho}"`)) continue;
        const blob = await gh(`/repos/${REPO}/git/blobs`, {
          method: 'POST', body: { content: await blobParaBase64(foto.blob), encoding: 'base64' },
        });
        arvore.push({ path: caminho.replace(/^\//, ''), mode: '100644', type: 'blob', sha: blob.sha, _foto: foto });
      }
      for (const a of arquivos) {
        arvore.push({ path: `_data/${a}.yml`, mode: '100644', type: 'blob', content: paraYaml(dados[a]) });
      }

      const novaArvore = await gh(`/repos/${REPO}/git/trees`, {
        method: 'POST',
        body: { base_tree: commitPai.tree.sha, tree: arvore.map(({ _foto, ...item }) => item) },
      });
      const nomes = arquivos.map((a) => NOMES_ARQUIVO[a] || SECOES.find((s) => s.arquivo === a).nome).join(', ');
      const commit = await gh(`/repos/${REPO}/git/commits`, {
        method: 'POST',
        body: { message: `Atualiza o site pelo painel (${nomes})`, tree: novaArvore.sha, parents: [pai] },
      });
      await gh(`/repos/${REPO}/git/refs/heads/${BRANCH}`, { method: 'PATCH', body: { sha: commit.sha } });

      arvore.forEach((item) => { if (item._foto) item._foto.enviada = true; });
      arquivos.forEach((a) => { originais[a] = assinatura(dados[a]); });
      alterados.clear();
      atualizarBarra();
      montarMenu();
      if (arquivos.every((a) => FOLHAS[a])) avisar(arquivos.length === 1 && arquivos[0] === 'moradores' ? 'proposta salva!' : 'orçamento salvo!');
      else {
        avisar('salvo! acompanhe a publicação no topo do painel.');
        acompanharPublicacao(commit.committer && commit.committer.date);
      }
    } catch (e) {
      console.error(e);
      avisar(e.status === 401
        ? 'seu token expirou ou foi apagado. saia e entre de novo com um token novo.'
        : 'não foi possível salvar. confira sua internet e tente de novo — nada foi perdido.', true);
    } finally {
      botao.disabled = false;
      botao.textContent = 'salvar e publicar';
    }
  };

  /* ---------- Status da publicação ---------- */
  // Depois de salvar: o site é republicado pelo GitHub Pages (≈1 min) e o PDF é gerado de novo
  // por uma automação (≈3 min). O painel consulta /versao.json e /assets/pdf/info.json até ver
  // horários posteriores ao salvamento.
  let timerStatus = null;
  const mostrarStatus = (texto, tipo = '') => {
    const chip = $('#status-publicacao');
    if (!chip) return;
    chip.hidden = !texto;
    chip.className = `status ${tipo}`;
    chip.textContent = texto;
  };
  const lerHorario = async (url) => {
    try {
      const r = await fetch(`${url}?t=${Date.now()}`, { cache: 'no-store' });
      if (!r.ok) return 0;
      return Date.parse((await r.json()).gerado) || 0;
    } catch (_) { return 0; }
  };
  const acompanharPublicacao = (dataCommit) => {
    clearTimeout(timerStatus);
    const desde = (Date.parse(dataCommit) || Date.now()) - 5000;
    const inicio = Date.now();
    let siteOk = false;
    mostrarStatus('publicando o site…', 'andando');
    const checar = async () => {
      if (!siteOk && (await lerHorario('/versao.json')) >= desde) {
        siteOk = true;
        mostrarStatus('site no ar ✓ · gerando o PDF…', 'andando');
      }
      if (siteOk && (await lerHorario('/assets/pdf/info.json')) >= desde) {
        mostrarStatus('site e PDF atualizados ✓', 'ok');
        timerStatus = setTimeout(() => mostrarStatus(''), 15000);
        return;
      }
      if (Date.now() - inicio > 12 * 60 * 1000) {
        mostrarStatus(siteOk ? 'site no ar ✓ · o PDF está demorando, confira mais tarde' : 'a publicação está demorando — confira o site em alguns minutos', 'aviso');
        return;
      }
      timerStatus = setTimeout(checar, 10000);
    };
    timerStatus = setTimeout(checar, 15000);
  };

  /* ---------- Fotos ---------- */
  const nomeArquivo = (nome) => {
    const base = nome.replace(/\.[^.]+$/, '').normalize('NFD').replace(/[̀-ͯ]/g, '')
      .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'foto';
    return `${base}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}.jpg`;
  };

  const carregarImagem = (url) => new Promise((ok, falha) => {
    const img = new Image();
    img.onload = () => ok(img);
    img.onerror = falha;
    img.src = url;
  });

  /** Reduz a foto (se for muito grande), converte para JPG e guarda até a hora de salvar. */
  const prepararFoto = async (arquivo, pasta) => {
    const urlOriginal = URL.createObjectURL(arquivo);
    try {
      const img = await carregarImagem(urlOriginal);
      const escala = Math.min(1, LADO_MAXIMO / Math.max(img.naturalWidth, img.naturalHeight));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.naturalWidth * escala);
      canvas.height = Math.round(img.naturalHeight * escala);
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const blob = await new Promise((ok) => canvas.toBlob(ok, 'image/jpeg', 0.86));
      const caminho = `/${pasta}/${nomeArquivo(arquivo.name)}`;
      fotosNovas.set(caminho, { blob, url: URL.createObjectURL(blob), enviada: false });
      return caminho;
    } finally {
      URL.revokeObjectURL(urlOriginal);
    }
  };

  const escolherArquivos = (multiplos) => new Promise((ok) => {
    const input = el('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.multiple = multiplos;
    input.onchange = () => ok([...input.files]);
    input.click();
  });

  const aplicarEnquadramento = (img, e) => {
    img.style.setProperty('--fx', `${e && e.x != null ? e.x : 50}%`);
    img.style.setProperty('--fy', `${e && e.y != null ? e.y : 50}%`);
    img.style.setProperty('--fz', `${e && e.zoom != null ? e.zoom : 1}`);
  };

  const criarMoldura = (caminho, campo, enq, largura) => {
    const m = el('div', 'moldura' + (campo.forma === 'arco' ? ' arco' : '') + (campo.proporcao ? '' : ' livre'));
    if (campo.proporcao) m.style.aspectRatio = campo.proporcao;
    if (largura) m.style.width = largura;
    if (caminho) {
      const img = el('img');
      img.alt = '';
      img.src = urlFoto(caminho);
      img.draggable = false;
      if (campo.enquadramento) aplicarEnquadramento(img, enq);
      m.append(img);
    } else {
      if (!campo.proporcao) m.style.aspectRatio = '4/3';
      m.append(el('div', 'vazia', 'sem foto'));
    }
    return m;
  };

  /* ---------- Biblioteca de imagens ---------- */
  // Todas as imagens que já estão no site (pastas de assets/img) + as enviadas agora e ainda não salvas.
  const PASTAS_BIB = [['todas', 'todas'], ['gallery', 'galeria'], ['compare', 'comparar'], ['cases', 'estudos de caso'], ['orcamento', 'orçamento'], ['moradores', 'proposta moradores'], ['outras', 'outras']];
  const pastaDe = (caminho) => {
    const m = String(caminho).match(/^\/?assets\/img\/([^/]+)\//);
    return m && PASTAS_BIB.some(([k]) => k === m[1]) ? m[1] : 'outras';
  };
  let bibliotecaCache = null;
  const carregarBiblioteca = async () => {
    if (!bibliotecaCache) {
      const arv = await gh(`/repos/${REPO}/git/trees/${BRANCH}?recursive=1`);
      bibliotecaCache = arv.tree
        .filter((t) => t.type === 'blob' && /^assets\/img\/.+\.(jpe?g|png|webp)$/i.test(t.path))
        .map((t) => `/${t.path}`);
    }
    return [...[...fotosNovas.keys()].filter((c) => !bibliotecaCache.includes(c)).reverse(), ...bibliotecaCache];
  };
  const abrirBiblioteca = (pasta) => new Promise((resolver) => {
    const modal = $('#modal-biblioteca');
    const grade = $('#bib-grade');
    const busca = $('#bib-busca');
    const pastas = $('#bib-pastas');
    let filtro = pastaDe(`/${pasta || ''}/x`);
    if (filtro === 'outras') filtro = 'todas';
    busca.value = '';
    let todas = [];
    const fechar = (valor) => {
      modal.hidden = true;
      document.body.style.overflow = '';
      grade.innerHTML = '';
      resolver(valor || null);
    };
    const desenhar = () => {
      pastas.innerHTML = '';
      PASTAS_BIB.forEach(([k, n]) => {
        const qtd = k === 'todas' ? todas.length : todas.filter((c) => pastaDe(c) === k).length;
        if (!qtd && k !== 'todas') return;
        const b = el('button', k === filtro ? 'ativo' : '', `${n} (${qtd})`);
        b.type = 'button';
        b.onclick = () => { filtro = k; desenhar(); };
        pastas.append(b);
      });
      const q = busca.value.trim().toLowerCase();
      const lista = todas.filter((c) => (filtro === 'todas' || pastaDe(c) === filtro) && (!q || c.toLowerCase().includes(q)));
      grade.innerHTML = '';
      if (!lista.length) grade.append(el('p', 'dica', 'nenhuma imagem encontrada.'));
      lista.forEach((c) => {
        const b = el('button', 'bib-item');
        b.type = 'button';
        b.title = c.split('/').pop();
        const img = el('img');
        img.loading = 'lazy'; img.alt = ''; img.src = urlFoto(c);
        b.append(img, el('span', null, fotosNovas.has(c) ? 'nova · ainda não salva' : c.split('/').pop()));
        b.onclick = () => fechar(c);
        grade.append(b);
      });
    };
    busca.oninput = desenhar;
    $('#bib-cancelar').onclick = () => fechar(null);
    modal.onclick = (ev) => { if (ev.target === modal) fechar(null); };
    const enviar = $('#bib-enviar');
    enviar.disabled = false;
    enviar.textContent = 'enviar do aparelho';
    enviar.onclick = async () => {
      const [arquivo] = await escolherArquivos(false);
      if (!arquivo) return;
      enviar.disabled = true;
      enviar.textContent = 'preparando…';
      try { fechar(await prepararFoto(arquivo, pasta || 'assets/img')); } catch (_) {
        avisar('não consegui abrir essa imagem. tente uma foto em JPG ou PNG.', true);
        enviar.disabled = false; enviar.textContent = 'enviar do aparelho';
      }
    };
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    grade.innerHTML = '<p class="dica">carregando imagens do site…</p>';
    carregarBiblioteca().then((l) => { todas = l; desenhar(); }).catch(() => {
      grade.innerHTML = '';
      grade.append(el('p', 'dica', 'não foi possível carregar a biblioteca agora — use “enviar do aparelho”.'));
    });
  });

  /* ---------- Histórico de versões ---------- */
  const abrirHistorico = async () => {
    const modal = $('#modal-historico');
    const lista = $('#hist-lista');
    lista.innerHTML = '<p class="dica">carregando…</p>';
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    const fechar = () => { modal.hidden = true; document.body.style.overflow = ''; };
    $('#hist-fechar').onclick = fechar;
    modal.onclick = (ev) => { if (ev.target === modal) fechar(); };
    let commits;
    try { commits = await gh(`/repos/${REPO}/commits?sha=${BRANCH}&path=_data&per_page=30`); } catch (_) {
      lista.innerHTML = ''; lista.append(el('p', 'erro', 'não foi possível carregar o histórico agora.')); return;
    }
    lista.innerHTML = '';
    const fmt = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
    commits.forEach((c, i) => {
      const item = el('div', 'hist-item');
      const info = el('div');
      info.append(el('b', null, c.commit.message.split('\n')[0].replace(/^Atualiza o site pelo painel/, 'salvo pelo painel')));
      info.append(el('small', null, `${fmt.format(new Date(c.commit.committer.date))}${i === 0 ? ' · versão atual' : ''}`));
      item.append(info);
      if (i > 0) {
        const b = el('button', 'btn btn-ghost btn-sm', 'restaurar');
        b.type = 'button';
        b.onclick = async () => {
          if (!confirm('carregar o conteúdo desta versão? você vai poder conferir tudo antes de salvar e publicar.')) return;
          b.disabled = true; b.textContent = 'carregando…';
          guardarPasso();
          await Promise.all(ARQUIVOS.map(async (a) => {
            try { dados[a] = jsyaml.load(await gh(`/repos/${REPO}/contents/_data/${a}.yml?ref=${c.sha}`, { cru: true })) || {}; } catch (_) { /* arquivo não existia nessa versão */ }
          }));
          guardarPasso();
          recalcularAlterados(); atualizarBarra(); mostrarSecao(secaoAtual, false); enviarLateral();
          fechar();
          avisar(alterados.size ? 'versão carregada. confira e clique em “salvar e publicar” para colocar no ar (ou em desfazer).' : 'essa versão é igual à atual.');
        };
        item.append(b);
      }
      lista.append(item);
    });
  };

  /* ---------- Modal de enquadramento ---------- */
  const abrirEnquadramento = ({ fotos, campo, valor, aoAplicar }) => {
    const modal = $('#modal-enquadrar');
    const caixa = $('#enq-molduras');
    const zoom = $('#enq-zoom');
    const est = { x: valor?.x ?? 50, y: valor?.y ?? 50, zoom: valor?.zoom ?? 1 };
    caixa.innerHTML = '';

    const [pw, ph] = String(campo.proporcao || '1/1').split('/').map(Number);
    const deitada = pw / (ph || 1) > 1.05;
    const largura = fotos.length > 1 ? 'min(300px, 42vw)'
      : campo.forma === 'arco' ? 'min(320px, 70vw)'
      : deitada ? 'min(620px, 86vw)' : 'min(380px, 80vw)';
    const molduras = fotos.map((f) => {
      const fig = el('figure');
      const m = criarMoldura(f.caminho, campo, est, largura);
      fig.append(m);
      if (f.rotulo) fig.append(el('figcaption', null, f.rotulo));
      caixa.append(fig);
      return m;
    });
    const imgs = molduras.map((m) => m.querySelector('img')).filter(Boolean);
    const atualizar = () => { imgs.forEach((i) => aplicarEnquadramento(i, est)); zoom.value = est.zoom; };
    atualizar();

    // Arrastar: converte o deslocamento em pixels para a nova posição (em %), de forma que a
    // foto acompanhe o dedo/mouse exatamente.
    // No celular, dois dedos (pinça) controlam o zoom.
    molduras.forEach((m) => {
      let inicio = null;
      let pinca = null;
      const toques = new Map();
      const distancia = () => {
        const [a, b] = [...toques.values()];
        return Math.hypot(a.x - b.x, a.y - b.y);
      };
      m.onpointerdown = (ev) => {
        const img = m.querySelector('img');
        if (!img || !img.naturalWidth) return;
        m.setPointerCapture(ev.pointerId);
        toques.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
        if (toques.size === 2) {
          inicio = null;
          pinca = { d: distancia(), zoom: est.zoom };
        } else if (toques.size === 1) {
          inicio = { px: ev.clientX, py: ev.clientY, x: est.x, y: est.y, img };
        }
      };
      m.onpointermove = (ev) => {
        if (toques.has(ev.pointerId)) toques.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
        if (pinca && toques.size === 2) {
          est.zoom = limitar(pinca.zoom * (distancia() / pinca.d), 1, 3);
          atualizar();
          return;
        }
        if (!inicio) return;
        const r = m.getBoundingClientRect();
        const { naturalWidth: nw, naturalHeight: nh } = inicio.img;
        const s = Math.max(r.width / nw, r.height / nh);
        const sobraX = est.zoom * nw * s - r.width;
        const sobraY = est.zoom * nh * s - r.height;
        if (sobraX > 0.5) est.x = limitar(inicio.x - ((ev.clientX - inicio.px) / sobraX) * 100, 0, 100);
        if (sobraY > 0.5) est.y = limitar(inicio.y - ((ev.clientY - inicio.py) / sobraY) * 100, 0, 100);
        atualizar();
      };
      m.onpointerup = m.onpointercancel = (ev) => {
        toques.delete(ev.pointerId);
        pinca = null;
        inicio = null;
      };
      m.onwheel = (ev) => {
        ev.preventDefault();
        est.zoom = limitar(est.zoom - ev.deltaY * 0.002, 1, 3);
        atualizar();
      };
    });
    zoom.oninput = () => { est.zoom = Number(zoom.value); atualizar(); };
    $('#enq-centralizar').onclick = () => { est.x = 50; est.y = 50; est.zoom = 1; atualizar(); };

    const fechar = () => { modal.hidden = true; document.body.style.overflow = ''; document.onkeydown = null; };
    $('#enq-cancelar').onclick = fechar;
    modal.onclick = (ev) => { if (ev.target === modal) fechar(); };
    document.onkeydown = (ev) => { if (ev.key === 'Escape') fechar(); };
    $('#enq-aplicar').onclick = () => {
      aoAplicar({ x: Math.round(est.x * 10) / 10, y: Math.round(est.y * 10) / 10, zoom: Math.round(est.zoom * 100) / 100 });
      fechar();
    };
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
  };

  /* ---------- Formulários ---------- */
  const marcar = () => {
    recalcularAlterados();
    atualizarBarra(); montarMenu();
    enviarLateral();
    clearTimeout(timerHistorico);
    timerHistorico = setTimeout(guardarPasso, 600);
    atualizarDesfazer();
  };
  const redesenhar = () => {
    const y = window.scrollY;
    mostrarSecao(secaoAtual, false);
    window.scrollTo(0, y);
  };

  const rotular = (wrap, campo, id) => {
    if (campo.label) {
      const l = el('label', null, campo.label);
      if (id) l.htmlFor = id;
      wrap.append(l);
    }
    if (campo.hint) wrap.append(el('p', 'dica', campo.hint));
  };

  let contadorId = 0;
  const campoTexto = (campo, obj) => {
    const wrap = el('div', 'campo');
    const id = `c${++contadorId}`;
    rotular(wrap, campo, id);
    const longo = campo.type === 'textarea' || campo.type === 'markdown';
    const input = el(longo ? 'textarea' : 'input');
    input.id = id;
    if (!longo) input.type = campo.type === 'number' ? 'number' : 'text';
    input.value = obj[campo.name] ?? '';
    input.oninput = () => {
      obj[campo.name] = campo.type === 'number' ? (input.value === '' ? 0 : Number(input.value)) : input.value;
      marcar();
    };
    if (campo.type === 'markdown') {
      input.style.minHeight = '180px';
      const barra = el('div', 'barra-texto');
      const b = el('button', null, 'B');
      b.type = 'button';
      b.title = 'negrito';
      b.onclick = () => {
        const { selectionStart: i, selectionEnd: f, value: v } = input;
        if (i === f) return;
        input.value = `${v.slice(0, i)}**${v.slice(i, f)}**${v.slice(f)}`;
        input.oninput();
        input.focus();
      };
      barra.append(b);
      wrap.append(barra);
    }
    wrap.append(input);
    return wrap;
  };

  const campoIcone = (campo, obj) => {
    const wrap = el('div', 'campo');
    wrap.append(el('span', 'rotulo', campo.label));
    const grade = el('div', 'icones');
    const mapa = campo.icones || ICONES;
    Object.keys(mapa).forEach((nome) => {
      const b = el('button', obj[campo.name] === nome ? 'ativo' : '');
      b.type = 'button';
      b.title = nome;
      b.innerHTML = svgIcone(nome, mapa);
      b.onclick = () => {
        obj[campo.name] = nome;
        grade.querySelectorAll('button').forEach((x) => x.classList.toggle('ativo', x === b));
        marcar();
      };
      grade.append(b);
    });
    wrap.append(grade);
    return wrap;
  };

  const campoOpcoes = (campo, obj) => {
    const wrap = el('div', 'campo');
    if (campo.label) wrap.append(el('span', 'rotulo', campo.label));
    const grupo = el('div', 'opcoes');
    campo.opcoes.forEach(([valor, nome]) => {
      const b = el('button', (obj[campo.name] || campo.opcoes[0][0]) === valor ? 'ativo' : '', nome);
      b.type = 'button';
      b.onclick = () => {
        obj[campo.name] = valor;
        grupo.querySelectorAll('button').forEach((x) => x.classList.toggle('ativo', x === b));
        marcar();
        if (campo.redesenhar) redesenhar();
      };
      grupo.append(b);
    });
    wrap.append(grupo);
    return wrap;
  };

  // Escolha do formato: grade com um desenho da proporção em cada opção.
  const campoFormato = (campo, obj) => {
    const wrap = el('div', 'campo');
    wrap.append(el('span', 'rotulo', campo.label));
    const grade = el('div', 'formatos');
    const atual = obj[campo.name] || campo.opcoes[0][0];
    campo.opcoes.forEach(([valor, nome]) => {
      const b = el('button', valor === atual ? 'ativo' : '');
      b.type = 'button';
      const forma = el('span', 'forma' + (valor === 'inteira' ? ' livre' : ''));
      if (valor !== 'inteira') forma.style.aspectRatio = valor;
      b.append(forma, el('span', null, nome));
      b.onclick = () => { obj[campo.name] = valor; marcar(); redesenhar(); };
      grade.append(b);
    });
    wrap.append(grade);
    return wrap;
  };

  const campoFoto = (campoBase, obj) => {
    let campo = campoBase;
    if (campoBase.proporcaoDe) {
      const formato = obj[campoBase.proporcaoDe];
      const fixo = formato && formato !== 'inteira';
      campo = { ...campoBase, proporcao: fixo ? formato : null, enquadramento: fixo ? campoBase.enquadramento : null };
    }
    const wrap = el('div', 'campo');
    if (campo.label) wrap.append(el('span', 'rotulo', campo.label));
    if (campo.hint) wrap.append(el('p', 'dica', campo.hint));
    const linha = el('div', 'foto-campo');
    const enq = campo.enquadramento ? obj[campo.enquadramento] : null;
    const miniatura = criarMoldura(obj[campo.name], campo, enq);
    miniatura.classList.add('tocavel');
    linha.append(miniatura);
    const botoes = el('div', 'foto-botoes');

    const trocar = el('button', 'btn btn-ghost btn-sm', obj[campo.name] ? (campo.curto ? 'trocar' : 'trocar foto') : 'escolher foto');
    trocar.type = 'button';
    trocar.onclick = async () => {
      const caminho = await abrirBiblioteca(campo.pasta);
      if (!caminho || caminho === obj[campo.name]) return;
      obj[campo.name] = caminho;
      if (campoBase.enquadramento && !campo.par) delete obj[campoBase.enquadramento];
      marcar();
      redesenhar();
    };
    botoes.append(trocar);
    if (campo.opcional && obj[campo.name]) {
      const tirar = el('button', 'btn btn-ghost btn-sm', 'remover');
      tirar.type = 'button';
      tirar.onclick = () => { delete obj[campo.name]; marcar(); redesenhar(); };
      botoes.append(tirar);
    }

    if (campo.enquadramento && obj[campo.name]) {
      const ajustar = el('button', 'btn btn-terra btn-sm', campo.curto ? 'enquadrar' : 'ajustar enquadramento');
      ajustar.type = 'button';
      ajustar.onclick = () => {
        const fotos = [{ caminho: obj[campo.name], rotulo: campo.par ? campo.label : '' }];
        if (campo.par && obj[campo.par]) {
          const par = { caminho: obj[campo.par], rotulo: 'a outra foto do par' };
          if (campo.name === 'imagem_ia') fotos.unshift(par); else fotos.push(par);
        }
        abrirEnquadramento({
          fotos, campo, valor: obj[campo.enquadramento],
          aoAplicar: (v) => { obj[campo.enquadramento] = v; marcar(); redesenhar(); },
        });
      };
      botoes.append(ajustar);
    }
    if (campoBase.proporcaoDe && !campo.proporcao && obj[campo.name]) {
      botoes.append(el('p', 'dica', 'a imagem aparece inteira. para enquadrar, escolha um formato acima.'));
    }
    // Tocar/clicar na própria foto: enquadra (se der) ou escolhe outra foto.
    const acaoFoto = botoes.querySelector('.btn-terra') || trocar;
    miniatura.title = acaoFoto === trocar ? 'escolher foto' : 'ajustar enquadramento';
    miniatura.onclick = () => acaoFoto.click();
    linha.append(botoes);
    wrap.append(linha);
    return wrap;
  };

  // Cor: seletor próprio (sem a janela do sistema) com quadro, matiz, HEX, RGB e as cores da identidade.
  const PALETA_IDENTIDADE = ['#4a5d6c', '#3e4d59', '#c9938a', '#d1ada4', '#ab8e86', '#f1dcd6', '#eee0dc',
    '#f4efe9', '#fbf9f6', '#ffffff', '#2f3a43', '#77828c', '#e5ddd4', '#5e8f63'];
  const HEX_OK = /^#[0-9a-f]{6}$/i;
  const hexParaRgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const rgbParaHex = (r, g, b) => '#' + [r, g, b].map((v) => limitar(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join('');
  const rgbParaHsv = (r, g, b) => {
    r /= 255; g /= 255; b /= 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
    let h = 0;
    if (d) h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
    return [(h * 60 + 360) % 360, max ? d / max : 0, max];
  };
  const hsvParaRgb = (h, s, v) => {
    const f = (n) => { const k = (n + h / 60) % 6; return v - v * s * Math.max(0, Math.min(k, 4 - k, 1)); };
    return [f(5) * 255, f(3) * 255, f(1) * 255];
  };
  let fecharSeletorAberto = null;
  const campoCor = (campo, obj) => {
    const wrap = el('div', 'campo campo-cor');
    const id = `c${++contadorId}`;
    rotular(wrap, campo, id);
    const linha = el('div', 'cor-linha');
    const amostra = el('button', 'cor-amostra');
    amostra.type = 'button';
    amostra.setAttribute('aria-label', `escolher cor: ${campo.label}`);
    const hexInput = el('input');
    hexInput.id = id; hexInput.type = 'text'; hexInput.maxLength = 7; hexInput.spellcheck = false;
    const voltar = el('button', 'btn btn-ghost btn-sm', 'original');
    voltar.type = 'button';
    linha.append(amostra, hexInput, voltar);
    wrap.append(linha);

    const atual = () => (HEX_OK.test(obj[campo.name] || '') ? obj[campo.name] : campo.padrao);
    let pop = null;
    const pintar = () => {
      const c = atual();
      amostra.style.background = c;
      if (document.activeElement !== hexInput) hexInput.value = c.toUpperCase();
      voltar.hidden = c.toLowerCase() === campo.padrao.toLowerCase();
      if (pop) pop.sincronizar();
    };
    const definir = (hex) => {
      hex = hex.toLowerCase();
      if (!HEX_OK.test(hex) || hex === atual().toLowerCase()) return;
      obj[campo.name] = hex;
      pintar();
      marcar();
    };
    hexInput.oninput = () => {
      let v = hexInput.value.trim();
      if (!v.startsWith('#')) v = '#' + v;
      if (/^#[0-9a-f]{3}$/i.test(v)) v = '#' + [...v.slice(1)].map((x) => x + x).join('');
      if (HEX_OK.test(v)) definir(v);
    };
    hexInput.onblur = pintar;
    voltar.onclick = () => { obj[campo.name] = campo.padrao; pintar(); marcar(); };

    const abrir = () => {
      if (fecharSeletorAberto) fecharSeletorAberto();
      pop = el('div', 'cor-pop');
      const quadro = el('div', 'cor-quadro');
      const mira = el('span', 'cor-mira');
      quadro.append(mira);
      const matiz = el('div', 'cor-matiz');
      const marca = el('span', 'cor-marca');
      matiz.append(marca);
      const campos = el('div', 'cor-campos');
      const entradas = ['R', 'G', 'B'].map((n) => {
        const l = el('label', null, n);
        const i = el('input'); i.type = 'number'; i.min = 0; i.max = 255; i.inputMode = 'numeric';
        l.append(i); campos.append(l); return i;
      });
      const hexL = el('label', 'cor-hex', 'HEX');
      const hexI = el('input'); hexI.type = 'text'; hexI.maxLength = 7; hexI.spellcheck = false;
      hexL.append(hexI); campos.append(hexL);
      const paleta = el('div', 'cor-paleta');
      [campo.padrao, ...PALETA_IDENTIDADE.filter((c) => c !== campo.padrao)].forEach((c) => {
        const b = el('button'); b.type = 'button'; b.style.background = c; b.title = c.toUpperCase();
        b.onclick = () => definir(c);
        paleta.append(b);
      });
      const titulo = el('p', 'cor-paleta-titulo', 'cores da sua identidade');
      const ok = el('button', 'btn btn-primary btn-sm', 'pronto');
      ok.type = 'button';
      pop.append(quadro, matiz, campos, titulo, paleta, ok);
      wrap.append(pop);

      let [h, sat, val] = rgbParaHsv(...hexParaRgb(atual()));
      const aplicarHsv = () => definir(rgbParaHex(...hsvParaRgb(h, sat, val)));
      pop.sincronizar = () => {
        const rgb = hexParaRgb(atual());
        const [h2, s2, v2] = rgbParaHsv(...rgb);
        if (s2 > 0 && v2 > 0) h = h2;
        sat = s2; val = v2;
        quadro.style.background = `linear-gradient(to top,#000,transparent),linear-gradient(to right,#fff,hsl(${h},100%,50%))`;
        mira.style.left = `${sat * 100}%`; mira.style.top = `${(1 - val) * 100}%`;
        marca.style.left = `${(h / 360) * 100}%`;
        entradas.forEach((i, k) => { if (document.activeElement !== i) i.value = rgb[k]; });
        if (document.activeElement !== hexI) hexI.value = atual().toUpperCase();
      };
      const arrastar = (alvo, mover) => {
        alvo.onpointerdown = (ev) => {
          ev.preventDefault();
          alvo.setPointerCapture(ev.pointerId);
          const passo = (e) => { const r = alvo.getBoundingClientRect(); mover(limitar((e.clientX - r.left) / r.width, 0, 1), limitar((e.clientY - r.top) / r.height, 0, 1)); };
          passo(ev);
          alvo.onpointermove = passo;
          alvo.onpointerup = () => { alvo.onpointermove = null; };
        };
      };
      arrastar(quadro, (x, y) => { sat = x; val = 1 - y; aplicarHsv(); });
      arrastar(matiz, (x) => { h = x * 359.9; aplicarHsv(); });
      entradas.forEach((i) => { i.oninput = () => { if (entradas.every((e) => e.value !== '')) definir(rgbParaHex(...entradas.map((e) => Number(e.value)))); }; });
      hexI.oninput = () => { let v = hexI.value.trim(); if (!v.startsWith('#')) v = '#' + v; if (HEX_OK.test(v)) definir(v); };
      const fora = (ev) => { if (!pop.contains(ev.target) && ev.target !== amostra) fechar(); };
      const fechar = () => { pop.remove(); pop = null; document.removeEventListener('pointerdown', fora, true); fecharSeletorAberto = null; };
      ok.onclick = fechar;
      setTimeout(() => document.addEventListener('pointerdown', fora, true));
      fecharSeletorAberto = fechar;
      pop.sincronizar();
      requestAnimationFrame(() => pop && pop.scrollIntoView({ block: 'nearest', behavior: 'smooth' }));
    };
    amostra.onclick = () => (pop ? fecharSeletorAberto() : abrir());
    pintar();
    return wrap;
  };

  // Tamanho em %: controle deslizante com o valor ao lado (100% = tamanho original).
  const campoEscala = (campo, obj) => {
    const wrap = el('div', 'campo');
    const id = `c${++contadorId}`;
    rotular(wrap, campo, id);
    const linha = el('div', 'escala');
    const input = el('input');
    input.type = 'range'; input.id = id; input.min = 70; input.max = 140; input.step = 5;
    input.value = obj[campo.name] || 100;
    const valor = el('output', null, `${input.value}%`);
    const voltar = el('button', 'btn btn-ghost btn-sm', 'original');
    voltar.type = 'button';
    input.oninput = () => { obj[campo.name] = Number(input.value); valor.textContent = `${input.value}%`; marcar(); };
    voltar.onclick = () => { input.value = 100; input.oninput(); };
    linha.append(input, valor, voltar);
    wrap.append(linha);
    return wrap;
  };

  // Interruptor liga/desliga (verdadeiro/falso).
  const campoLiga = (campo, obj) => {
    const wrap = el('label', 'campo-liga');
    const textos = el('span', 'liga-textos');
    textos.append(el('b', null, campo.label));
    if (campo.hint) textos.append(el('small', null, campo.hint));
    const chave = el('input');
    chave.type = 'checkbox';
    chave.className = 'liga';
    chave.checked = obj[campo.name] !== false;
    chave.onchange = () => { obj[campo.name] = chave.checked; marcar(); };
    wrap.append(textos, chave);
    return wrap;
  };

  const botaoIcone = (simbolo, titulo, acao, desativado = false, perigo = false) => {
    const b = el('button', 'icone-btn' + (perigo ? ' perigo' : ''), simbolo);
    b.type = 'button';
    b.title = titulo;
    b.setAttribute('aria-label', titulo);
    b.disabled = desativado;
    b.onclick = acao;
    return b;
  };

  const filtrosGrade = { busca: '', tipo: 'todas' };
  const itensAbertos = new WeakSet(); // itens de lista abertos (os outros mostram só o resumo)
  const campoLista = (campo, obj) => {
    if (!Array.isArray(obj[campo.name])) obj[campo.name] = [];
    const lista = obj[campo.name];
    const wrap = el('div', 'campo');
    if (campo.label) wrap.append(el('span', 'rotulo', campo.label));
    if (campo.hint) wrap.append(el('p', 'dica', campo.hint));

    const mover = (i, d) => { const [x] = lista.splice(i, 1); lista.splice(i + d, 0, x); marcar(); redesenhar(); };
    const remover = (i) => {
      if (!confirm(`remover ${campo.singular === 'foto' ? 'esta foto' : `este(a) ${campo.singular}`}?`)) return;
      lista.splice(i, 1); marcar(); redesenhar();
    };

    if (campo.layout === 'chips') {
      const chips = el('div', 'chips');
      lista.forEach((valor, i) => {
        const chip = el('span', 'chip');
        const input = el('input');
        input.value = valor;
        input.size = Math.max(4, String(valor).length);
        input.oninput = () => { lista[i] = input.value; input.size = Math.max(4, input.value.length); marcar(); };
        chip.append(input, botaoIcone('×', 'remover', () => { lista.splice(i, 1); marcar(); redesenhar(); }));
        chips.append(chip);
      });
      const add = el('button', 'btn btn-ghost btn-sm', `+ ${campo.singular}`);
      add.type = 'button';
      add.onclick = () => {
        lista.push(''); marcar(); redesenhar();
        const inputs = document.querySelectorAll('.chip input');
        inputs[inputs.length - 1]?.focus();
      };
      chips.append(add);
      wrap.append(chips);
      return wrap;
    }

    if (campo.layout === 'simples') {
      const caixa = el('div', 'lista-simples');
      const f = campo.fields[0];
      lista.forEach((item, i) => {
        const linha = el('div', 'linha-simples');
        linha.append(el('span', 'linha-num', String(i + 1)));
        // Caixa de uma linha que cresce sozinha quando o texto é longo.
        const input = el('textarea');
        input.rows = 1;
        input.value = item[f.name] ?? '';
        input.placeholder = `escreva o ${campo.singular}…`;
        const crescer = () => { input.style.height = 'auto'; input.style.height = `${input.scrollHeight}px`; };
        input.oninput = () => { item[f.name] = input.value; crescer(); marcar(); };
        requestAnimationFrame(crescer);
        // Enter cria um novo item logo abaixo, já pronto para digitar.
        input.onkeydown = (ev) => {
          if (ev.key !== 'Enter') return;
          ev.preventDefault();
          lista.splice(i + 1, 0, campo.novo()); marcar(); redesenhar();
          const todos = document.querySelectorAll(`.lista-simples[data-lista="${campo.name}"] textarea`);
          if (todos[i + 1]) todos[i + 1].focus();
        };
        const acoes = el('div', 'item-acoes');
        acoes.append(
          botaoIcone('↑', 'mover para cima', () => mover(i, -1), i === 0),
          botaoIcone('↓', 'mover para baixo', () => mover(i, 1), i === lista.length - 1),
          botaoIcone('×', 'remover', () => { lista.splice(i, 1); marcar(); redesenhar(); }, false, true),
        );
        linha.append(input, acoes);
        caixa.append(linha);
      });
      caixa.dataset.lista = campo.name;
      wrap.append(caixa);
      const add = el('button', 'btn btn-ghost btn-sm btn-add', `+ ${campo.singular}`);
      add.type = 'button';
      add.onclick = () => {
        lista.push(campo.novo()); marcar(); redesenhar();
        const todos = document.querySelectorAll(`.lista-simples[data-lista="${campo.name}"] textarea`);
        if (todos.length) todos[todos.length - 1].focus();
      };
      wrap.append(add);
      if (f.hint) wrap.append(el('p', 'dica', f.hint));
      return wrap;
    }

    const grade = campo.layout === 'grade';
    const linhas = campo.layout === 'linhas';
    const container = el('div', grade ? 'grade' : 'lista');
    let ferramentas = null;
    // A busca e os filtros (V-Ray, IA, fora do PDF) só fazem sentido na galeria de renders, que tem projeto e tipo.
    if (grade && lista.length > 1 && campo.fields.some((f) => f.name === 'tipo')) {
      ferramentas = el('div', 'grade-ferramentas');
      const busca = el('input');
      busca.type = 'search';
      busca.placeholder = 'buscar por projeto…';
      busca.value = filtrosGrade.busca;
      const tipos = el('div', 'opcoes');
      const contagem = el('span', 'grade-contagem');
      [['todas', 'todas'], ['vray', 'V-Ray'], ['ia', 'IA'], ['fora', 'fora do PDF']].forEach(([v, n]) => {
        const b = el('button', filtrosGrade.tipo === v ? 'ativo' : '', n);
        b.type = 'button';
        b.onclick = () => { filtrosGrade.tipo = v; tipos.querySelectorAll('button').forEach((x) => x.classList.toggle('ativo', x === b)); filtrar(); };
        tipos.append(b);
      });
      const filtrar = () => {
        const q = filtrosGrade.busca.trim().toLowerCase();
        let vis = 0;
        [...container.children].forEach((card, i) => {
          const it = lista[i] || {};
          const okTipo = filtrosGrade.tipo === 'todas' || (filtrosGrade.tipo === 'fora' ? it.pdf === 'nao' : (it.tipo || 'vray') === filtrosGrade.tipo);
          const ok = okTipo && (!q || String(it.projeto || '').toLowerCase().includes(q));
          card.hidden = !ok;
          if (ok) vis += 1;
        });
        const nIa = lista.filter((x) => x.tipo === 'ia').length;
        contagem.textContent = `${vis === lista.length ? '' : `${vis} de `}${lista.length} fotos · ${lista.length - nIa} V-Ray · ${nIa} IA`;
        if (container._ordenar) container._ordenar.option('disabled', vis !== lista.length);
      };
      busca.oninput = () => { filtrosGrade.busca = busca.value; filtrar(); };
      ferramentas.append(busca, tipos, contagem);
      ferramentas._filtrar = filtrar;
      wrap.append(ferramentas, el('p', 'dica', 'arraste uma foto para mudar a ordem (no celular, segure um instante antes de arrastar).'));
    }
    lista.forEach((item, i) => {
      const card = el('div', 'item');
      const acoes = el('div', 'item-acoes');
      acoes.append(
        botaoIcone(grade ? '←' : '↑', 'mover para antes', () => mover(i, -1), i === 0),
        botaoIcone(grade ? '→' : '↓', 'mover para depois', () => mover(i, 1), i === lista.length - 1),
        botaoIcone('🗑', 'remover', () => remover(i), false, true),
      );
      if (grade) {
        campo.fields.forEach((f) => card.append(renderizarCampo(f, item)));
        const rodape = el('div', 'item-rodape');
        rodape.append(acoes);
        card.append(rodape);
      } else if (linhas) {
        const linha = el('div', 'duas-colunas');
        campo.fields.forEach((f) => linha.append(renderizarCampo(f, item)));
        card.style.padding = '12px';
        card.append(linha);
        const rodape = el('div', 'item-acoes');
        rodape.style.justifyContent = 'flex-end';
        rodape.append(...acoes.childNodes);
        card.append(rodape);
      } else {
        // Cada item abre e fecha: fechado mostra só o resumo, o que deixa a seção curta e organizada.
        const aberto = lista.length === 1 || itensAbertos.has(item);
        card.classList.add('dobravel');
        card.classList.toggle('aberto', aberto);
        const topo = el('div', 'item-topo');
        const resumo = campo.resumo && campo.resumo(item);
        const titulo = el('button', 'item-abrir');
        titulo.type = 'button';
        titulo.setAttribute('aria-expanded', String(aberto));
        titulo.innerHTML = `<span class="ic-ui seta">${iconeUi('seta')}</span>`;
        titulo.append(el('strong', null, resumo && String(resumo).trim() ? resumo : `${campo.singular} ${i + 1}`));
        titulo.onclick = () => {
          if (itensAbertos.has(item)) itensAbertos.delete(item); else itensAbertos.add(item);
          redesenhar();
        };
        topo.append(titulo, acoes);
        card.append(topo);
        if (aberto) {
          const corpo = el('div', 'item-corpo');
          campo.fields.forEach((f) => corpo.append(renderizarCampo(f, item)));
          card.append(corpo);
        }
      }
      container.append(card);
    });
    wrap.append(container);
    if (grade && window.Sortable && lista.length > 1) {
      container._ordenar = window.Sortable.create(container, {
        animation: 160, delay: 220, delayOnTouchOnly: true, ghostClass: 'arrastando',
        filter: 'input, textarea, select, .opcoes, .foto-botoes, .item-acoes', preventOnFilter: false,
        onEnd: (ev) => {
          if (ev.oldIndex === ev.newIndex) return;
          const [x] = lista.splice(ev.oldIndex, 1);
          lista.splice(ev.newIndex, 0, x);
          marcar();
          redesenhar();
        },
      });
    }
    if (ferramentas) ferramentas._filtrar();

    const adicionar = el('div', 'adicionar');
    if (campo.fotoEmMassa) {
      const fotoCampo = campo.fields.find((f) => f.name === campo.fotoEmMassa);
      const b = el('button', 'btn btn-primary btn-sm', '+ adicionar fotos');
      b.type = 'button';
      b.onclick = async () => {
        const arquivos = await escolherArquivos(true);
        if (!arquivos.length) return;
        b.disabled = true;
        b.textContent = `preparando ${arquivos.length} foto(s)…`;
        for (const arq of arquivos) {
          try {
            const caminho = await prepararFoto(arq, fotoCampo.pasta);
            lista.unshift({ ...campo.novo(), [campo.fotoEmMassa]: caminho });
          } catch (_) {
            avisar(`não consegui abrir “${arq.name}”.`, true);
          }
        }
        marcar();
        redesenhar();
        avisar('fotos adicionadas no começo da galeria. ajuste o projeto e o tipo de cada uma e depois salve.');
      };
      adicionar.append(b);
    } else {
      const b = el('button', 'btn btn-ghost btn-sm', `+ adicionar ${campo.singular}`);
      b.type = 'button';
      b.onclick = () => { const novo = campo.novo(); if (novo && typeof novo === 'object') itensAbertos.add(novo); lista.push(novo); marcar(); redesenhar(); };
      adicionar.append(b);
    }
    wrap.append(adicionar);
    return wrap;
  };

  /* Avaliações aprovadas na planê (as mesmas que o site mostra). Só leitura: aprovar fica na planê. */
  const PLANE_AVALIACOES = 'https://useplane.com.br/#/avaliacoes';
  const campoAvaliacoes = () => {
    const wrap = el('div', 'campo-avals');
    const topo = el('div', 'avals-topo');
    const info = el('p', 'avals-info', 'carregando as avaliações…');
    const abrir = el('a', 'btn btn-sm btn-primary', 'aprovar novas na planê');
    abrir.href = PLANE_AVALIACOES;
    abrir.target = '_blank';
    abrir.rel = 'noreferrer';
    topo.append(info, abrir);
    const lista = el('div', 'avals-lista');
    wrap.append(topo, lista);
    const esc = (t) => String(t || '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const CHAVE = 'sb_publishable_uqo6nAVMS7iZsidCPNQRhg_YA9RNaYA';
    fetch('https://lbggvjebkhdcybpkxzxs.supabase.co/rest/v1/rpc/avaliacoes_portfolio', { method: 'POST', headers: { apikey: CHAVE, Authorization: 'Bearer ' + CHAVE, 'Content-Type': 'application/json' }, body: '{}' })
      .then((r) => (r.ok ? r.json() : []))
      .then((itens) => {
        if (!Array.isArray(itens) || !itens.length) {
          info.textContent = 'nenhuma avaliação no site ainda. quando chegar uma, aprove na planê e ela aparece aqui.';
          return;
        }
        info.textContent = `${itens.length} ${itens.length > 1 ? 'avaliações aparecem' : 'avaliação aparece'} no início do site, na ordem abaixo.`;
        lista.innerHTML = itens.map((a) => `
          <figure class="aval-item">
            <div class="aval-estrelas" aria-label="${a.estrelas} de 5">${'★'.repeat(Math.max(1, Math.min(5, a.estrelas || 5)))}</div>
            <blockquote>${esc(a.texto)}</blockquote>
            <figcaption><b>${esc(a.nome)}</b>${a.papel ? ' · ' + esc(a.papel) : ''}${a.servico ? ' · ' + esc(a.servico) : ''}</figcaption>
          </figure>`).join('');
      })
      .catch(() => { info.textContent = 'não deu para carregar agora. confira a internet e abra de novo.'; });
    return wrap;
  };

  const renderizarCampo = (campo, obj) => {
    switch (campo.type) {
      case 'duas': {
        const d = el('div', 'duas-colunas' + (campo.classe ? ` ${campo.classe}` : ''));
        campo.campos.forEach((c) => d.append(renderizarCampo(c, obj)));
        return d;
      }
      case 'image': return campoFoto(campo, obj);
      case 'icon': return campoIcone(campo, obj);
      case 'opcoes': return campoOpcoes(campo, obj);
      case 'formato': return campoFormato(campo, obj);
      case 'list': return campoLista(campo, obj);
      case 'escala': return campoEscala(campo, obj);
      case 'liga': return campoLiga(campo, obj);
      case 'avaliacoes': return campoAvaliacoes();
      case 'objeto': {
        if (!obj[campo.name] || typeof obj[campo.name] !== 'object') obj[campo.name] = {};
        const d = el('div', 'objeto');
        campo.campos.forEach((c) => d.append(renderizarCampo(c, obj[campo.name])));
        return d;
      }
      case 'cor': return campoCor(campo, obj);
      default: return campoTexto(campo, obj);
    }
  };

  /* ---------- Orçamento e proposta para moradores: pré-visualizar e salvar em PDF ---------- */
  // Cada aba de folha em PDF tem a sua página (desenhada no navegador) e a sua largura.
  const FOLHAS = {
    orcamento: { pagina: '/admin/orcamento/pdf.html', largura: 1024, titulo: 'pré-visualização do orçamento' },
    moradores: { pagina: '/admin/moradores/pdf.html', largura: 794, titulo: 'pré-visualização da proposta para moradores' },
  };
  const abaAtual = () => (secaoPorId(secaoAtual) || SECOES[0]).aba;
  // Dados enviados para a página da folha (inclui fotos novas ainda não salvas).
  const pacoteFolha = (aba) => {
    const fotos = {};
    fotosNovas.forEach((f, caminho) => { fotos[caminho] = f.url; });
    return { tipo: `${aba}-dados`, dados: JSON.parse(JSON.stringify(dados[aba] || {})), fotos };
  };
  // Folhas de pré-visualização abertas (janela modal e coluna ao lado, no computador).
  const folhas = new Set();
  const ajustarFolha = (f) => {
    if (!f.palco.isConnected) { folhas.delete(f); return; }
    const largura = FOLHAS[f.aba].largura;
    const escala = Math.min(1, (f.palco.clientWidth - 2) / largura);
    const altura = f.altura || 2000;
    f.quadro.style.width = `${largura}px`;
    f.quadro.style.transform = `scale(${escala})`;
    f.quadro.style.height = `${altura}px`;
    f.folha.style.width = `${largura * escala}px`;
    f.folha.style.height = `${altura * escala}px`;
  };
  const criarFolha = (palco, aba = abaAtual()) => {
    palco.innerHTML = '';
    const folha = el('div', 'previa-folha');
    const quadro = el('iframe');
    quadro.title = FOLHAS[aba].titulo;
    quadro.src = FOLHAS[aba].pagina;
    folha.append(quadro);
    palco.append(folha);
    const f = { palco, folha, quadro, altura: 0, aba };
    folhas.add(f);
    ajustarFolha(f);
    return f;
  };
  // A página da folha avisa quando está pronta; respondemos com os dados.
  window.addEventListener('message', (ev) => {
    if (ev.origin !== location.origin || !ev.data || typeof ev.data.tipo !== 'string') return;
    const [aba, evento] = ev.data.tipo.split('-');
    if (!FOLHAS[aba]) return;
    if (evento === 'pronto') ev.source.postMessage(pacoteFolha(aba), location.origin);
    if (evento === 'altura') {
      folhas.forEach((f) => {
        if (f.quadro.contentWindow !== ev.source) return;
        const primeira = !f.altura;
        f.altura = ev.data.altura; ajustarFolha(f);
        if (primeira && f === lateral) rolarFolha(f);
      });
    }
  });
  window.addEventListener('resize', () => { folhas.forEach(ajustarFolha); atualizarLateral(); ajustarSite(); });

  // Leva a prévia ao lado até a parte da folha que está sendo editada.
  const rolarFolha = (f) => {
    const secao = secaoPorId(secaoAtual);
    if (!f || !secao || !secao.ancora || !secao.ancora.startsWith('#')) return;
    const doc = f.quadro.contentDocument;
    const alvo = doc && doc.querySelector(secao.ancora);
    if (!alvo) return;
    const escala = Math.min(1, (f.palco.clientWidth - 2) / FOLHAS[f.aba].largura);
    const topo = (alvo.getBoundingClientRect().top + (doc.documentElement.scrollTop || 0)) * escala;
    f.palco.scrollTo({ top: Math.max(0, topo - 16) });
  };

  const abrirPrevia = () => {
    $('#modal-previa').hidden = false;
    document.body.style.overflow = 'hidden';
    criarFolha($('#previa-palco'));
  };
  const fecharPrevia = () => {
    $('#modal-previa').hidden = true;
    $('#previa-palco').innerHTML = '';
    document.body.style.overflow = '';
  };

  /* ---------- Prévia ao vivo do site ---------- */
  // Monta a página do site no navegador com o mesmo modelo do GitHub Pages (Liquid) e os dados em edição.
  let motorSite = null;
  const markdownSimples = (t) => String(t ?? '').split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean)
    .map((p) => `<p>${p.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\*(.+?)\*/g, '<em>$1</em>').replace(/\n/g, '<br>')}</p>`).join('\n');
  const htmlDoSite = async (modelo = 'index.html') => {
    if (!modelosSite[modelo] || !window.liquidjs) return null;
    if (!motorSite) {
      motorSite = new window.liquidjs.Liquid({ jekyllInclude: true, templates: modelosSite, strictFilters: false });
      motorSite.registerFilter('relative_url', (v) => urlFoto(String(v ?? '')));
      motorSite.registerFilter('markdownify', markdownSimples);
      motorSite.registerFilter('jsonify', (v) => JSON.stringify(v));
    }
    const fonte = modelosSite[modelo].replace(/^---[\s\S]*?---\s*/, '');
    const html = await motorSite.parseAndRender(fonte, { site: { data: dados } });
    return html.replace(/<head>/i, `<head><base href="${location.origin}/">`);
  };

  /* ---------- Coluna de prévia ao lado (computador) ---------- */
  // Orçamento: a página do PDF (1024px). Site: a página montada acima, em largura de computador ou celular.
  let lateral = null;      // folha do orçamento
  let lateralSite = null;  // { quadro, largura }
  let timerLateral;
  let larguraSite = 1280;
  const telaLarga = () => window.matchMedia('(min-width: 1200px)').matches;

  const LARGURA_A4 = 1080; // largura da folha única do portfólio em PDF
  const ajustarSite = () => {
    if (!lateralSite) return;
    const palco = $('#lateral-palco');
    const largura = lateralSite.modelo === 'portfolio-pdf.html' ? LARGURA_A4 : larguraSite;
    const escala = Math.min(1, (palco.clientWidth - 2) / largura);
    const q = lateralSite.quadro;
    q.style.width = `${largura}px`;
    q.style.height = `${Math.round((palco.clientHeight - 2) / escala)}px`;
    q.style.transform = `scale(${escala})`;
    lateralSite.folha.style.width = `${largura * escala}px`;
    lateralSite.folha.style.height = `${palco.clientHeight - 2}px`;
  };
  const desenharSite = async (ancora) => {
    if (!lateralSite) return;
    let html;
    try { html = await htmlDoSite(lateralSite.modelo); } catch (e) { console.error(e); return; }
    if (!html) { $('#lateral-palco').innerHTML = '<p class="dica" style="padding:16px">não foi possível montar a prévia do site.</p>'; lateralSite = null; return; }
    const q = lateralSite.quadro;
    const y = q.contentWindow ? q.contentWindow.scrollY : 0;
    q.onload = () => {
      const w = q.contentWindow;
      const alvo = ancora && ancora.startsWith('#') ? w.document.querySelector(ancora) : null;
      if (alvo) alvo.scrollIntoView(); else w.scrollTo(0, y);
    };
    q.srcdoc = html;
  };
  const criarSite = (ancora, modelo = 'index.html') => {
    const palco = $('#lateral-palco');
    palco.innerHTML = '';
    const folha = el('div', 'previa-folha previa-site');
    const quadro = el('iframe');
    quadro.title = modelo === 'portfolio-pdf.html' ? 'pré-visualização do portfólio em PDF' : 'pré-visualização do site';
    folha.append(quadro);
    palco.append(folha);
    lateralSite = { folha, quadro, modelo };
    ajustarSite();
    desenharSite(ancora);
  };

  const atualizarLateral = () => {
    const aside = $('#previa-lateral');
    const secao = secaoPorId(secaoAtual);
    const modelo = secao && (secao.modelo || 'index.html');
    const ligar = !!secao && telaLarga() && !$('#tela-painel').hidden && (!!FOLHAS[secao.aba] || !!modelosSite[modelo]);
    aside.hidden = !ligar;
    $('#tela-painel').classList.toggle('com-previa', ligar);
    $('#lateral-tamanhos').hidden = !(ligar && secao.aba === 'site');
    if (!ligar) {
      if (lateral) folhas.delete(lateral);
      lateral = null; lateralSite = null; $('#lateral-palco').innerHTML = '';
      return;
    }
    if (FOLHAS[secao.aba]) {
      lateralSite = null;
      if (!lateral || lateral.aba !== secao.aba || !$('#lateral-palco').contains(lateral.folha)) {
        if (lateral) folhas.delete(lateral);
        lateral = criarFolha($('#lateral-palco'), secao.aba);
      } else { ajustarFolha(lateral); rolarFolha(lateral); }
    } else {
      if (lateral) { folhas.delete(lateral); lateral = null; }
      if (!lateralSite || lateralSite.modelo !== modelo || !$('#lateral-palco').contains(lateralSite.folha)) criarSite(secao.ancora, modelo);
      else {
        ajustarSite();
        const alvo = secao.ancora && secao.ancora.startsWith('#') && lateralSite.quadro.contentDocument
          ? lateralSite.quadro.contentDocument.querySelector(secao.ancora) : null;
        if (alvo) alvo.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };
  const enviarLateral = () => {
    clearTimeout(timerLateral);
    timerLateral = setTimeout(() => {
      if (lateral && lateral.quadro.contentWindow) lateral.quadro.contentWindow.postMessage(pacoteFolha(lateral.aba), location.origin);
      if (lateralSite) desenharSite();
    }, 350);
  };
  const escolherLarguraSite = (largura) => {
    larguraSite = largura;
    document.querySelectorAll('#lateral-tamanhos button').forEach((b) => b.classList.toggle('ativo', Number(b.dataset.largura) === largura));
    ajustarSite();
  };

  const salvarPdf = () => {
    const janela = window.open(`${FOLHAS[FOLHAS[abaAtual()] ? abaAtual() : 'orcamento'].pagina}?imprimir`, '_blank');
    if (!janela) avisar('o navegador bloqueou a nova aba. permita pop-ups para lais3d.com.br e tente de novo.', true);
  };

  const barraOrcamento = () => {
    const barra = el('div', 'acoes-orcamento');
    const ver = el('button', 'btn btn-ghost btn-sm', 'pré-visualizar');
    ver.type = 'button';
    ver.onclick = abrirPrevia;
    const pdf = el('button', 'btn btn-primary btn-sm', 'salvar em PDF');
    pdf.type = 'button';
    pdf.onclick = salvarPdf;
    barra.append(ver, pdf);
    if (alterados.has(abaAtual())) {
      barra.append(el('span', 'dica', 'a pré-visualização e o PDF já mostram as alterações, mesmo antes de salvar.'));
    }
    return barra;
  };

  /* ---------- Portfólio em PDF: ver, salvar agora e baixar o publicado ---------- */
  const abrirPdfMontado = async (imprimir) => {
    const janela = window.open('', '_blank');
    if (!janela) { avisar('o navegador bloqueou a nova aba. permita pop-ups para lais3d.com.br e tente de novo.', true); return; }
    janela.document.write('<p style="font-family:sans-serif;padding:24px">montando o portfólio…</p>');
    let html;
    try { html = await htmlDoSite('portfolio-pdf.html'); } catch (e) { console.error(e); }
    if (!html) { janela.close(); avisar('não foi possível montar o PDF agora.', true); return; }
    if (imprimir) {
      html = html.replace('</body>', `<script>window.addEventListener('load',function(){var t=setInterval(function(){if(document.documentElement.classList.contains('pronto')){clearInterval(t);setTimeout(function(){window.print()},800)}},200)})<\/script></body>`);
    }
    janela.document.open();
    janela.document.write(html);
    janela.document.close();
  };
  const barraPdf = () => {
    const barra = el('div', 'acoes-orcamento');
    const ver = el('button', 'btn btn-ghost btn-sm', 'ver o PDF montado');
    ver.type = 'button';
    ver.onclick = () => abrirPdfMontado(false);
    const agora = el('button', 'btn btn-ghost btn-sm', 'salvar PDF agora');
    agora.type = 'button';
    agora.title = 'abre a impressão do navegador: escolha “salvar como PDF”.';
    agora.onclick = () => abrirPdfMontado(true);
    const baixar = el('a', 'btn btn-primary btn-sm', 'baixar PDF publicado');
    baixar.href = `/assets/pdf/${(dados.pdf && dados.pdf.arquivo) || 'portfolio-lais-vieira.pdf'}`;
    baixar.target = '_blank'; baixar.rel = 'noopener';
    barra.append(ver, agora, baixar);
    barra.append(el('span', 'dica', 'ao salvar e publicar, o PDF do site é gerado de novo sozinho em cerca de 3 minutos (o botão do site sempre baixa a versão mais nova).'));
    return barra;
  };

  /* ---------- Navegação ---------- */
  const montarMenu = () => {
    const atual = secaoPorId(secaoAtual);
    const abas = $('#abas');
    abas.innerHTML = '';
    ABAS.forEach(([aba, nome]) => {
      const b = el('button', aba === atual.aba ? 'ativo' : '');
      b.innerHTML = `<span class="ic-ui">${iconeUi(ICONE_ABA[aba])}</span>`;
      b.append(nome);
      b.type = 'button';
      if (SECOES.some((sc) => sc.aba === aba && alterados.has(sc.arquivo))) {
        const p = el('span', 'ponto');
        p.title = 'alterações não salvas';
        b.append(p);
      }
      b.onclick = () => { if (aba !== atual.aba) location.hash = SECOES.find((sc) => sc.aba === aba).id; };
      abas.append(b);
    });
    const menu = $('#menu');
    menu.innerHTML = '';
    SECOES.filter((sc) => sc.aba === atual.aba).forEach((sc) => {
      const a = el('a', sc.id === secaoAtual ? 'ativo' : '');
      a.innerHTML = `<span class="ic-ui">${iconeUi(ICONE_SECAO[sc.id] || 'lista')}</span>`;
      a.append(sc.nome);
      a.href = `#${sc.id}`;
      if (sc.aba === 'site' && alterados.has(sc.arquivo)) {
        const p = el('span', 'ponto');
        p.title = 'alterações não salvas';
        a.append(p);
      }
      menu.append(a);
    });
    // No celular o menu rola para o lado: mantém a seção aberta à vista.
    const ativo = menu.querySelector('.ativo');
    if (ativo && menu.scrollWidth > menu.clientWidth) {
      menu.scrollLeft = ativo.offsetLeft - (menu.clientWidth - ativo.offsetWidth) / 2;
    }
  };

  const mostrarSecao = (id, rolarParaTopo = true) => {
    const secao = secaoPorId(id) || SECOES[0];
    secaoAtual = secao.id;
    const conteudo = $('#conteudo');
    conteudo.innerHTML = '';

    const topo = el('div', 'secao-topo');
    const h1 = el('h1');
    h1.innerHTML = secao.titulo;
    const p = el('p', null, secao.descricao + ' ');
    if (FOLHAS[secao.aba]) {
      topo.append(h1, p, barraOrcamento());
    } else if (secao.aba === 'pdf') {
      topo.append(h1, p, barraPdf());
    } else {
      const link = el('a', null, 'ver no site ↗');
      link.href = `/${secao.modelo && secao.modelo !== 'index.html' ? secao.modelo.replace(/index\.html$/, '') : ''}${secao.ancora}`;
      link.target = '_blank';
      link.rel = 'noopener';
      p.append(link);
      topo.append(h1, p);
    }
    conteudo.append(topo);

    const obj = dados[secao.arquivo];
    secao.grupos.forEach((g) => {
      const cartao = el('section', 'cartao');
      cartao.append(el('h2', null, g.titulo));
      g.campos.forEach((c) => cartao.append(renderizarCampo(c, obj)));
      conteudo.append(cartao);
    });
    montarMenu();
    atualizarLateral();
    if (rolarParaTopo) window.scrollTo(0, 0);
  };

  const atualizarBarra = () => {
    const n = alterados.size;
    $('#barra-salvar').hidden = n === 0;
    $('#barra-texto').textContent = n === 1 ? 'alterações não salvas' : `alterações em ${n} seções`;
  };

  /* ---------- Início ---------- */
  const entrarNoPainel = async () => {
    $('#tela-entrada').hidden = true;
    $('#tela-painel').hidden = false;
    try {
      await carregarDados();
    } catch (e) {
      if (e.status === 401) { sair('seu token expirou ou foi apagado. crie um novo para entrar.'); return; }
      $('#conteudo').innerHTML = '';
      $('#conteudo').append(el('p', 'erro', 'não foi possível carregar o conteúdo. confira sua internet e recarregue a página.'));
      return;
    }
    const inicial = location.hash.slice(1);
    mostrarSecao(secaoPorId(inicial) ? inicial : SECOES[0].id);
    atualizarBarra();
  };

  const sair = (mensagem) => {
    if (!mensagem && !confirm(alterados.size
      ? 'você tem alterações não salvas. sair mesmo assim?'
      : 'sair do painel neste aparelho? para entrar de novo, vai precisar do token.')) return;
    token = '';
    guardarToken(null);
    alterados.clear();
    $('#tela-painel').hidden = true;
    $('#tela-entrada').hidden = false;
    $('#campo-token').value = '';
    const erro = $('#erro-entrada');
    erro.hidden = !mensagem;
    erro.textContent = mensagem || '';
  };

  $('#form-entrada').onsubmit = async (ev) => {
    ev.preventDefault();
    const erro = $('#erro-entrada');
    const botao = ev.target.querySelector('button');
    erro.hidden = true;
    token = $('#campo-token').value.trim();
    botao.disabled = true;
    botao.textContent = 'entrando…';
    try {
      await verificarToken();
      const lembrar = $('#campo-lembrar').checked;
      guardarToken(token, lembrar);
      // Oferece salvar o token no gerenciador de senhas do navegador (Chrome/Android).
      if (lembrar && window.PasswordCredential && navigator.credentials) {
        navigator.credentials.store(new PasswordCredential({ id: 'arqlais', password: token, name: 'Painel do portfólio' })).catch(() => {});
      }
      await entrarNoPainel();
    } catch (e) {
      token = '';
      erro.textContent = e.status === 401 ? 'token inválido. confira se copiou o código inteiro.'
        : e.status === 403 || e.status === 404 ? 'esse token não tem permissão para editar o repositório “portfolio”. veja o passo a passo abaixo.'
        : 'não foi possível conectar. confira sua internet e tente de novo.';
      erro.hidden = false;
    } finally {
      botao.disabled = false;
      botao.textContent = 'entrar';
    }
  };

  $('#botao-sair').onclick = () => sair();
  $('#botao-historico').onclick = abrirHistorico;
  $('#botao-desfazer').onclick = desfazer;
  $('#botao-refazer').onclick = refazerPasso;
  document.addEventListener('keydown', (ev) => {
    if (!(ev.ctrlKey || ev.metaKey) || $('#tela-painel').hidden) return;
    const tecla = ev.key.toLowerCase();
    const digitando = /^(input|textarea)$/i.test(document.activeElement && document.activeElement.tagName);
    if (tecla === 's') { ev.preventDefault(); if (alterados.size) salvar(); }
    else if (tecla === 'z' && !digitando) { ev.preventDefault(); if (ev.shiftKey) refazerPasso(); else desfazer(); }
    else if (tecla === 'y' && !digitando) { ev.preventDefault(); refazerPasso(); }
  });
  $('#previa-fechar').onclick = fecharPrevia;
  document.querySelectorAll('#lateral-tamanhos button').forEach((b) => { b.onclick = () => escolherLarguraSite(Number(b.dataset.largura)); });
  $('#previa-pdf').onclick = salvarPdf;
  document.addEventListener('keydown', (ev) => { if (ev.key === 'Escape' && !$('#modal-previa').hidden) fecharPrevia(); });
  $('#botao-salvar').onclick = salvar;
  $('#botao-descartar').onclick = async () => {
    if (!confirm('descartar todas as alterações que ainda não foram salvas?')) return;
    await carregarDados();
    mostrarSecao(secaoAtual);
    atualizarBarra();
  };
  window.addEventListener('hashchange', () => {
    const alvo = location.hash.slice(1);
    if (secaoPorId(alvo) && alvo !== secaoAtual) mostrarSecao(alvo);
  });
  window.addEventListener('beforeunload', (ev) => {
    if (alterados.size) { ev.preventDefault(); ev.returnValue = ''; }
  });

  token = lerToken();
  if (token) entrarNoPainel();
  else $('#tela-entrada').hidden = false;
})();
