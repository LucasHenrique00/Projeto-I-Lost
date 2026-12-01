(function () {
  'use strict';

  const KEYS = { objects: 'achei.objects.v1', requests: 'achei.requests.v1', user: 'achei.user.v1' };
  const app = document.getElementById('app');
  const toastRegion = document.getElementById('toast-region');
  let activeFilter = 'all';
  let searchTerm = '';
  let categoryFilter = 'all';
  let pendingImage = '';

  const iconPaths = {
    home: '<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>',
    search: '<circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 4.5 4.5"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    arrow: '<path d="M5 12h14m-6-6 6 6-6 6"/>',
    pin: '<path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>',
    shield: '<path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z"/><path d="m9 12 2 2 4-4"/>',
    check: '<path d="m5 12 4 4L19 6"/>',
    box: '<path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 8 9 5 9-5M3 8v9l9 5 9-5V8M12 13v9"/>',
    book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 0 4 22z"/><path d="M4 5.5v14A2.5 2.5 0 0 1 6.5 17H20"/>',
    key: '<circle cx="8" cy="15" r="5"/><path d="m11.5 11.5 9-9M17 6l2 2m-5 1 2 2"/>',
    bottle: '<path d="M9 3h6v3H9zM10 6v3c-2 1-3 2.5-3 5v6a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2v-6c0-2.5-1-4-3-5V6"/><path d="M8 15h8"/>',
    bag: '<path d="M5 8h14l1 13H4L5 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2M9 13v.01M15 13v.01"/>',
    smartphone: '<rect x="6" y="2" width="12" height="20" rx="2"/><path d="M11 18h2"/>',
    headphones: '<path d="M3 14v-3a9 9 0 0 1 18 0v3"/><path d="M3 14h4v6H5a2 2 0 0 1-2-2zM17 14h4v4a2 2 0 0 1-2 2h-2z"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    close: '<path d="m6 6 12 12M18 6 6 18"/>',
    lock: '<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 1 1 8 0v3"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
    image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/>',
    trash: '<path d="M3 6h18M8 6V4h8v2m3 0-1 15H6L5 6m4 4v7m6-7v7"/>',
    edit: '<path d="m15 5 4 4M4 20l4-.8L19 8a2.8 2.8 0 0 0-4-4L4 15z"/>',
    info: '<circle cx="12" cy="12" r="10"/><path d="M12 11v5m0-9h.01"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    logout: '<path d="M10 17l5-5-5-5m5 5H3M12 3h7a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-7"/>'
  };

  function icon(name, cls = 'icon') {
    return `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${iconPaths[name] || iconPaths.box}</svg>`;
  }
  const escapeHTML = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
  const getObjects = () => { const stored = readJSON(KEYS.objects, null); return Array.isArray(stored) ? stored : seedObjects(); };
  const getRequests = () => readJSON(KEYS.requests, []);
  const getUser = () => readJSON(KEYS.user, null);
  function readJSON(key, fallback) {
    try { const value = localStorage.getItem(key); return value ? JSON.parse(value) : fallback; }
    catch (error) { console.warn('Não foi possível ler o armazenamento local.', error); return fallback; }
  }
  function writeJSON(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); return true; }
    catch (error) { toast('O armazenamento do navegador está cheio. Remova algumas imagens e tente novamente.', 'error'); return false; }
  }
  function seedObjects() {
    const today = new Date();
    const fmt = (offset) => { const date = new Date(today); date.setDate(date.getDate() - offset); return date.toISOString().slice(0, 10); };
    const seed = [
      { id: 'obj-1001', title: 'Garrafa térmica azul', type: 'found', category: 'Acessórios', location: 'Biblioteca — Bloco A', date: fmt(1), description: 'Garrafa térmica azul-clara, com tampa preta. Foi encontrada próxima às mesas de estudo da biblioteca.', reporterName: 'Equipe de apoio', contact: '', tone: 'blue', art: 'bottle', status: 'available', image: '', createdAt: new Date().toISOString() },
      { id: 'obj-1002', title: 'Chaveiro com três chaves', type: 'found', category: 'Acessórios', location: 'Pátio central', date: fmt(2), description: 'Chaveiro simples com três chaves e uma pequena etiqueta azul. Encontrado no pátio central.', reporterName: 'Mariana', contact: '', tone: 'peach', art: 'key', status: 'available', image: '', createdAt: new Date().toISOString() },
      { id: 'obj-1003', title: 'Mochila preta', type: 'lost', category: 'Bolsas e mochilas', location: 'Laboratório de informática', date: fmt(3), description: 'Mochila preta com um caderno e alguns materiais de estudo. A pessoa responsável pode confirmar os detalhes.', reporterName: 'Rafael', contact: '', tone: 'lavender', art: 'bag', status: 'available', image: '', createdAt: new Date().toISOString() },
      { id: 'obj-1004', title: 'Caderno de anotações', type: 'found', category: 'Material escolar', location: 'Sala 04', date: fmt(4), description: 'Caderno pequeno de capa verde, encontrado em uma das carteiras da sala.', reporterName: 'Equipe de apoio', contact: '', tone: 'mint', art: 'book', status: 'available', image: '', createdAt: new Date().toISOString() },
      { id: 'obj-1005', title: 'Fone de ouvido', type: 'lost', category: 'Eletrônicos', location: 'Corredor do bloco B', date: fmt(5), description: 'Fone de ouvido sem fio em estojo branco. Foi visto pela última vez no corredor do bloco B.', reporterName: 'João', contact: '', tone: 'yellow', art: 'headphones', status: 'available', image: '', createdAt: new Date().toISOString() },
      { id: 'obj-1006', title: 'Celular com capa escura', type: 'found', category: 'Eletrônicos', location: 'Recepção', date: fmt(6), description: 'Aparelho com capa escura. Para confirmar a propriedade, será necessário informar características da tela de bloqueio e da capa.', reporterName: 'Recepção', contact: '', tone: 'blue', art: 'smartphone', status: 'available', image: '', createdAt: new Date().toISOString() }
    ];
    writeJSON(KEYS.objects, seed);
    return seed;
  }
  function fmtDate(dateString) {
    if (!dateString) return 'Não informada';
    const d = new Date(`${dateString}T12:00:00`);
    return Number.isNaN(d.getTime()) ? dateString : new Intl.DateTimeFormat('pt-BR').format(d);
  }
  function typeLabel(type) { return type === 'lost' ? 'Perdido' : 'Encontrado'; }
  function statusLabel(status) { return ({ available: 'Disponível', pending: 'Em análise', returned: 'Devolvido' })[status] || 'Disponível'; }
  function typeClass(type) { return type === 'lost' ? 'lost' : ''; }
  function statusClass(status) { return status === 'pending' ? 'pending' : ''; }
  function artMarkup(item, large = false) {
    if (item.image) return `<div class="${large ? 'detail-photo' : 'item-photo'}" style="height:100%;width:100%;background:#e9f0e9"><img src="${item.image}" alt="Imagem de ${escapeHTML(item.title)}" style="width:100%;height:100%;object-fit:cover"></div>`;
    const artIcon = item.art || 'box';
    return `<div class="item-illustration">${icon(artIcon, '')}</div>`;
  }
  function statusPill(item) { return `<span class="status-pill ${typeClass(item.type)} ${statusClass(item.status)}">${typeLabel(item.type)}</span>`; }
  function brand() { return `<a class="brand" href="#/" aria-label="Achei! Página inicial"><span class="brand-mark">${icon('home', '')}</span><span>Achei<span>!</span></span></a>`; }
  function header() {
    const user = getUser();
    const route = getRoute().name;
    return `<header class="site-header"><div class="container header-inner">${brand()}<nav class="main-nav" id="main-nav"><a class="${route === 'home' ? 'active' : ''}" href="#/">Início</a><a class="${route === 'how' ? 'active' : ''}" href="#/como-funciona">Como funciona</a><a href="#/" data-scroll="recent-items">Objetos recentes</a>${user?.role === 'admin' ? '<a href="#/admin">Painel administrativo</a>' : ''}</nav><div class="header-actions">${user ? `<a class="btn btn-outline btn-small" href="${user.role === 'admin' ? '#/admin' : '#/'}">${icon('user')} ${escapeHTML(user.name.split(' ')[0])}</a><button class="btn btn-primary btn-small" data-action="logout">Sair ${icon('logout')}</button>` : `<a class="btn btn-outline btn-small" href="#/login">Entrar</a><a class="btn btn-primary btn-small" href="#/cadastro">${icon('plus')} Cadastrar objeto</a>`}</div><button class="menu-toggle" aria-label="Abrir menu" data-action="menu">${icon('menu')}</button></div></header>`;
  }
  function footer() {
    return `<footer class="site-footer"><div class="container footer-inner"><div>${brand()}<p style="margin:9px 0 0">Conectando pessoas aos seus objetos.</p></div><div class="footer-links"><a href="#/como-funciona">Como funciona</a><a href="#/cadastro">Cadastrar objeto</a><a href="#/login">Área de acesso</a></div><span>© ${new Date().getFullYear()} Achei! Projeto demonstrativo.</span></div></footer>`;
  }
  function home() {
    const objects = filterObjects();
    return `<main class="page"><section class="hero"><div class="container"><div class="hero-panel"><div class="hero-copy"><span class="eyebrow"><i class="eyebrow-dot"></i> ACHADOS E PERDIDOS, MAIS SIMPLES</span><h1>Perdeu algo? <em>Vamos</em> encontrar.</h1><p>Um lugar para reunir objetos perdidos e encontrados, aproximando quem procura de quem encontrou.</p><div class="hero-actions"><a class="btn btn-primary" href="#/cadastro">${icon('plus')} Cadastrar objeto</a><a class="btn btn-outline" href="#/como-funciona">Como funciona ${icon('arrow')}</a></div></div><div class="hero-art" aria-hidden="true"><div class="art-circle"></div><div class="art-dots"></div><div class="art-card"><div class="art-bottle"></div></div><div class="art-tag"><span class="art-tag-icon">${icon('check')}</span><span><strong>Encontrado!</strong><small>Um objeto pode voltar para casa.</small></span></div></div></div></div></section><section class="search-section"><div class="container"><form class="search-box" id="search-form"><div class="field"><label for="search-input">O que você está procurando?</label><div class="control-wrap">${icon('search')}<input id="search-input" name="q" value="${escapeHTML(searchTerm)}" placeholder="Ex.: garrafa, mochila, chaveiro..."></div></div><div class="field"><label for="category-filter">Categoria</label><select id="category-filter" name="category"><option value="all">Todas as categorias</option>${categoryOptions(categoryFilter)}</select></div><button class="btn btn-primary" type="submit">Buscar ${icon('arrow')}</button></form></div></section><section class="section" id="recent-items"><div class="container"><div class="section-heading"><div><span class="eyebrow">ENCONTRE O QUE PROCURA</span><h2>Objetos recentes</h2><p>Confira os últimos registros da comunidade.</p></div><a class="text-link" href="#/cadastro">Cadastrar um objeto ${icon('arrow')}</a></div><div class="quick-filters"><button class="filter-chip ${activeFilter === 'all' ? 'active' : ''}" data-filter="all">Todos</button><button class="filter-chip ${activeFilter === 'lost' ? 'active' : ''}" data-filter="lost">Perdidos</button><button class="filter-chip ${activeFilter === 'found' ? 'active' : ''}" data-filter="found">Encontrados</button></div><div class="items-grid">${objects.length ? objects.slice(0, 9).map(itemCard).join('') : `<div class="empty-state">${icon('search', '')}<h3>Nenhum objeto encontrado</h3><p>Experimente mudar os filtros ou buscar por outro termo.</p><button class="btn btn-outline btn-small" data-action="clear-filters">Limpar filtros</button></div>`}</div></div></section><div class="container"><section class="cta-band"><div><h2>Encontrou algo? Ajude a devolver.</h2><p>Cadastre as informações do objeto e ajude alguém a encontrá-lo.</p></div><a class="btn btn-lime" href="#/cadastro">Cadastrar objeto ${icon('arrow')}</a></section></div></main>${footer()}`;
  }
  function categoryOptions(selected) {
    const cats = [...new Set(getObjects().map(o => o.category).filter(Boolean))].sort();
    return cats.map(c => `<option value="${escapeHTML(c)}" ${c === selected ? 'selected' : ''}>${escapeHTML(c)}</option>`).join('');
  }
  function filterObjects() {
    return getObjects().filter(item => {
      const matchesType = activeFilter === 'all' || item.type === activeFilter;
      const query = searchTerm.toLocaleLowerCase('pt-BR');
      const matchesQuery = !query || [item.title, item.category, item.location, item.description].join(' ').toLocaleLowerCase('pt-BR').includes(query);
      const matchesCategory = categoryFilter === 'all' || item.category === categoryFilter;
      return matchesType && matchesQuery && matchesCategory && item.status !== 'returned';
    }).sort((a,b) => new Date(b.createdAt || b.date) - new Date(a.createdAt || a.date));
  }
  function itemCard(item) {
    return `<article class="item-card"><a class="item-art" data-tone="${escapeHTML(item.tone || 'mint')}" href="#/objeto/${encodeURIComponent(item.id)}" aria-label="Ver ${escapeHTML(item.title)}">${statusPill(item)}${artMarkup(item)}<span class="art-caption">${escapeHTML(item.category || 'Objeto')}</span></a><div class="item-content"><div class="item-topline"><span>${escapeHTML(item.category || 'Geral')}</span><span>${fmtDate(item.date)}</span></div><h3>${escapeHTML(item.title)}</h3><div class="item-location">${icon('pin')} ${escapeHTML(item.location || 'Local não informado')}</div><div class="item-footer"><span>${item.status === 'pending' ? 'Solicitação em análise' : 'Registro recente'}</span><a class="text-link" href="#/objeto/${encodeURIComponent(item.id)}">Ver detalhes ${icon('arrow')}</a></div></div></article>`;
  }
  function notFound() { return `<main class="inner-wrap page"><div class="container empty-state"><h2>Não encontramos esta página.</h2><p>O endereço pode estar incorreto ou o conteúdo foi removido.</p><a class="btn btn-primary" href="#/">Voltar ao início</a></div></main>${footer()}`; }
  function detail(id) {
    const item = getObjects().find(o => o.id === id);
    if (!item) return notFound();
    const requestCount = getRequests().filter(r => r.objectId === item.id).length;
    return `<main class="inner-wrap page"><div class="container"><div class="breadcrumb"><a href="#/">Início</a> ${icon('arrow')} <span>Detalhes do objeto</span></div><div class="detail-layout"><div class="detail-image" data-tone="${escapeHTML(item.tone || 'mint')}">${statusPill(item)}${artMarkup(item, true)}</div><div class="detail-panel"><span class="eyebrow">${typeLabel(item.type).toUpperCase()}</span><h1>${escapeHTML(item.title)}</h1><div class="category">${escapeHTML(item.category || 'Categoria não informada')}</div><p class="detail-description">${escapeHTML(item.description || 'Sem descrição adicional.')}</p><div class="meta-grid"><div><span class="meta-label">${icon('pin')} Local</span><strong class="meta-value">${escapeHTML(item.location || 'Não informado')}</strong></div><div><span class="meta-label">${icon('calendar')} Data do registro</span><strong class="meta-value">${fmtDate(item.date)}</strong></div></div><div class="notice">${icon('shield')}<span>Para proteger a privacidade, os dados de contato não são exibidos publicamente. Envie uma solicitação para que a pessoa responsável possa confirmar as informações.</span></div><a class="btn btn-primary btn-block" href="#/solicitar/${encodeURIComponent(item.id)}">${icon('check')} ${item.type === 'found' ? 'Solicitar recuperação' : 'Tenho informações sobre este objeto'}</a><p style="font-size:10px;color:#91a097;text-align:center;margin:12px 0 0">${requestCount} solicitação(ões) registrada(s) para este objeto</p></div></div></div></main>${footer()}`;
  }
  function login() {
    return `<main class="page inner-wrap"><div class="container"><div class="breadcrumb"><a href="#/">Início</a> ${icon('arrow')} <span>Entrar</span></div><div class="auth-layout"><div class="auth-intro"><span class="eyebrow">BEM-VINDO DE VOLTA</span><h1>Que bom ter você por aqui.</h1><p>Acesse sua conta para acompanhar seus registros e ajudar objetos perdidos a encontrarem o caminho de volta.</p><ul class="benefit-list"><li><span class="check-dot">${icon('check')}</span>Acompanhe seus cadastros</li><li><span class="check-dot">${icon('check')}</span>Receba solicitações de recuperação</li><li><span class="check-dot">${icon('check')}</span>Ajude sua comunidade</li></ul></div><form class="auth-card" id="login-form"><h2>Entrar</h2><p>Informe seus dados para continuar.</p><div class="form-field"><label for="login-email">E-mail</label><div class="control-wrap">${icon('mail')}<input style="padding-left:42px" id="login-email" name="email" type="email" placeholder="voce@exemplo.com" required></div></div><div class="form-field"><label for="login-password">Senha</label><div class="control-wrap">${icon('lock')}<input style="padding-left:42px" id="login-password" name="password" type="password" placeholder="Sua senha" required minlength="4"></div></div><div class="auth-help"><span>Ambiente demonstrativo</span><a href="#/cadastro">Criar cadastro</a></div><button class="btn btn-primary btn-block" type="submit">Entrar ${icon('arrow')}</button><div class="demo-link">Precisa testar a área administrativa? <button type="button" data-action="admin-login">Acessar demonstração do administrador</button></div></form></div></div></main>${footer()}`;
  }
  function register() {
    const user = getUser();
    return `<main class="page inner-wrap"><div class="container"><div class="breadcrumb"><a href="#/">Início</a> ${icon('arrow')} <span>Cadastrar objeto</span></div><div style="text-align:center"><span class="eyebrow">COMPARTILHE UMA INFORMAÇÃO</span><h1 class="page-title">Cadastre um objeto</h1><p class="page-intro" style="margin:0 auto">Conte para a comunidade o que você perdeu ou encontrou. Quanto mais detalhes, mais fácil será reconhecer o objeto.</p></div><form class="form-card" id="register-form"><div class="form-field" style="margin-bottom:18px"><label>O que aconteceu?</label><div class="type-choice"><button class="type-option selected" type="button" data-type-choice="found"><span class="type-icon">${icon('check')}</span><span><strong>Objeto encontrado</strong><small>Quero ajudar a devolver</small></span></button><button class="type-option" type="button" data-type-choice="lost"><span class="type-icon">${icon('search')}</span><span><strong>Objeto perdido</strong><small>Estou procurando algo</small></span></button></div><input type="hidden" name="type" id="object-type" value="found"></div><div class="form-grid"><div class="form-field full"><label for="object-title">Nome do objeto *</label><input id="object-title" name="title" required maxlength="70" placeholder="Ex.: Garrafa térmica azul"></div><div class="form-field"><label for="object-category">Categoria *</label><select id="object-category" name="category" required><option value="">Selecione uma categoria</option><option>Acessórios</option><option>Material escolar</option><option>Bolsas e mochilas</option><option>Eletrônicos</option><option>Documentos</option><option>Roupas</option><option>Outros</option></select></div><div class="form-field"><label for="object-date">Data em que perdeu/encontrou *</label><input id="object-date" name="date" type="date" max="${new Date().toISOString().slice(0,10)}" required></div><div class="form-field full"><label for="object-location">Local *</label><input id="object-location" name="location" required maxlength="100" placeholder="Ex.: Biblioteca, bloco A"></div><div class="form-field full"><label for="object-description">Descrição *</label><textarea id="object-description" name="description" required maxlength="700" placeholder="Descreva cor, marca, características ou outros detalhes que ajudem a identificar o objeto."></textarea><small>Evite divulgar informações muito pessoais. Alguns detalhes podem ajudar a confirmar a propriedade depois.</small></div><div class="form-field full"><label>Foto do objeto (opcional)</label><div class="upload-box"><div><strong style="font-size:12px">${icon('image')} Adicionar uma imagem</strong><p>JPG ou PNG. A imagem ficará salva apenas neste navegador.</p></div><input type="file" id="object-image" accept="image/png,image/jpeg,image/webp" style="max-width:170px;min-height:auto;padding:7px;font-size:10px"><img class="upload-preview" id="upload-preview" alt="Prévia da imagem"></div></div><div class="form-field"><label for="reporter-name">Seu nome *</label><input id="reporter-name" name="reporterName" required value="${escapeHTML(user?.name || '')}" placeholder="Como podemos chamar você?"></div><div class="form-field"><label for="reporter-contact">E-mail ou telefone *</label><input id="reporter-contact" name="contact" required value="${escapeHTML(user?.email || '')}" placeholder="Seu contato"></div></div><div class="notice">${icon('shield')}<span>Seus dados de contato não serão mostrados na página pública do objeto. Eles serão usados somente para facilitar o contato relacionado ao registro.</span></div><div class="form-actions"><a class="btn btn-outline" href="#/">Cancelar</a><button class="btn btn-primary" type="submit">Publicar registro ${icon('arrow')}</button></div></form></div></main>${footer()}`;
  }
  function requestPage(id) {
    const item = getObjects().find(o => o.id === id);
    if (!item) return notFound();
    return `<main class="page inner-wrap"><div class="container"><div class="breadcrumb"><a href="#/">Início</a> ${icon('arrow')} <a href="#/objeto/${encodeURIComponent(id)}">Detalhes</a> ${icon('arrow')} <span>Solicitação</span></div><div style="text-align:center"><span class="eyebrow">UM PASSO PARA RESOLVER</span><h1 class="page-title">Solicitar recuperação</h1><p class="page-intro" style="margin:0 auto">Conte um pouco sobre você e como pode confirmar que este objeto é seu.</p></div><form class="form-card" id="request-form" data-object-id="${escapeHTML(item.id)}"><div class="summary-card" style="margin-top:0"><h3>Objeto selecionado</h3><div style="display:flex;align-items:center;gap:13px"><div class="type-icon" style="width:48px;height:48px">${icon(item.art || 'box')}</div><div><strong style="font-size:13px">${escapeHTML(item.title)}</strong><div style="font-size:10px;color:#849188;margin-top:4px">${escapeHTML(item.location)} · ${fmtDate(item.date)}</div></div></div></div><div class="form-grid"><div class="form-field"><label for="requester-name">Seu nome *</label><input id="requester-name" name="name" required placeholder="Nome completo"></div><div class="form-field"><label for="requester-contact">E-mail ou telefone *</label><input id="requester-contact" name="contact" required placeholder="Como podemos entrar em contato?"></div><div class="form-field full"><label for="request-message">Como você pode identificar o objeto? *</label><textarea id="request-message" name="message" required maxlength="700" placeholder="Informe detalhes que não aparecem no anúncio, como uma marca, característica ou algo que estava junto ao objeto."></textarea><small>Não inclua senhas, documentos completos ou outras informações sensíveis.</small></div></div><div class="notice">${icon('shield')}<span>Esta solicitação será registrada separadamente do objeto. A equipe responsável poderá analisar mais de uma solicitação para o mesmo item.</span></div><div class="form-actions"><a class="btn btn-outline" href="#/objeto/${encodeURIComponent(item.id)}">Voltar</a><button class="btn btn-primary" type="submit">Enviar solicitação ${icon('arrow')}</button></div></form></div></main>${footer()}`;
  }
  function confirmation(type, id) {
    const objects = getObjects(); const requests = getRequests();
    if (type === 'request') {
      const request = requests.find(r => r.id === id); if (!request) return notFound();
      const item = objects.find(o => o.id === request.objectId);
      return `<main class="page"><div class="container"><div class="success-wrap"><div class="success-mark">${icon('check', '')}</div><span class="eyebrow">TUDO CERTO!</span><h1>Solicitação enviada.</h1><p>Sua solicitação foi registrada. Os dados informados ficarão disponíveis para análise da pessoa responsável pelo objeto.</p><div class="summary-card"><h3>Resumo da solicitação</h3><div class="summary-row"><span>Número do protocolo</span><strong>${escapeHTML(request.id)}</strong></div><div class="summary-row"><span>Objeto</span><strong>${escapeHTML(item?.title || 'Objeto removido')}</strong></div><div class="summary-row"><span>Data</span><strong>${fmtDate(request.date)}</strong></div><div class="summary-row"><span>Status</span><strong>Recebida</strong></div></div><p>Guarde o número do protocolo para referência. Esta demonstração armazena os dados neste navegador.</p><a class="btn btn-primary" href="#/">Voltar para a página inicial ${icon('arrow')}</a></div></div></main>${footer()}`;
    }
    const item = objects.find(o => o.id === id);
    return `<main class="page"><div class="container"><div class="success-wrap"><div class="success-mark">${icon('check', '')}</div><span class="eyebrow">REGISTRO CONCLUÍDO</span><h1>Objeto cadastrado!</h1><p>Seu registro já está disponível na plataforma. Obrigado por ajudar a comunidade.</p><div class="summary-card"><h3>Resumo do registro</h3><div class="summary-row"><span>Objeto</span><strong>${escapeHTML(item?.title || 'Registro criado')}</strong></div><div class="summary-row"><span>Tipo</span><strong>${item ? typeLabel(item.type) : '—'}</strong></div><div class="summary-row"><span>Local</span><strong>${escapeHTML(item?.location || '—')}</strong></div><div class="summary-row"><span>Status</span><strong>Publicado</strong></div></div><a class="btn btn-primary" href="#/objeto/${encodeURIComponent(id)}">Ver meu registro ${icon('arrow')}</a> <a class="btn btn-outline" href="#/">Página inicial</a></div></div></main>${footer()}`;
  }
  function howItWorks() {
    const steps = [
      ['01', 'Cadastre o objeto', 'Informe se você perdeu ou encontrou algo. Adicione nome, categoria, local, data e uma descrição.'],
      ['02', 'Encontre ou seja encontrado', 'Use a busca e os filtros para localizar registros que correspondam ao objeto que procura.'],
      ['03', 'Envie uma solicitação', 'Conte detalhes que ajudem a confirmar a propriedade. A solicitação será analisada pela pessoa responsável.']
    ];
    return `<main class="page inner-wrap"><div class="container"><div class="breadcrumb"><a href="#/">Início</a> ${icon('arrow')} <span>Como funciona</span></div><div style="text-align:center;margin:10px auto 0"><span class="eyebrow">SIMPLES PARA TODO MUNDO</span><h1 class="page-title">Como funciona o Achei!</h1><p class="page-intro" style="margin:0 auto">A plataforma aproxima quem perdeu um objeto de quem o encontrou. Veja como participar em três passos.</p></div><div class="steps-grid">${steps.map(([n,t,d]) => `<article class="step-card"><span class="step-number">${n}</span><h3>${t}</h3><p>${d}</p></article>`).join('')}</div><section class="cta-band"><div><h2>Vamos começar?</h2><p>Cadastre um objeto ou procure nos registros recentes.</p></div><a class="btn btn-lime" href="#/cadastro">Cadastrar objeto ${icon('arrow')}</a></section></div></main>${footer()}`;
  }
  function admin() {
    const user = getUser();
    if (!user || user.role !== 'admin') return `<main class="inner-wrap page"><div class="container empty-state"><h2>Área restrita</h2><p>Entre pela demonstração do administrador para visualizar o painel.</p><a class="btn btn-primary" href="#/login">Ir para entrar</a></div></main>${footer()}`;
    const objects = getObjects(); const requests = getRequests();
    const found = objects.filter(o => o.type === 'found').length; const lost = objects.filter(o => o.type === 'lost').length;
    return `<main class="page inner-wrap"><div class="container"><div class="admin-heading"><div><span class="eyebrow">ÁREA DE GESTÃO</span><h1>Painel administrativo</h1><p class="page-intro" style="margin:0">Acompanhe os registros e as solicitações recebidas.</p></div><span class="status-pill" style="position:static;background:#e7f2dc">${icon('shield')} Acesso autorizado</span></div><div class="admin-stats"><div class="stat-card"><span>Total de registros</span><strong>${objects.length}</strong><small>Todos os objetos cadastrados</small></div><div class="stat-card"><span>Objetos encontrados</span><strong>${found}</strong><small>Registros feitos como encontrados</small></div><div class="stat-card"><span>Solicitações recebidas</span><strong>${requests.length}</strong><small>Pedidos de recuperação</small></div></div><section class="table-card"><div class="table-heading"><h2>Registros de objetos</h2><a class="text-link" href="#/cadastro">Novo registro ${icon('plus')}</a></div><div class="table-scroll">${objects.length ? `<table><thead><tr><th>Objeto</th><th>Tipo</th><th>Data</th><th>Status</th><th>Ações</th></tr></thead><tbody>${objects.map(o => `<tr><td><strong>${escapeHTML(o.title)}</strong><br><span style="font-size:9px;color:#96a197">${escapeHTML(o.location)}</span></td><td>${typeLabel(o.type)}</td><td>${fmtDate(o.date)}</td><td><select aria-label="Status de ${escapeHTML(o.title)}" data-status-object="${escapeHTML(o.id)}" style="min-height:31px;padding:0 8px;font-size:10px;width:125px"><option value="available" ${o.status === 'available' ? 'selected' : ''}>Disponível</option><option value="pending" ${o.status === 'pending' ? 'selected' : ''}>Em análise</option><option value="returned" ${o.status === 'returned' ? 'selected' : ''}>Devolvido</option></select></td><td><div class="table-actions"><a class="mini-btn" href="#/objeto/${encodeURIComponent(o.id)}">Ver</a><button class="mini-btn danger" data-delete-object="${escapeHTML(o.id)}">Excluir</button></div></td></tr>`).join('')}</tbody></table>` : '<div class="table-empty">Nenhum registro cadastrado.</div>'}</div></section><section class="table-card"><div class="table-heading"><h2>Solicitações de recuperação</h2><span style="color:#89958d;font-size:10px">Cada solicitação possui um protocolo próprio</span></div><div class="table-scroll">${requests.length ? `<table><thead><tr><th>Protocolo</th><th>Objeto</th><th>Solicitante</th><th>Data</th><th>Mensagem</th></tr></thead><tbody>${requests.map(r => { const obj = objects.find(o => o.id === r.objectId); return `<tr><td><strong>${escapeHTML(r.id)}</strong></td><td>${escapeHTML(obj?.title || 'Objeto removido')}</td><td>${escapeHTML(r.name)}</td><td>${fmtDate(r.date)}</td><td><button class="mini-btn" data-view-request="${escapeHTML(r.id)}">Ver detalhes</button></td></tr>`; }).join('')}</tbody></table>` : '<div class="table-empty">Nenhuma solicitação recebida até o momento.</div>'}</div></section></div></main>${footer()}`;
  }
  function getRoute() {
    const raw = (location.hash || '#/').replace(/^#\/?/, '');
    const parts = raw.split('/').filter(Boolean).map(decodeURIComponent);
    if (!parts.length) return { name: 'home' };
    const [name, id] = parts;
    if (name === 'objeto') return { name: 'detail', id };
    if (name === 'solicitar') return { name: 'request', id };
    if (name === 'confirmado') return { name: 'confirmation', type: 'request', id };
    if (name === 'publicado') return { name: 'confirmation', type: 'post', id };
    if (name === 'login') return { name: 'login' };
    if (name === 'cadastro') return { name: 'register' };
    if (name === 'admin') return { name: 'admin' };
    if (name === 'como-funciona') return { name: 'how' };
    return { name: 'notfound' };
  }
  function render() {
    const route = getRoute();
    let content;
    switch (route.name) {
      case 'home': content = home(); break;
      case 'detail': content = detail(route.id); break;
      case 'request': content = requestPage(route.id); break;
      case 'confirmation': content = confirmation(route.type, route.id); break;
      case 'login': content = login(); break;
      case 'register': content = register(); break;
      case 'admin': content = admin(); break;
      case 'how': content = howItWorks(); break;
      default: content = notFound();
    }
    app.innerHTML = header() + content;
    if (route.name === 'home') {
      const input = document.getElementById('search-input'); if (input) input.value = searchTerm;
      const category = document.getElementById('category-filter'); if (category) category.value = categoryFilter;
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
  }
  function toast(message, type = 'success') {
    const el = document.createElement('div'); el.className = `toast ${type === 'error' ? 'error' : ''}`; el.textContent = message; toastRegion.appendChild(el);
    setTimeout(() => el.remove(), 3800);
  }
  function routeTo(path) { location.hash = path; }
  function makeId(prefix) { return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2,7)}`.toUpperCase(); }
  function clearPendingImage() { pendingImage = ''; }
  function compressImage(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Não foi possível ler a imagem.'));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error('Arquivo de imagem inválido.'));
        img.onload = () => {
          const scale = Math.min(1, 900 / Math.max(img.width, img.height));
          const canvas = document.createElement('canvas'); canvas.width = Math.max(1, Math.round(img.width * scale)); canvas.height = Math.max(1, Math.round(img.height * scale));
          const ctx = canvas.getContext('2d'); ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL('image/jpeg', .72));
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  document.addEventListener('click', async (event) => {
    const filter = event.target.closest('[data-filter]');
    if (filter) { activeFilter = filter.dataset.filter; render(); document.getElementById('recent-items')?.scrollIntoView({ behavior: 'smooth' }); return; }
    const typeChoice = event.target.closest('[data-type-choice]');
    if (typeChoice) {
      document.querySelectorAll('[data-type-choice]').forEach(el => el.classList.toggle('selected', el === typeChoice));
      document.getElementById('object-type').value = typeChoice.dataset.typeChoice; return;
    }
    const action = event.target.closest('[data-action]')?.dataset.action;
    if (action === 'menu') { document.getElementById('main-nav')?.classList.toggle('open'); return; }
    if (action === 'logout') { localStorage.removeItem(KEYS.user); toast('Você saiu da demonstração.'); routeTo('/'); render(); return; }
    if (action === 'admin-login') { writeJSON(KEYS.user, { name: 'Administrador', email: 'admin@achei.local', role: 'admin' }); routeTo('/admin'); return; }
    if (action === 'clear-filters') { activeFilter = 'all'; searchTerm = ''; categoryFilter = 'all'; render(); return; }
    const deleteId = event.target.closest('[data-delete-object]')?.dataset.deleteObject;
    if (deleteId) {
      if (!confirm('Tem certeza de que deseja excluir este registro? As solicitações relacionadas continuarão no histórico.')) return;
      writeJSON(KEYS.objects, getObjects().filter(o => o.id !== deleteId)); toast('Registro excluído.'); render(); return;
    }
    const requestId = event.target.closest('[data-view-request]')?.dataset.viewRequest;
    if (requestId) {
      const r = getRequests().find(x => x.id === requestId);
      if (r) alert(`Solicitação ${r.id}\n\nSolicitante: ${r.name}\nContato: ${r.contact}\n\nMensagem:\n${r.message}`);
      return;
    }
    const scrollLink = event.target.closest('[data-scroll]');
    if (scrollLink && getRoute().name === 'home') { event.preventDefault(); document.getElementById(scrollLink.dataset.scroll)?.scrollIntoView({ behavior: 'smooth' }); document.getElementById('main-nav')?.classList.remove('open'); }
  });

  document.addEventListener('submit', async (event) => {
    const form = event.target;
    if (form.id === 'search-form') {
      event.preventDefault(); const data = new FormData(form); searchTerm = String(data.get('q') || '').trim(); categoryFilter = String(data.get('category') || 'all'); render(); document.getElementById('recent-items')?.scrollIntoView({ behavior: 'smooth' }); return;
    }
    if (form.id === 'login-form') {
      event.preventDefault(); const data = new FormData(form); const email = String(data.get('email')).trim(); const name = email.split('@')[0].replace(/[._-]/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
      writeJSON(KEYS.user, { name: name || 'Usuário', email, role: 'user' }); toast('Acesso demonstrativo iniciado.'); routeTo('/'); return;
    }
    if (form.id === 'register-form') {
      event.preventDefault(); const data = new FormData(form);
      const object = { id: makeId('OBJ'), title: String(data.get('title')).trim(), type: String(data.get('type')), category: String(data.get('category')), date: String(data.get('date')), location: String(data.get('location')).trim(), description: String(data.get('description')).trim(), reporterName: String(data.get('reporterName')).trim(), contact: String(data.get('contact')).trim(), tone: ['blue','peach','lavender','yellow','mint'][Math.floor(Math.random()*5)], art: 'box', status: 'available', image: pendingImage, createdAt: new Date().toISOString() };
      if (!object.date) { toast('Informe a data do ocorrido.', 'error'); return; }
      const objects = getObjects(); objects.unshift(object);
      if (!writeJSON(KEYS.objects, objects)) return;
      clearPendingImage(); routeTo(`/publicado/${encodeURIComponent(object.id)}`); return;
    }
    if (form.id === 'request-form') {
      event.preventDefault(); const data = new FormData(form); const objectId = form.dataset.objectId;
      const object = getObjects().find(o => o.id === objectId); if (!object) { toast('Este objeto não está mais disponível.', 'error'); routeTo('/'); return; }
      const request = { id: makeId('SOL'), objectId, name: String(data.get('name')).trim(), contact: String(data.get('contact')).trim(), message: String(data.get('message')).trim(), date: new Date().toISOString().slice(0,10), status: 'pending', createdAt: new Date().toISOString() };
      const requests = getRequests(); requests.unshift(request); if (!writeJSON(KEYS.requests, requests)) return;
      routeTo(`/confirmado/${encodeURIComponent(request.id)}`); return;
    }
  });

  document.addEventListener('change', async (event) => {
    const fileInput = event.target.closest('#object-image');
    if (fileInput && fileInput.files?.[0]) {
      const file = fileInput.files[0];
      if (!/^image\/(jpeg|png|webp)$/.test(file.type)) { toast('Escolha uma imagem JPG, PNG ou WebP.', 'error'); fileInput.value = ''; return; }
      if (file.size > 8 * 1024 * 1024) { toast('A imagem deve ter até 8 MB.', 'error'); fileInput.value = ''; return; }
      try { pendingImage = await compressImage(file); const preview = document.getElementById('upload-preview'); preview.src = pendingImage; preview.style.display = 'block'; toast('Imagem adicionada.'); }
      catch (error) { toast(error.message, 'error'); }
      return;
    }
    const statusSelect = event.target.closest('[data-status-object]');
    if (statusSelect) {
      const objects = getObjects(); const object = objects.find(o => o.id === statusSelect.dataset.statusObject);
      if (object) { object.status = statusSelect.value; writeJSON(KEYS.objects, objects); toast('Status atualizado.'); }
    }
  });

  window.addEventListener('hashchange', () => { if (getRoute().name !== 'register') clearPendingImage(); render(); });
  if (!location.hash) history.replaceState(null, '', `${location.pathname}${location.search}#/`);
  // Initialize sample content on first visit only.
  if (!localStorage.getItem(KEYS.objects)) seedObjects();
  if (!localStorage.getItem(KEYS.requests)) writeJSON(KEYS.requests, []);
  render();
})();
