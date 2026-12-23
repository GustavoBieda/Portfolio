import { $, $$, etapa, reais, roteiro } from './base.js';

// Loteamento fictício. A conta é a mesma do portal: parcela fixa pela Tabela Price.
const COND = { entradaMin: 20, prazoMax: 120, taxa: .8 };
const FLUXO = ['Reserva', 'Documentos', 'Proposta enviada', 'Proposta aceita', 'Análise jurídica', 'Contrato emitido', 'Contrato assinado', 'Entrada paga'];
const price = (pv, taxa, n) => { const i = taxa / 100; return pv <= 0 ? 0 : (pv * i) / (1 - (1 + i) ** -n); };
let semente = 7;
const acaso = () => (semente = (semente * 16807) % 2147483647) / 2147483647;
const LOTES = [];
[...'ABCDEFGH'].forEach((q, k) => {
  const x = 34 + (k % 4) * 214, y = 30 + Math.floor(k / 4) * 214;
  for (let n = 0; n < 12; n++) {
    const col = n % 2, lin = Math.floor(n / 2), area = 240 + Math.round(acaso() * 12) * 10, s = acaso();
    LOTES.push({ id: `${q}${n + 1}`, x: x + col * 86, y: y + lin * 28, area, valor: Math.round(area * (610 + (k % 4) * 25) / 100) * 100, st: s < .4 ? 'vendido' : s < .53 ? 'reservado' : 'disponivel' });
  }
});
const NOME = { disponivel: 'Disponível', reservado: 'Reservado', vendido: 'Vendido' };

export default function (el) {
  el.innerHTML = `
    <div class="d-barra"><div class="d-abas" role="group" aria-label="Filtrar lotes"><button data-f="">Todos</button>${Object.entries(NOME).map(([k, v]) => `<button data-f="${k}"><i class="st ${k}"></i>${v}</button>`).join('')}</div><p class="d-dica">Clique num lote disponível</p></div>
    <div class="lot"><div class="lot-mapa"><svg viewBox="0 0 900 460" role="group" aria-label="Mapa de lotes">
      <rect x="0" y="206" width="900" height="30" class="via"/>${[214, 428, 642].map((x) => `<rect x="${x + 2}" y="0" width="28" height="460" class="via"/>`).join('')}<text x="450" y="226" text-anchor="middle" class="nome-via">Alameda das Araucárias</text>
      ${LOTES.map((l) => `<g class="lote ${l.st}" data-l="${l.id}" ${l.st === 'disponivel' ? 'tabindex="0" role="button"' : ''} aria-label="Lote ${l.id}, ${NOME[l.st]}"><rect x="${l.x}" y="${l.y}" width="83" height="25" rx="3"/><text x="${l.x + 41}" y="${l.y + 17}" text-anchor="middle">${l.id}</text></g>`).join('')}</svg></div>
      <div class="lot-lado"><div class="lot-tit"><b></b><span></span></div><strong class="lot-valor"></strong>
        <label>Entrada <output data-o="ent"></output><input type="range" data-i="ent" min="${COND.entradaMin}" max="80" step="5" value="30"></label>
        <label>Prazo <output data-o="pra"></output><input type="range" data-i="pra" min="12" max="${COND.prazoMax}" step="12" value="60"></label>
        <div class="lot-parc"><span>Parcela fixa</span><b></b></div><button class="btn cheio" data-res>Reservar lote</button>
        <ol class="lot-fluxo" hidden>${FLUXO.map((f) => `<li>${f}</li>`).join('')}</ol></div></div>`;
  const ent = $(el, '[data-i=ent]'), pra = $(el, '[data-i=pra]'), fluxo = $(el, '.lot-fluxo'), botao = $(el, '[data-res]');
  let sel;
  const conta = () => {
    const e = sel.valor * ent.value / 100;
    $(el, '[data-o=ent]').textContent = `${ent.value}% · ${reais(e)}`; $(el, '[data-o=pra]').textContent = `${pra.value} meses`;
    $(el, '.lot-parc b').textContent = reais(price(sel.valor - e, COND.taxa, +pra.value), 2);
  };
  const no = (id) => $(el, `[data-l="${id}"]`);
  const escolher = (l) => {
    r.parar(); if (sel) no(sel.id).classList.remove('sel'); sel = l; no(l.id).classList.add('sel');
    $(el, '.lot-tit b').textContent = `Lote ${l.id}`; $(el, '.lot-tit span').textContent = `${l.area} m² · quadra ${l.id[0]}`;
    $(el, '.lot-valor').textContent = reais(l.valor); fluxo.hidden = true; botao.hidden = false; conta(); etapa('mapa', 'sim');
  };
  const pinta = (l, st) => { l.st = st; no(l.id).setAttribute('class', `lote ${st} sel`); };
  const r = roteiro(el, async (pausa) => {
    const l = sel; pinta(l, 'reservado'); botao.hidden = true; fluxo.hidden = false;
    const li = $$(fluxo, 'li'); li.forEach((x) => { x.className = ''; });
    const luz = ['res', 'apr', 'pro', 'pro', 'pro', 'pro', 'pro', 'ven'];
    for (let i = 0; i < 8; i++) { li[i].className = 'agora'; etapa(luz[i], ...(i ? ['mail'] : [])); await pausa(950); li[i].className = 'feito'; }
    pinta(l, 'vendido'); etapa();
  });
  el.addEventListener('input', () => { conta(); etapa('sim'); });
  const clicou = (alvo) => { const g = alvo.closest?.('[data-l]'); if (!g) return; const l = LOTES.find((x) => x.id === g.dataset.l); if (l.st === 'disponivel') escolher(l); };
  el.addEventListener('click', (e) => {
    clicou(e.target);
    if (e.target.closest('[data-res]')) r.iniciar();
    const f = e.target.closest('[data-f]'); if (!f) return;
    $$(el, '[data-f]').forEach((b) => b.setAttribute('aria-pressed', b === f)); $(el, 'svg').dataset.filtro = f.dataset.f;
  });
  el.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && e.target.closest('[data-l]')) { e.preventDefault(); clicou(e.target); } });
  $(el, '[data-f=""]').setAttribute('aria-pressed', true);
  escolher(LOTES.find((l) => l.st === 'disponivel' && l.id[0] === 'C'));
}
