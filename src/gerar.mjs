// Monta index.html e projetos/*.html. Uso: node src/gerar.mjs
import fs from 'node:fs';
import { projetos, categorias, outros, competencias, ferramentas, trajetoria } from './projetos.mjs';
import { fluxos, dim } from './fluxos.mjs';
import { createHash } from 'node:crypto';

const SITE = 'https://gustavobieda.github.io/Portfolio/';
const ZAP = 'https://wa.me/5541996451367', LINKEDIN = 'https://linkedin.com/in/gustavo-bieda', GITHUB = 'https://github.com/GustavoBieda';
const ICONES = JSON.parse(fs.readFileSync(new URL('./icones.json', import.meta.url), 'utf8')); // Font Awesome Free 6.5.1, CC BY 4.0
const ic = (n) => { if (!ICONES[n]) throw new Error(`ícone ausente: ${n}`); return `<svg class="ic" viewBox="0 0 ${ICONES[n][0]} 512" aria-hidden="true"><path d="${ICONES[n][1]}"/></svg>`; };
const porSlug = Object.fromEntries(projetos.map((p) => [p.slug, p]));
const usam = (nomes) => projetos.filter((p) => p.stack.some((s) => nomes.includes(s)));
const plural = (n) => `${n} projeto${n === 1 ? '' : 's'}`;
const SECOES = [['hero', 'Início'], ['about', 'About'], ['skills', 'Skills'], ['projects', 'Projetos'], ['tools', 'Stack'], ['certs', 'Certs'], ['contact', 'Contato']];
const TEMA = `<button class="tema" type="button" aria-label="Alternar entre tema claro e escuro"><span class="lua">${ic('moon')}</span><span class="sol">${ic('sun')}</span></button>`;

