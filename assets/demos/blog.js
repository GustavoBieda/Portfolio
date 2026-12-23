import { $, $$, etapa, roteiro } from './base.js';

// Artigos reais, no ar no site da Hitech-e.
const POSTS = [
  { s: 'inteligencia-artificial-frotas-eletricas', t: 'Integração de Inteligência Artificial e Conectividade em Gestão de Frotas Elétricas', d: '10/12/2026' },
  { s: 'marco-regulatorio-eletromobilidade', t: 'Marco Regulatório e Necessidade de Legislação Específica para Eletromobilidade Nacional', d: '11/12/2026' },
  { s: 'projecao-veiculos-eletrificados-brasil', t: 'Projeção de 1 Milhão de Veículos Eletrificados no Brasil até 2027 e 2030', d: '14/12/2026' },
  { s: 'expansao-infraestrutura-recarga-mobilidade', t: 'Expansão da Infraestrutura de Recarga Urbana e Rodoviária como Fator Crítico de Mobilidade', d: '08/12/2026' },
];
const SECOES = ['Cenário atual da eletromobilidade', 'Redução de custos e retorno', 'Infraestrutura, legislação e incentivos', 'Tendências em logística', 'Comentário do especialista', 'Conclusão'];
const PASSOS = [['pau', 'Pega a próxima pauta da planilha'], ['pes', 'Pesquisa fontes na web'], ['red', 'Escreve o artigo em HTML'], ['seo', 'Gera endereço, descrição e palavra-chave'], ['cap', 'Cria e recorta a capa'], ['pub', 'Publica no site pela API']];

export default function (el) {
  const p = el.dataset.raiz, URL = 'https://hitech-e.com.br/blog/';
  el.innerHTML = `
    <div class="blg"><div class="blg-lado"><h4>Execução de hoje, 11h30</h4><ol class="blg-passos">${PASSOS.map(([, t]) => `<li>${t}</li>`).join('')}</ol>
      <h4>Artigos no ar</h4><div class="blg-lista">${POSTS.map((x, i) => `<button data-p="${i}"><img src="${p}assets/img/blog-${x.s}.webp" alt="" width="96" height="54"><span>${x.t}<small>${x.d}</small></span></button>`).join('')}</div></div>
      <div class="janela"><div class="janela-topo"><i></i><i></i><i></i><span></span></div><article class="blg-art"><img alt="" width="900" height="420"><h3></h3><p class="blg-data"></p><div class="blg-sec">${SECOES.map((s, i) => `<div><b>${s}</b>${'<i></i>'.repeat(3)}<i style="width:${45 + i * 7}%"></i></div>`).join('')}</div><a class="btn cheio" target="_blank" rel="noopener">Ler o artigo publicado</a></article></div></div>`;
  const li = $$(el, '.blg-passos li'), art = $(el, '.blg-art');
  const abrir = (i) => {
    const x = POSTS[i]; $(art, 'img').src = `${p}assets/img/blog-${x.s}.webp`; $(art, 'img').alt = `Capa gerada por IA: ${x.t}`; $(art, 'h3').textContent = x.t; $(art, '.blg-data').textContent = `Publicado em ${x.d}`;
    $(art, 'a').href = URL + x.s; $(el, '.janela-topo span').textContent = `hitech-e.com.br/blog/${x.s}`; $$(el, '[data-p]').forEach((b, k) => b.setAttribute('aria-pressed', k === i));
  };
  const partes = { cap: () => $(art, 'img'), red: () => $(art, '.blg-sec'), seo: () => $(el, '.janela-topo span'), pub: () => $(art, 'a'), pau: () => $(art, 'h3') };
  const r = roteiro(el, async (pausa) => {
    abrir(0); li.forEach((x) => { x.className = ''; }); Object.values(partes).forEach((f) => f().classList.add('falta'));
    for (let i = 0; i < PASSOS.length; i++) { const k = PASSOS[i][0]; li[i].className = 'agora'; etapa(k); await pausa(1050); partes[k]?.().classList.remove('falta'); li[i].className = 'feito'; }
    etapa();
  });
  el.addEventListener('click', (e) => { const b = e.target.closest('[data-p]'); if (!b) return; r.parar(); etapa(); li.forEach((x) => { x.className = 'feito'; }); $$(el, '.falta').forEach((x) => x.classList.remove('falta')); abrir(+b.dataset.p); });
  r.iniciar();
}
