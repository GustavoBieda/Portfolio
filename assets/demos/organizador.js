// Entrada rápida em português: uma frase vira tarefa com data, hora, duração, projeto e prioridade. Sem IA.
import { $, $$, etapa } from './base.js';
const SEM = ['domingo', 'segunda', 'terca', 'quarta', 'quinta', 'sexta', 'sabado'], P = { baixa: 'Baixa', media: 'Média', alta: 'Alta', urgente: 'Urgente' };
const raso = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const dia0 = (n = 0) => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + n); return d; };
const dif = (d) => Math.round((d - dia0()) / 864e5), hm = (h) => `${String(Math.floor(h)).padStart(2, '0')}:${String(Math.round(h % 1 * 60)).padStart(2, '0')}`;
export function ler(frase) {
  const r = { d: null, h: null, dur: null, proj: null, pri: null, tags: [], partes: [] };
  const pega = (re, tipo, f) => { let m; const alvo = raso(frase); re.lastIndex = 0; while ((m = re.exec(alvo))) { const a = m.index + (m[0].length - m[0].trimStart().length), b = m.index + m[0].trimEnd().length; if (r.partes.some((p) => a < p[1] && b > p[0])) continue; if (f(m) !== false) r.partes.push([a, b, tipo]); if (!re.global) break; } };
  pega(/(?:^|\s)#([\w-]+)/, 'proj', (m) => { r.proj = m[1]; }); pega(/(?:^|\s)!(baixa|media|alta|urgente)\b/, 'pri', (m) => { r.pri = m[1]; }); pega(/(?:^|\s)@([\w-]+)/g, 'tag', (m) => { r.tags.push(m[1]); });
  pega(/(?:^|\s)(?:por|durante) (\d{1,2})(?:h(\d{2})?| ?horas?| ?min(?:utos)?)(?!\w)/, 'dur', (m) => { r.dur = /min/.test(m[0]) ? m[1] / 60 : +m[1] + (m[2] || 0) / 60; });
  pega(/(?:^|\s)(?:as |a partir das )?([01]?\d|2[0-3])(?:h([0-5]\d)?|:([0-5]\d))(?!\w)/, 'hora', (m) => { r.h = +m[1] + (m[2] || m[3] || 0) / 60; }); pega(/(?:^|\s)(?:ao )?meio[- ]dia\b/, 'hora', () => { if (r.h !== null) return false; r.h = 12; });
  const data = (d) => { if (r.d) return false; r.d = d; };
  pega(/(?:^|\s)depois de amanha\b/, 'data', () => data(dia0(2))); pega(/(?:^|\s)amanha\b/, 'data', () => data(dia0(1))); pega(/(?:^|\s)hoje\b/, 'data', () => data(dia0())); pega(/(?:^|\s)(?:em|daqui a) (\d{1,2}) dias\b/, 'data', (m) => data(dia0(+m[1])));
  pega(/(?:^|\s)(?:dia )?([0-3]?\d)\/([01]?\d)(?!\d)/, 'data', (m) => { const d = dia0(), a = new Date(d.getFullYear(), m[2] - 1, +m[1]); if (a.getMonth() !== m[2] - 1 || a.getDate() !== +m[1]) return false; if (a < d) a.setFullYear(a.getFullYear() + 1); return data(a); });
  pega(/(?:^|\s)(?:na |no |proxim[ao] )?(domingo|segunda|terca|quarta|quinta|sexta|sabado)(?:-feira)?\b/, 'data', (m) => data(dia0((SEM.indexOf(m[1]) - new Date().getDay() + 7) % 7 || 7)));
  if (r.h !== null && !r.d) r.d = dia0();
  r.partes.sort((a, b) => a[0] - b[0]); let t = '', i = 0; r.partes.forEach(([a, b]) => { t += frase.slice(i, a); i = b; }); r.titulo = (t + frase.slice(i)).replace(/\s+/g, ' ').trim(); return r;
}
export default function (el) {
  const EX = ['Revisar roteiro amanhã 18h por 2h #canal !alta', 'Ligar para o contador sexta 14:30 @financeiro', 'Enviar proposta em 3 dias #milenia !urgente', 'Comprar cabo da câmera'];
  let itens = [], dia = 0, id = 9;
  const base = () => [{ id: 1, t: 'Reunião de equipe', d: dia0(), h: 9, dur: 1, reu: 1 }, { id: 2, t: 'Alinhamento comercial', d: dia0(), h: 14, dur: 1.5, reu: 1 }, { id: 3, t: 'Apresentação de resultados', d: dia0(1), h: 10, dur: 1, reu: 1 }, { id: 4, t: 'Conferir relatório semanal', d: dia0(), h: null, dur: 1, proj: 'milenia', pri: 'alta' }, { id: 5, t: 'Gravar narração', d: null, h: null, dur: 1.5, proj: 'canal' }]; itens = base();
  el.innerHTML = `<form class="og-e"><label for="og-i">O que precisa fazer?</label><div class="og-c"><div class="og-m" aria-hidden="true"></div><input id="og-i" autocomplete="off" spellcheck="false" value="${EX[0]}"></div><button class="pbt cheio">Adicionar</button></form><div class="og-r" aria-live="polite"></div><div class="og-x"><span>Tente:</span>${EX.slice(1).map((e) => `<button>${e}</button>`).join('')}</div><div class="og-g"><section><div class="d-abas og-d"></div><div class="og-h"></div></section><section class="pcx og-s"></section></div>`;
  const inp = $(el, 'input'), esc = (s) => s.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  const nomeDia = (d) => { const n = dif(d); return n === 0 ? 'Hoje' : n === 1 ? 'Amanhã' : d.toLocaleDateString('pt-BR', { weekday: 'short', day: 'numeric', month: n > 6 ? 'short' : undefined }).replace(/\./g, ''); };
  const prever = () => {
    const f = inp.value, r = ler(f); let h = '', i = 0; r.partes.forEach(([a, b, t]) => { h += `${esc(f.slice(i, a))}<mark class="${t}">${esc(f.slice(a, b))}</mark>`; i = b; }); $(el, '.og-m').innerHTML = h + esc(f.slice(i)); $(el, '.og-m').scrollLeft = inp.scrollLeft;
    $(el, '.og-r').innerHTML = [['Tarefa', r.titulo], ['Quando', r.d ? nomeDia(r.d) + (r.h !== null ? `, ${hm(r.h)}` : '') : f.trim() ? 'Sem data: vai para a entrada' : ''], ['Duração', r.dur ? (r.dur < 1 ? `${Math.round(r.dur * 60)} min` : `${String(r.dur).replace('.', ',')} h`) : ''], ['Projeto', r.proj], ['Prioridade', P[r.pri]], ['Etiqueta', r.tags.join(', ')]].filter((x) => x[1]).map(([a, b]) => `<span><small>${a}</small><b>${esc(b)}</b></span>`).join(''); etapa('tec', 'ent'); return r;
  };
  const livre = (n, dur) => { const l = itens.filter((x) => x.d && dif(x.d) === n && x.h !== null).sort((a, b) => a.h - b.h); let h = 8; for (const x of l) { if (x.h - h >= dur) return h; h = Math.max(h, x.h + x.dur); } return h + dur <= 20 ? h : null; };
  const pintar = () => {
    $(el, '.og-d').innerHTML = [0, 1, 2, 3, 4, 5, 6].map((n) => { const q = itens.filter((x) => x.d && dif(x.d) === n).length; return `<button data-d="${n}" aria-pressed="${n === dia}">${nomeDia(dia0(n)).replace(',', '')}${q ? `<i>${q}</i>` : ''}</button>`; }).join('');
    const l = itens.filter((x) => x.d && dif(x.d) === dia && x.h !== null).sort((a, b) => a.h - b.h), ocup = l.reduce((s, x) => s + x.dur, 0), ini = Math.min(8, ...l.map((x) => Math.floor(x.h))), fim = Math.max(20, ...l.map((x) => Math.ceil(x.h + x.dur)));
    const px = 34; $(el, '.og-h').innerHTML = `<div style="height:${(fim - ini) * px}px">${Array.from({ length: fim - ini }, (_, i) => `<span style="top:${i * px}px">${hm((ini + i) % 24)}</span>`).join('')}${l.map((x) => { const j = l.some((y) => y !== x && y.h < x.h + x.dur && y.h + y.dur > x.h), ord = j ? l.filter((y) => y.h < x.h + x.dur && y.h + y.dur > x.h).indexOf(x) % 2 : 0; return `<div class="${x.reu ? 'reu' : x.pri || 'tar'}" style="top:${(x.h - ini) * px + 1}px;height:${Math.max(24, x.dur * px - 2)}px;${j ? `width:calc(50% - 30px);left:${ord ? 'calc(50% + 26px)' : '54px'}` : ''}" title="${esc(x.t)}"><b>${esc(x.t)}</b><small>${hm(x.h)}</small>${x.reu ? '' : `<button data-x="${x.id}" aria-label="Concluir ${esc(x.t)}">✓</button>`}</div>`; }).join('')}</div>`;
    const sem = itens.filter((x) => !x.d || (x.h === null && dif(x.d) === dia)); $(el, '.og-s').innerHTML = `<header><h4>Sem horário</h4></header>${sem.map((x) => `<div class="og-t"><div><b>${esc(x.t)}</b><small>${[x.d ? nomeDia(x.d) : 'sem data', x.proj && `#${x.proj}`, P[x.pri]].filter(Boolean).join(', ')}</small></div><button class="pbt" data-en="${x.id}">Encaixar</button></div>`).join('') || '<p class="d-dica">Tudo tem hora marcada.</p>'}<p class="og-l"><b>${String(Math.max(0, 12 - ocup)).replace('.', ',')} h</b> livres neste dia, das 8h às 20h.</p>`;
  };
  $(el, 'form').addEventListener('submit', (e) => { e.preventDefault(); const r = prever(); if (!r.titulo) return inp.focus(); itens.push({ id: id++, t: r.titulo, d: r.d, h: r.h, dur: r.dur || 1, proj: r.proj, pri: r.pri }); if (r.d && dif(r.d) >= 0 && dif(r.d) < 7) dia = dif(r.d); inp.value = ''; prever(); pintar(); etapa('ent', 'jun', r.h !== null ? 'cal' : 'hoj'); });
  inp.addEventListener('input', prever); inp.addEventListener('scroll', () => { $(el, '.og-m').scrollLeft = inp.scrollLeft; });
  el.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; if (b.closest('.og-x')) { inp.value = b.textContent; prever(); inp.focus(); return; } const d = b.dataset; if (d.d) dia = +d.d; else if (d.x) itens = itens.filter((x) => x.id !== +d.x); else if (d.en) { const x = itens.find((y) => y.id === +d.en); let n = dia, h; while ((h = livre(n, x.dur)) === null && n < 6) n++; if (h === null) return; x.d = dia0(n); x.h = h; dia = n; etapa('jun', 'cal'); } else return; pintar(); });
  prever(); pintar();
}
