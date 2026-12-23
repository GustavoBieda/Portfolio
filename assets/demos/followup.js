// Esteira de follow-up: as mesmas regras do fluxo, simuladas numa semana. Tudo é recalculado a partir dos eventos.
import { $, $$, calmo, etapa, visivel } from './base.js';
const H = 3600e3, TOTAL = 134, TOQUES = [5, 18, 25];
const INI = (() => { const d = new Date(); d.setHours(9, 0, 0, 0); while (d.getDay() !== 4) d.setDate(d.getDate() - 1); return +d; })(); // quinta, 9h
const data = (h) => new Date(INI + h * H);
const util = (h) => { const d = data(h); if (d.getHours() >= 19) { d.setDate(d.getDate() + 1); d.setHours(8, 0, 0, 0); } else if (d.getHours() < 8) d.setHours(8, 0, 0, 0); while (d.getDay() % 6 === 0) { d.setDate(d.getDate() + 1); d.setHours(8, 0, 0, 0); } return (d - INI) / H; };
const quando = (h) => { const d = data(h); return `${d.toLocaleString('pt-BR', { weekday: 'short' }).replace('.', '')} ${d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`; };
const LEADS = [{ n: 'Marina', q: 'Pediu preço e sumiu', t: 0 }, { n: 'Otávio', q: 'Queria alugar, não mandou o CNPJ', t: 6 }, { n: 'Renata', q: 'Ficou de falar com o sócio', t: 9.5, ex: [[28, 'lead']] }, { n: 'Caio', q: 'Pediu catálogo de madrugada', t: 14.5, ex: [[26, 'gente']] }];
const TEXTO = ['Oi, {n}! Ficou alguma dúvida sobre o que te mandei?', '{n}, separei a informação que você pediu. Quer que eu continue?', '{n}, vou encerrar por aqui para não incomodar. Se precisar, é só chamar.'];