const pagina = ({ titulo, descricao, url, raiz, corpo, cabeca = '', imagem = 'assets/img/og.png', classe = '' }) => {
  const nav = SECOES.map(([id, n]) => `<a href="${raiz ? `${raiz}index.html` : ''}#${id}" data-sec="${id}"${raiz && id === 'projects' ? ' class="aqui"' : ''}>${n}</a>`).join('');
  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${titulo}</title>
<meta name="description" content="${descricao}">
<link rel="canonical" href="${SITE}${url}">
<meta property="og:type" content="website"><meta property="og:locale" content="pt_BR">
<meta property="og:title" content="${titulo}"><meta property="og:description" content="${descricao}">
<meta property="og:url" content="${SITE}${url}"><meta property="og:image" content="${SITE}${imagem}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='14' fill='%230a0a0a'/%3E%3Ctext x='32' y='43' text-anchor='middle' font-family='Arial' font-size='29' font-weight='700' fill='%239cff93'%3EGB%3C/text%3E%3C/svg%3E">
<script>try{if(localStorage.getItem('theme')==='light')document.documentElement.classList.add('light')}catch(e){}document.documentElement.classList.add('js')</script>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:ital,wght@0,400;0,500;0,600;0,700;1,400&family=JetBrains+Mono:wght@400;500;600;700&family=Space+Grotesk:wght@500;600;700&display=swap">
<link rel="stylesheet" href="${raiz}assets/site.css">
${cabeca}</head>
<body class="${classe}">
<a class="pular" href="#conteudo">Ir para o conteúdo</a>
<header class="topo"><a class="marca" href="${raiz}index.html" aria-label="Gustavo Bieda, início"><i>&gt;_</i> BIEDA<b>.SYS</b></a>
<nav id="menu" aria-label="Principal">${nav}</nav>
<button class="menu-btn" type="button" aria-label="Abrir menu" aria-expanded="false" aria-controls="menu">${ic('bars')}${ic('xmark')}</button></header>
<main id="conteudo">
${corpo}
</main>
<footer class="rodape"><div><b>© 2026 GUSTAVO_BIEDA // NEURAL_ARCHITECT_PROTOCOL</b><span><a href="${LINKEDIN}" target="_blank" rel="noopener">LinkedIn</a><a href="${GITHUB}" target="_blank" rel="noopener">GitHub</a><a href="${ZAP}" target="_blank" rel="noopener">WhatsApp</a>${TEMA}</span></div></footer>
<script src="${raiz}assets/site.js" defer></script>
</body>
</html>
`;
};
const cab = (n, legenda, titulo, texto = '', meio = '') => `<div class="cab ${meio}"><p class="olho">Section ${n} // ${legenda}</p><h2>${titulo.replace(/_/g, '_<wbr>')}</h2>${texto ? `<p class="sub">${texto}</p>` : ''}</div>`;
const contato = (n) => `<section class="secao contato" id="contact"><div class="caixa"><p class="olho">${n ? `Section ${n} // ` : ''}Conexão</p><h2>ESTABLISH<br>_CONNECTION</h2><p class="sub">Me conta como o processo funciona hoje. Eu digo o que dá para automatizar e por onde começar.</p><div class="acoes"><a class="btn cheio" href="${ZAP}" target="_blank" rel="noopener">${ic('whatsapp')}WHATSAPP</a><a class="btn" href="${LINKEDIN}" target="_blank" rel="noopener">${ic('linkedin')}LINKEDIN</a></div></div></section>`;

// ---------- desenho de fluxo (estilo n8n) ----------
function desenho(f, i, fid) {
  const id = Object.fromEntries(f.nodes.map((n) => [n.id, n]));
  const alias = Object.fromEntries(Object.entries(f.alias || {}).flatMap(([k, v]) => v.map((x) => [x, k])));
  let svg = '';
  f.connections.forEach((c, k) => {
    const s = id[c.from], t = id[c.to];
    if (!s || !t) throw new Error(`${f.name}: ligação ${c.from}>${c.to}`);
    const [sw, sh] = dim(s), [tw, th] = dim(t);
    if (c.type === 'resource') {
      const x = Math.max(s.x + 16, Math.min(s.x + sw - 16, t.x + tw / 2)), y = s.y + sh, tx = t.x + tw / 2;
      svg += `<path class="rec" d="M${x} ${y}C${x} ${y + 25} ${tx} ${t.y - 25} ${tx} ${t.y}"/><circle class="recp" cx="${x}" cy="${y}" r="3"/>`;
      return;
    }
    const x = s.x + sw, y = s.y + sh / 2, tx = t.x, ty = t.y + th / 2, d = Math.max(40, (tx - x) / 2);
    const p = `M${x} ${y}C${x + d} ${y} ${tx - d} ${ty} ${tx} ${ty}`;
    svg += `<path class="fio" d="${p}"/><circle class="dado" r="3"><animateMotion dur="2.5s" begin="-${(k * .7) % 2.5}s" repeatCount="indefinite" path="${p}"/></circle>`;
    if (c.label) svg += `<text x="${(x + tx) / 2}" y="${(y + ty) / 2 - 8}">${c.label}</text>`;
  });
  const nos = f.nodes.map((n) => {
    const [w, h] = dim(n), forma = n.shape === 'node' ? '' : ` ${n.shape}`;
    const txt = `<b>${n.label}</b>${n.sub ? `<small>${n.sub}</small>` : ''}`;
    return `<div class="fno${forma}" data-id="${alias[n.id] || n.id}" style="left:${n.x}px;top:${n.y}px;--c:${n.color}"><span class="cx" style="width:${w}px;height:${h}px">${ic(n.icon)}${n.shape === 'agent' ? `<span>${txt}</span>` : ''}</span>${n.shape === 'agent' ? '' : `<span class="rot">${txt}</span>`}</div>`;
  }).join('');
  return `<div class="fpainel" role="tabpanel" id="${fid}-${i}"${i ? ' hidden' : ''}><div class="fquadro" tabindex="0" aria-label="Diagrama: ${f.name}"><div class="ftela" data-w="${f.width}" data-h="${f.height}" style="width:${f.width}px;height:${f.height}px"><svg width="${f.width}" height="${f.height}" aria-hidden="true">${svg}</svg>${nos}</div></div>
<div class="fpe"><p class="flegenda">${f.legend.map((l) => `<span><i style="--c:${l.color}"></i>${l.label}</span>`).join('')}</p></div></div>`;
}
const fluxo = (p) => {
  const fs_ = fluxos[p.slug];
  return `<div class="fluxo"><div class="fbarra">${fs_.length > 1 ? `<div class="fabas" role="tablist">${fs_.map((f, i) => `<button role="tab" aria-selected="${!i}" aria-controls="fx-${i}">${f.name}</button>`).join('')}</div>` : `<div class="fabas"><span>${fs_[0].name}</span></div>`}<div class="fzoom"><button data-z="+" aria-label="Aproximar">${ic('plus')}</button><button data-z="-" aria-label="Afastar">${ic('minus')}</button><button data-z="0" aria-label="Encaixar na tela">${ic('expand')}</button></div></div>${fs_.map((f, i) => desenho(f, i, 'fx')).join('')}
<p class="fnota">${ic('lock')} Desenho da arquitetura. Configurações, prompts e credenciais dos nós ficam de fora.</p></div>`;
};

// ---------- início ----------
const capa = (p, raiz) => ['', '-claro'].map((t) => `<img class="${t ? 'no-claro' : 'no-escuro'}" src="${raiz}assets/img/capa-${p.slug}${t}.webp" alt="" width="640" height="360" loading="lazy">`).join('');
const no = (p) => `<a class="sub-node" href="projetos/${p.slug}.html" data-slug="${p.slug}" data-usa="${p.stack.join('|')}"><span class="nic">${ic(p.icone)}</span><span class="nt"><b>${p.nome}</b><small>${p.sub}</small></span><span class="previa" aria-hidden="true">${capa(p, '')}<em>${p.prova}</em></span></a>`;
const grupo = (g) => `<div class="grupo g-${g}"><h3 class="chip">${ic(categorias[g][1])}${categorias[g][0]}</h3><div class="nos">${projetos.filter((p) => p.cat === g).map(no).join('')}</div></div>`;
const maior = Math.max(...competencias.flatMap((c) => c[3].map((x) => usam(x[1]).length)));

fs.writeFileSync('index.html', pagina({
  titulo: 'Gustavo Bieda, IA e automação para empresas', raiz: '', url: '', classe: 'inicio',
  descricao: 'Agentes de IA, automações e produtos web em produção. Veja cada projeto rodando, com demonstrações interativas e o desenho do fluxo.',
  corpo: `<section class="hero" id="hero"><canvas id="particulas" aria-hidden="true"></canvas><div class="dentro">
<p class="status">${ic('signal')}Status: Online // Curitiba, PR</p><h1>GUSTAVO<br><span>BIEDA</span></h1>
<p class="digitando" aria-label="Head of Technology"><span data-frases="Head of Technology|AI Solutions Architect|Automation Engineer|Digital Transformation Lead">Head of Technology</span><i></i></p>
<p class="frase">Coloco inteligência artificial para trabalhar dentro da empresa: agentes que atendem, automações que publicam e os sistemas que ligam tudo isso ao dia a dia.</p>
<div class="acoes"><a class="btn cheio" href="#projects">${ic('terminal')}VER_PROJETOS</a><a class="btn" href="#about">${ic('file-lines')}SOBRE_MIM</a></div></div></section>

<section class="secao" id="about"><div class="miolo revela">${cab('01', 'Professional Summary', 'ABOUT_ME')}
<div class="sobre"><div><p class="grande">Sou <b>Head of Technology</b> na Milen.ia. Desenho a arquitetura, lidero o time técnico e também construo: agentes de <b>inteligência artificial</b>, automações e plataformas web que hoje rodam na operação de empresas de mobilidade elétrica e loteamentos.</p>
<p>Comecei perto do problema. Vendi, cuidei de funil, gerenciei tráfego e trabalhei com estoque antes de liderar tecnologia. Isso aparece nos projetos: eles partem da rotina de quem vai usar.</p>
<p>Nos projetos abaixo você vê três coisas: a demonstração rodando, o desenho do fluxo e as decisões por trás de cada um.</p></div>
<dl class="cartoes">${[['Localização', 'location-dot', 'Curitiba, PR, Brasil'], ['Cargo atual', 'briefcase', 'Head of Technology'], ['Especialidade', 'brain', 'AI Solutions Architect'], ['Disponibilidade', 'circle', 'Disponível para projetos']].map(([a, i, b]) => `<div><dt>${a}</dt><dd class="${i === 'circle' ? 'vivo' : ''}">${ic(i)}${b}</dd></div>`).join('')}</dl></div></div></section>

<section class="secao alt" id="skills"><div class="miolo revela">${cab('02', 'Competências', 'SKILL_MATRIX', 'Cada barra conta em quantos projetos deste portfólio a ferramenta está em uso.')}
<div class="matriz">${competencias.map(([nome, i, cor, itens]) => `<div class="${cor}"><h3>${ic(i)}${nome}</h3>${itens.map(([n, alvo]) => { const q = usam(alvo).length; return `<div class="barra"><p><span>${n}</span><b>${plural(q)}</b></p><div><i style="--w:${Math.round(q / maior * 100)}%"></i></div></div>`; }).join('')}</div>`).join('')}</div></div></section>

<section class="secao canvas" id="projects"><div class="revela">${cab('03', 'Operation Matrix', 'PROJECT_FLOW_CANVAS', 'Clique em qualquer nó para abrir a demonstração, o fluxo e os detalhes do projeto.', 'meio')}
<div class="board" id="board"><div class="board-topo"><span class="chip">${ic('diagram-project')}workflow: <b>portfolio_gustavo</b></span><button class="chip filtro" type="button" hidden>${ic('xmark')}<span></span></button><span class="chip ativo"><i></i>Ativo</span></div>
<svg class="fios" aria-hidden="true"></svg>
<div class="malha">${grupo('ia')}${grupo('plat')}
<div class="nucleo"><em>CORE SYSTEM</em><span class="nic">${ic('microchip')}</span><b>AI_ORCHESTRATOR</b><small>Hub central dos ${projetos.length} projetos e automações</small><span class="pts"><i></i><i></i><i></i></span></div>
${['saas', 'dash', 'cont'].map(grupo).join('\n')}</div></div>
<div class="extras"><p class="olho">Também construí</p><dl>${outros.map(([a, b, i]) => `<div>${ic(i)}<dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl></div></div></section>

<section class="secao alt" id="tools"><div class="miolo largo revela">${cab('04', 'Tech Stack', 'ENGINEERED_TOOLSET', 'Escolha uma ferramenta para acender, no canvas, os projetos em que ela está.')}
<div class="ferr">${ferramentas.map(([n, i, cor]) => { const q = usam([n]).length; if (!q) throw new Error(`ferramenta sem projeto: ${n}`); return `<button type="button" data-tool="${n}" style="--c:${cor}"><span>${ICONES[i] ? ic(i) : i}</span><b>${n}</b><small>${plural(q)}</small></button>`; }).join('')}</div></div></section>

<section class="secao" id="certs"><div class="miolo revela">${cab('05', 'Verified Data', 'CERTIFICATIONS')}
<div class="certs"><div><span class="nic">${ic('graduation-cap')}</span><small>2026</small><h3>Ciência da Computação</h3><p>Graduação pela Universidade Cruzeiro do Sul, concluída em 2026.</p></div>
<div><span class="nic">${ic('certificate')}</span><small>2026</small><h3>Extensão em Tech Lead, 90 horas</h3><p>Faculdade de Tecnologia Rocketseat. Arquitetura, DevOps, produto e liderança técnica.</p><a href="https://app.rocketseat.com.br/certificates/15e0ca10-3100-4273-a799-96f386dd1a79" target="_blank" rel="noopener">Verificar certificado ${ic('arrow-up-right-from-square')}</a></div></div>
<h3 class="log-t">CAREER_LOG</h3><ol class="log">${trajetoria.map(([q, a, b]) => `<li><time>${q}</time><div><b>${a}</b><p>${b}</p></div></li>`).join('')}</ol></div></section>
${contato('06')}`,
}));

// ---------- datas ----------
// "Atualizada em" muda sozinha: quando o texto, o fluxo ou o código da demonstração muda, a data vira a de hoje.
const ARQ = 'src/datas.json', datas = fs.existsSync(ARQ) ? JSON.parse(fs.readFileSync(ARQ, 'utf8')) : {};
const hoje = new Date().toLocaleDateString('sv-SE');
for (const p of projetos) {
  const js = fs.readdirSync('assets/demos').filter((f) => f === `${p.demo}.js` || f.startsWith(`${p.demo}-`)).sort().map((f) => fs.readFileSync(`assets/demos/${f}`, 'utf8').replace(/\r/g, ''));
  const marca = createHash('sha1').update(JSON.stringify([p, fluxos[p.slug], js])).digest('hex').slice(0, 12);
  if (datas[p.slug]?.marca !== marca) datas[p.slug] = { marca, em: hoje };
}
for (const k of Object.keys(datas)) if (!porSlug[k]) delete datas[k];
fs.writeFileSync(ARQ, `${JSON.stringify(datas, null, 1)}\n`);
const MES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const extenso = (d) => { const [a, m, dia] = d.split('-'); return `${dia ? `${+dia} de ` : ''}${MES[m - 1]} de ${a}`; };

// ---------- projetos ----------
fs.mkdirSync('projetos', { recursive: true });
const ordem = projetos.map((p) => p.slug);
projetos.forEach((p, i) => {
  const raiz = '../', ant = projetos[(i + ordem.length - 1) % ordem.length], prox = projetos[(i + 1) % ordem.length];
  const cabeca = `<link rel="stylesheet" href="${raiz}assets/demos/demo.css">\n` + (p.legado ? `<link rel="stylesheet" href="${raiz}assets/demos/legado.css">\n<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css">\n<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Oswald:wght@500;600;700&display=swap">\n` : '');
  const ligados = p.liga.map((s) => porSlug[s]);
  const T = (olho, t) => `<p class="olho">${olho}</p><h2>${t}</h2>`;
  fs.writeFileSync(`projetos/${p.slug}.html`, pagina({
    titulo: `${p.nome}, por Gustavo Bieda`, descricao: p.resumo, url: `projetos/${p.slug}.html`, raiz, cabeca, classe: `caso g-${p.cat}`,
    corpo: `<div class="wrap caso-topo"><a class="volta" href="${raiz}index.html#projects">${ic('arrow-left')}PROJECT_FLOW_CANVAS</a>
<aside class="demo-nota">${ic('circle-info')}<p><b>Isto é uma demonstração.</b> O projeto real é bem mais complexo. Aqui fica só uma apresentação de como ele funciona.</p><dl><div><dt>Projeto criado em</dt><dd><time datetime="${p.criado}">${extenso(p.criado)}</time></dd></div><div><dt>Demonstração atualizada em</dt><dd><time datetime="${datas[p.slug].em}">${extenso(datas[p.slug].em)}</time></dd></div></dl></aside>
<div class="tit"><span class="nic">${ic(p.icone)}</span><div><p class="olho">${categorias[p.cat][0]}</p><h1>${p.titulo}</h1></div></div><p class="lead">${p.resumo}</p>
<dl class="ficha"><div><dt>Para</dt><dd>${p.cliente}</dd></div><div><dt>Meu papel</dt><dd>${p.papel}</dd></div><div><dt>Situação</dt><dd>${p.situacao}</dd></div><div><dt>Resultado</dt><dd>${p.prova}</dd></div></dl></div>
<section class="wrap bloco" id="demo">${T('Demonstração interativa', 'LIVE_DEMO')}<div class="demo" data-demo="${p.demo}" data-raiz="${raiz}"><noscript>A demonstração precisa de JavaScript.</noscript></div><p class="aviso">${p.aviso}</p></section>
<section class="wrap bloco duas"><div>${T('Por que existe', 'O problema')}<div class="prosa">${p.problema.map((x) => `<p>${x}</p>`).join('')}</div></div><div>${T('A ideia', 'A solução')}<div class="prosa"><p>${p.ideia}</p></div></div></section>
<section class="wrap bloco" id="workflow">${T('Visão da arquitetura', 'WORKFLOW')}<div class="prosa"><p>${p.fluxoTexto}</p></div>${fluxo(p)}</section>
<section class="wrap bloco">${T('Passo a passo', 'Como foi montado')}<ol class="etapas">${p.montagem.map(([a, b]) => `<li><h3>${a}</h3><p>${b}</p></li>`).join('')}</ol></section>
<section class="wrap bloco">${T('Por dentro', 'O que tem nele')}<div class="modulos">${p.modulos.map(([a, b, c]) => `<div>${ic(a)}<h3>${b}</h3><p>${c}</p></div>`).join('')}</div></section>
<section class="wrap bloco">${T('Escolhas', 'Decisões que fizeram diferença')}<div class="decisoes">${p.decisoes.map(([a, b]) => `<div><h3>${a}</h3><p>${b}</p></div>`).join('')}</div>${p.numeros.length ? `<div class="numeros">${p.numeros.map(([a, b]) => `<div><b>${a}</b><span>${b}</span></div>`).join('')}</div>` : ''}</section>
<section class="wrap bloco">${T('Ferramentas', 'Feito com')}<div class="tags">${p.stack.map((x) => `<span>${x}</span>`).join('')}</div>${p.link ? `<p class="fora"><a class="btn" href="${p.link[1]}" target="_blank" rel="noopener">${ic('arrow-up-right-from-square')}${p.link[0]}</a></p>` : ''}</section>
<section class="wrap bloco">${T('Continue', 'Projetos ligados a este')}<div class="ligados">${ligados.map((l) => `<a class="g-${l.cat}" href="${l.slug}.html">${capa(l, raiz)}<span><b>${l.nome}</b><small>${l.prova}</small></span></a>`).join('')}</div>
<p class="vizinhos"><a href="${ant.slug}.html">${ic('arrow-left')}${ant.nome}</a><a href="${prox.slug}.html">${prox.nome}${ic('arrow-right')}</a></p></section>
${contato('')}
<script type="module">import demo from '${raiz}assets/demos/${p.demo}.js'; demo(document.querySelector('[data-demo]'));</script>`,
  }));
});

fs.writeFileSync('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${['', ...ordem.map((s) => `projetos/${s}.html`)].map((u) => `<url><loc>${SITE}${u}</loc></url>`).join('\n')}\n</urlset>\n`);
console.log('ok:', 1 + ordem.length, 'páginas; maior barra:', maior);