export default function (el) {
  LEADS.forEach((l) => { l.ev = [...(l.ex || [])]; });
  let agora = 1, toca = !calmo, sel = 0, ant = '';
  const simula = (l, ate = 999) => {
    const r = [{ t: l.t, k: 'lead', x: l.q }], extra = l.ev.filter((e) => e[0] <= ate).sort((a, b) => a[0] - b[0]); let ult = l.t, n = 0;
    for (;;) {
      const bruto = ult + (n < 3 ? TOQUES[n] : 24), due = util(bruto), e = extra[0];
      if (e && e[0] <= due) { extra.shift(); if (e[1] === 'gente') { r.push({ t: e[0], k: 'gente', x: 'Vendedor assumiu. A esteira não toca mais neste lead.' }); break; } r.push({ t: e[0], k: 'lead', x: 'Respondeu. A contagem volta ao começo.' }); ult = e[0]; n = 0; continue; }
      if (due > TOTAL + 60) break;
      if (n === 3) { r.push({ t: due, k: 'perda', x: 'Sem resposta. Negociação encerrada com o motivo no CRM.' }); break; }
      r.push({ t: due, k: 'toque', n: n + 1, x: TEXTO[n].replace('{n}', l.n), adiou: due - bruto > .05 ? `Venceu ${quando(bruto)} e esperou o horário comercial.` : `Depois de ${TOQUES[n]} h de silêncio.` }); ult = due; n++;
    }
    return r;
  };
  const sombra = []; for (let h = 0; h < TOTAL; h++) { const d = data(h); if (d.getHours() >= 19 || d.getHours() < 8 || d.getDay() % 6 === 0) { const u = sombra.at(-1); if (u && u[1] === h) u[1]++; else sombra.push([h, h + 1]); } }
  const dias = []; for (let h = 0; h < TOTAL; h++) if (data(h).getHours() === 0) dias.push(h);
  const fundo = sombra.map(([a, b]) => `<i class="off" style="left:${a / TOTAL * 100}%;width:${(b - a) / TOTAL * 100}%"></i>`).join('');
  el.innerHTML = `<div class="d-barra"><div class="fu-hora"><b></b><span></span></div><div class="fu-ctl"><button class="pbt cheio" data-play></button><button class="d-link" data-zera>Recomeçar</button></div></div>
    <input class="fu-tempo" type="range" min="0" max="${TOTAL}" step=".25" aria-label="Momento da semana">
    <div class="fu-dias">${[0, ...dias].map((h, i, a) => ((a[i + 1] ?? TOTAL) - h > 12 ? `<span style="left:${h / TOTAL * 100}%">${data(h).toLocaleString('pt-BR', { weekday: 'short' }).replace('.', '')}</span>` : '')).join('')}</div>
    <div class="fu-lista">${LEADS.map((l, i) => `<div class="fu-lead" data-l="${i}"><button class="fu-nome"><b>${l.n}</b><span></span></button><div class="fu-trilho">${fundo}<div></div></div><div class="fu-ac"><button class="pbt" data-ev="lead">Respondeu</button><button class="pbt" data-ev="gente">Vendedor assume</button></div></div>`).join('')}</div>
    <p class="fu-leg"><span><i class="k-lead"></i>mensagem do lead</span><span><i class="k-toque"></i>toque enviado</span><span><i class="k-toque prev"></i>toque previsto</span><span><i class="off"></i>fora do horário comercial</span></p>
    <div class="pcx fu-det" aria-live="polite"></div>`;
  const vis = visivel(el);
  const pintar = () => {
    $(el, '.fu-hora b').textContent = quando(agora).replace(/^./, (c) => c.toUpperCase()); $(el, '.fu-tempo').value = agora; $(el, '[data-play]').textContent = toca ? 'Pausar' : agora >= TOTAL ? 'Ver de novo' : 'Continuar';
    const fora = sombra.some(([a, b]) => agora >= a && agora < b); $(el, '.fu-hora span').textContent = fora ? 'Fora do horário: nada é enviado' : 'Horário comercial';
    LEADS.forEach((l, i) => {
      const r = simula(l, agora), row = $(el, `[data-l="${i}"]`), feitos = r.filter((e) => e.t <= agora), u = feitos.at(-1), prox = r.find((e) => e.t > agora), fim = u && (u.k === 'gente' || u.k === 'perda');
      $(row, '.fu-nome span').textContent = !u ? 'Ainda não chegou' : u.k === 'gente' ? 'Com o vendedor' : u.k === 'perda' ? 'Encerrado' : u.k === 'lead' ? 'Esperando resposta' : `${u.n}º toque enviado`;
      $(row, '.fu-trilho div').innerHTML = r.filter((e) => e.t <= TOTAL && (e.t <= agora || (u && !fim && e.k !== 'lead' && e.k !== 'gente'))).map((e) => `<i class="ev k-${e.k}${e.t > agora ? ' prev' : ''}" style="left:${e.t / TOTAL * 100}%" title="${quando(e.t)}">${e.n || ''}</i>`).join('') + `<u style="left:${agora / TOTAL * 100}%"></u>`;
      $$(row, '[data-ev]').forEach((b) => { b.disabled = !u || fim || agora >= TOTAL; }); row.classList.toggle('sel', i === sel);
      if (i === sel) $(el, '.fu-det').innerHTML = `<header><h4>O que aconteceu com ${l.n}</h4></header><ol class="plin">${feitos.map((e) => `<li><time>${quando(e.t)}</time><div>${e.x}${e.adiou ? `<small>${e.adiou}</small>` : ''}</div></li>`).join('') || '<li><time></time><div>Ainda não entrou em contato.</div></li>'}${prox && u && !fim && prox.k !== 'lead' && prox.k !== 'gente' ? `<li class="prev"><time>${quando(prox.t)}</time><div>Próximo passo: ${prox.k === 'perda' ? 'encerrar a negociação' : `${prox.n}º toque`}, se não houver resposta.</div></li>` : ''}</ol>`;
    });
    const perto = LEADS.flatMap((l) => simula(l, agora)).filter((e) => e.t <= agora && agora - e.t < 2.2).at(-1), ids = !perto ? (fora ? ['ver', 'hor'] : ['ver']) : perto.k === 'toque' ? ['ver', `env${perto.n}`] : perto.k === 'lead' ? ['resp'] : ['ver']; if (ids + '' !== ant) { ant = ids + ''; etapa(...ids); }
  };
  el.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return; const row = b.closest('[data-l]'); if (row) sel = +row.dataset.l;
    if ('play' in b.dataset) { if (agora >= TOTAL) agora = 1; toca = !toca || agora === 1; } else if ('zera' in b.dataset) { LEADS.forEach((l) => { l.ev = [...(l.ex || [])]; }); agora = 1; toca = !calmo; } else if (b.dataset.ev) { const l = LEADS[sel]; l.ev = l.ev.filter((x) => x[0] < agora); l.ev.push([agora, b.dataset.ev]); }
    pintar();
  });
  $(el, '.fu-tempo').addEventListener('input', (e) => { agora = +e.target.value; toca = false; pintar(); });
  setInterval(() => { if (!toca || !vis.ok || document.hidden) return; agora = Math.min(TOTAL, agora + .25); if (agora >= TOTAL) toca = false; pintar(); }, 70);
  pintar();
}
