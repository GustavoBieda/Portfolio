// Réplica navegável da plataforma de pós-venda. Dados fictícios; as regras de prazo, garantia e custo são calculadas aqui.
import { $, $$, etapa, reais, roteiro } from './base.js';

const H = 3600e3, DIA = 24 * H, AGORA = Date.now();
const ETAPAS = ['Recebido', 'Em diagnóstico', 'Aguardando peça', 'Em reparo', 'Aguardando cliente', 'Veículo liberado'];
const MOTIVOS = ['Elétrica de alta › Carregador', 'Elétrica de alta › Bateria', 'Elétrica de alta › Inversora', 'Elétrica de baixa › Painel', 'Elétrica de baixa › Multimídia', 'Mecânica › Suspensão', 'Mecânica › Freio', 'Mecânica › Porta', 'Acabamento', 'Implemento'];
const CRIT = ['Interrupção total', 'Parcial', 'Sem interrupção'], TEC = ['Rafael', 'Bruna', 'Diego'], PRACA = ['Capital', 'Interior'], PECA = ['Não precisa', 'Estoque Brasil', 'Importada'];
const CAUSAS = ['Peça importada', 'Agenda do técnico', 'Retorno do fornecedor', 'Frete', 'Diagnóstico refeito'];
const PAGA = ['Empresa', 'Fornecedor', 'Cliente'];
const CLIENTES = ['Rota Clara', 'Entregas Ipê', 'Padaria Trigal', 'Flora Íris', 'Frota Araucária', 'Água da Serra', 'Mercado Jatobá', 'Transportes Aroeira'];
const PRODUTOS = [['PRD-0412', 'Módulo do carregador embarcado', 2480], ['PRD-0987', 'Sensor de pressão do freio', 310], ['PRD-1130', 'Painel de instrumentos', 1890], ['PRD-1544', 'Amortecedor dianteiro', 420], ['PRD-1702', 'Fechadura da porta traseira', 265], ['PRD-2011', 'Chicote de baixa tensão', 590], ['PRD-2260', 'Contator da bateria', 940], ['PRD-3088', 'Compressor do ar-condicionado', 1670]];
const PLANOS = { 'Van EV 3.5': [['Geral', 24, 40], ['Motor e inversor', 36, 60], ['Bateria de tração', 48, 120]], 'Baú EV 6': [['Geral', 12, 30], ['Motor e inversor', 36, 80], ['Bateria de tração', 60, 160]], 'Urbano EV': [['Geral', 12, 20], ['Motor e inversor', 24, 40], ['Bateria de tração', 36, 80]] };
const MODELOS = Object.keys(PLANOS), PADRAO = { Capital: [4, 24, 48, 48], Interior: [4, 48, 72, 48] };
const MENU = [['Operação', [['os', 'Ordens de serviço'], ['quadro', 'Quadro por etapa'], ['nova', 'Abrir OS'], ['chassi', 'Histórico por chassi'], ['garantia', 'Garantias'], ['forn', 'Portal do fornecedor']]], ['Gestão', [['dash', 'Dashboard'], ['agente', 'Agente do WhatsApp'], ['nps', 'NPS'], ['plano', 'Plano de ação IA'], ['comite', 'Comitê semanal'], ['config', 'Metas e prazos']]]];
const ACENDE = { os: ['os'], det: ['os', 'sla', 'pec'], quadro: ['os', 'sla'], nova: ['os'], chassi: ['os', 'gar'], garantia: ['gar'], forn: ['forn'], dash: ['sla', 'rel'], agente: ['zap', 'tri'], nps: ['nps'], plano: ['rel'], comite: ['rel'], config: ['sla'] };
const TXT = {
  pt: { t: 'Pedidos de garantia', n: 'Pedido', p: 'Peça', d: 'Defeito', s: 'Situação', a: 'Aceitar', r: 'Recusar', i: 'Pedir foto', oculto: 'O fornecedor não vê cliente, custo nem número da OS.', st: { analise: 'Em análise', aceita: 'Aceita, repor peça', negada: 'Recusada', info: 'Aguardando foto', enviada: 'Peça enviada' } },
  en: { t: 'Warranty claims', n: 'Claim', p: 'Part', d: 'Failure', s: 'Status', a: 'Accept', r: 'Reject', i: 'Ask for photo', oculto: 'The supplier cannot see customer, cost or work order number.', st: { analise: 'Under review', aceita: 'Accepted, replace part', negada: 'Rejected', info: 'Waiting for photo', enviada: 'Part shipped' } },
  zh: { t: '保修申请', n: '申请', p: '零件', d: '故障', s: '状态', a: '接受', r: '拒绝', i: '要求照片', oculto: '供应商看不到客户、费用和工单号。', st: { analise: '审核中', aceita: '已接受，更换零件', negada: '已拒绝', info: '等待照片', enviada: '零件已发出' } },
};
const PEDIDOS = [['G-31', 'analise', ['Módulo do carregador', 'Charger module', '充电模块'], ['Não inicia a recarga', 'Charging does not start', '无法开始充电']], ['G-30', 'analise', ['Painel de instrumentos', 'Instrument cluster', '仪表盘'], ['Tela apaga em movimento', 'Screen goes off while driving', '行驶中屏幕熄灭']], ['G-28', 'info', ['Contator da bateria', 'Battery contactor', '电池接触器'], ['Desarma sob carga', 'Opens under load', '负载时断开']], ['G-25', 'enviada', ['Compressor do ar', 'A/C compressor', '空调压缩机'], ['Ruído e perda de frio', 'Noise and loss of cooling', '噪音且不制冷']]];
const TRIAGEM = [['cli', 'Bom dia, a van não está carregando desde ontem'], ['ia', 'Bom dia! Vou abrir seu atendimento. Me passa a placa e a quilometragem atual?'], ['cli', 'ABC1D23, está com 8.420 km'], ['ia', 'Achei o veículo: está na garantia. Aparece alguma luz no painel quando conecta o carregador?'], ['cli', 'aparece uma luz amarela de bateria'], ['ia', 'Obrigado. Abri a OS com essas informações, e a equipe técnica já recebeu.']];

let semente = 11;
const rnd = () => ((semente = (semente * 1103515245 + 12345) % 2147483648) / 2147483648);
const um = (l) => l[Math.floor(rnd() * l.length)];
const dt = (t, hora) => new Date(t).toLocaleString('pt-BR', hora ? { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' } : { day: '2-digit', month: '2-digit', year: '2-digit' });
const hr = (x) => (x >= 72 ? `${Math.round(x / 24)} dias` : `${Math.round(x)} h`);
const mediana = (l) => { const s = [...l].sort((a, b) => a - b), m = s.length >> 1; return s.length ? (s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2) : 0; };
const pct = (a, b) => (b ? Math.round(a / b * 100) : 0);
const limpo = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export default function (el) {
  semente = 11;
  const metas = structuredClone(PADRAO), letra = () => String.fromCharCode(65 + Math.floor(rnd() * 26));
  const frota = Array.from({ length: 22 }, (_, i) => { const m = MODELOS[i % 3], nf = AGORA - (60 + rnd() * 1050) * DIA; return { ch: `EV${m[0]}25${String(1007 + i * 37)}`, pl: i ? `${letra()}${letra()}${letra()}${i % 10}${letra()}${10 + i * 3}` : 'ABC1D23', m, cli: CLIENTES[i % 8], nf, kmMes: 700 + rnd() * 1500 }; });
  frota[0].nf = AGORA - 190 * DIA; frota[0].kmMes = 8420 / (190 / 30.4);
  const km = (v, t = AGORA) => Math.round((t - v.nf) / DIA / 30.4 * v.kmMes);
  const metaDe = (o) => { if (o.volta) return 0; const m = metas[o.praca]; return m[0] + m[1] + (o.peca === 2 ? 240 : o.peca ? m[2] : 0) + m[3]; };
  const fim = (o) => (o.e === 5 ? o.log.at(-1).t : Date.now());
  const pausa = (o) => o.log.reduce((s, l, i) => s + (l.e === 4 ? ((o.log[i + 1]?.t ?? fim(o)) - l.t) / H : 0), 0);
  const corridas = (o) => (fim(o) - o.log[0].t) / H, relogio = (o) => corridas(o) - pausa(o);
  const atrasou = (o) => relogio(o) > metaDe(o);
  const sit = (o) => (o.e === 5 ? (atrasou(o) ? 'Liberada com atraso' : 'Liberada no prazo') : o.e === 4 ? 'Aguardando cliente' : atrasou(o) ? 'Atrasada' : corridas(o) < 24 ? 'Aberta hoje' : 'Em andamento');
  const cor = (o) => (o.e === 4 ? 'pausa' : atrasou(o) ? 'ruim' : o.e < 5 && relogio(o) > metaDe(o) * .7 ? 'med' : 'ok');
  const custo = (o) => o.mao + o.frete + o.pecas.reduce((s, p) => s + p.v * p.q, 0), recup = (o) => o.pecas.reduce((s, p) => s + (p.paga === 1 ? p.v * p.q : 0), 0);
  const nova = (d) => ({ mao: 0, frete: 0, pecas: [], causa: null, volta: false, email: null, ...d });

  let os = Array.from({ length: 60 }, (_, i) => {
    const id = 61 + i, idade = (59 - i) * 2 + rnd() * 1.4 + .15, aberta = idade < 12 && rnd() < .8, peca = Math.floor(rnd() * 2.35), praca = PRACA[rnd() < .4 ? 1 : 0], v = Math.floor(rnd() * 22), m = PADRAO[praca], f = .35 + rnd() * .95;
    const o = nova({ id, v, motivo: MOTIVOS[Math.floor(rnd() ** 1.5 * 10)], crit: um([0, 1, 1, 2]), praca, peca, tec: um(TEC), mao: 120 + Math.round(rnd() * 14) * 40, frete: peca ? 60 + Math.round(rnd() * 9) * 20 : 0 });
    let t = AGORA - idade * DIA; const alvo = aberta ? Math.min(4, Math.floor(rnd() * 5)) : 5; o.log = [{ e: 0, t }];
    const dur = [m[0], m[1], peca === 2 ? 200 : m[2], m[3], 20];
    for (let e = 1; e <= alvo; e++) { if ((e === 2 && !peca) || (e === 4 && rnd() < .55 && alvo !== 4)) continue; t += dur[o.log.at(-1).e] * f * (.6 + rnd() * .75) * H; o.log.push({ e, t: Math.min(t, AGORA - (alvo - e + 1) * H) }); }
    o.e = o.log.at(-1).e;
    if (peca) { const p = um(PRODUTOS); o.pecas.push({ c: p[0], n: p[1], v: p[2], q: 1, orig: peca === 2 ? 'China' : 'Nacional', paga: rnd() < .55 ? 1 : rnd() < .7 ? 0 : 2 }); o.email = 'ok'; }
    if (id === 117 || id === 98) o.volta = true;
    if (atrasou(o)) o.causa = peca === 2 && rnd() < .8 ? CAUSAS[0] : CAUSAS[1 + Math.floor(rnd() ** 1.4 * 4)];
    return o;
  }).reverse();
  const notas = Array.from({ length: 34 }, (_, i) => ({ t: AGORA - i * 5.1 * DIA, n: rnd() < .62 ? 9 + Math.floor(rnd() * 2) : rnd() < .6 ? 7 + Math.floor(rnd() * 2) : 3 + Math.floor(rnd() * 4), c: CLIENTES[i % 8] }));
  const FALAS = { bom: ['Resolveram no mesmo dia', 'O retorno pelo WhatsApp foi rápido', 'Técnico explicou tudo'], neutro: ['Atendimento bom, a peça demorou'], ruim: ['Precisei cobrar o prazo', 'O defeito voltou depois de duas semanas'] };
  const pedidos = PEDIDOS.map((p) => [...p]);
  const S = { tela: 'dash', os: null, f: 'Abertas', q: '', dias: 90, lang: 'pt', meses: 0, chassi: 0, causa: '', motivo: '' };
  const novoId = () => Math.max(...os.map((o) => o.id)) + 1, acha = (id) => os.find((o) => o.id === +id);

  // ---- peças de tela ----
  const kpi = (t, v, d = '', c = '', ir = '') => `<${ir ? `button data-f="${ir}"` : 'div'} class="pk ${c}"><small>${t}</small><b>${v}</b><span>${d}</span></${ir ? 'button' : 'div'}>`;
  const barras = (l, { f = (x) => x, ir = '' } = {}) => { const mx = Math.max(1, ...l.map((x) => x[1])); return `<div class="pbar">${l.map(([n, v, ex]) => `<${ir ? `button data-${ir}="${n}"` : 'div'} title="${n}: ${f(v)}"><span>${n}</span><i><u style="width:${v / mx * 100}%"></u></i><b>${f(v)}${ex ? `<small>${ex}</small>` : ''}</b></${ir ? 'button' : 'div'}>`).join('')}</div>`; };
  const colunas = (l, f) => { const mx = Math.max(1, ...l.map((x) => x[1])); return `<div class="pcol">${l.map(([n, v]) => `<div title="${n}: ${f(v)}"><b>${f(v)}</b><i style="height:${Math.max(2, v / mx * 100)}px"></i><span>${n}</span></div>`).join('')}</div>`; };
  const caixa = (t, h, extra = '') => `<section class="pcx"><header><h4>${t}</h4>${extra}</header>${h}</section>`;
  const selo = (o) => `<em class="selo ${cor(o)}">${sit(o)}</em>`;
  const prazo = (o) => `<div class="sla ${cor(o)}"><i style="width:${o.volta ? 100 : Math.min(100, relogio(o) / metaDe(o) * 100)}%"></i></div>`;
  const cab = (t, d, x = '') => `<div class="ptop"><div><h3>${t}</h3><p>${d}</p></div>${x}</div>`;
  const opc = (l, s) => l.map((x, i) => `<option value="${i}"${i === s ? ' selected' : ''}>${x}</option>`).join('');
  const conta = (l, k) => Object.entries(l.reduce((a, o) => ((a[k(o)] = (a[k(o)] || 0) + 1), a), {})).sort((a, b) => b[1] - a[1]);
  const cobre = (v, t) => PLANOS[v.m].map(([n, mes, mil]) => { const f = new Date(v.nf); f.setMonth(f.getMonth() + mes); const k = km(v, t), dias = Math.round((f - t) / DIA), falta = mil * 1000 - k; return { n, dias, falta, fim: +f, st: dias < 0 || falta < 0 ? 'fora' : dias < 60 || falta < 1500 ? 'vence' : 'ok', porKm: falta < 0 && dias >= 0 }; });
  const ROT = { ok: 'Em garantia', vence: 'A vencer', fora: 'Fora' };

  const TELAS = {
    dash() {
      const ini = Date.now() - S.dias * DIA, abertas = os.filter((o) => o.e < 5), lib = os.filter((o) => o.e === 5 && fim(o) > ini), per = os.filter((o) => o.log[0].t > ini), atr = [...lib, ...abertas].filter((o) => atrasou(o) && o.causa);
      const causas = conta(atr, (o) => o.causa); let ac = 0;
      const pagos = PAGA.map((n, i) => [n, per.reduce((s, o) => s + o.pecas.reduce((a, p) => a + (p.paga === i ? p.v * p.q : 0), 0) + (i ? 0 : o.mao + o.frete), 0)]);
      const mes = [3, 2, 1, 0].map((k) => { const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - k); return [d.toLocaleString('pt-BR', { month: 'short' }).replace('.', ''), mediana(os.filter((o) => o.e === 5 && new Date(fim(o)).getMonth() === d.getMonth()).map(relogio))]; }).filter((x) => x[1]);
      return cab('Dashboard gerencial', 'Clique em um número ou barra para ver as ordens por trás dele.', `<div class="d-abas">${[30, 90, 120].map((d) => `<button data-dias="${d}" aria-pressed="${S.dias === d}">${d} dias</button>`).join('')}</div>`)
        + `<div class="pks">${kpi('Abertas agora', abertas.length, `${abertas.filter((o) => o.crit === 0).length} com veículo parado`, '', 'Abertas')}${kpi('Atrasadas', abertas.filter((o) => sit(o) === 'Atrasada').length, 'passaram da própria meta', 'ruim', 'Atrasadas')}${kpi('Aguardando cliente', abertas.filter((o) => o.e === 4).length, 'relógio do técnico parado', 'pausa', 'Pausadas')}${kpi('Liberadas no prazo', `${pct(lib.filter((o) => !atrasou(o)).length, lib.length)}%`, `${lib.length} no período`)}${kpi('Tempo mediano', hr(mediana(lib.map(relogio))), 'da abertura à liberação')}${kpi('Custo líquido', reais(per.reduce((s, o) => s + custo(o) - recup(o), 0)), `${reais(per.reduce((s, o) => s + recup(o), 0))} recuperados`)}</div>`
        + `<div class="pgr">${caixa('Pareto das causas de atraso', barras(causas.map(([n, v]) => [n, v, `${pct(ac += v, atr.length)}% acum.`]), { ir: 'causa' }))}${caixa('Motivos mais frequentes', barras(conta(per, (o) => o.motivo).slice(0, 6), { ir: 'motivo' }))}${caixa('Tempo mediano por mês', colunas(mes, hr))}${caixa('Custos por quem paga', barras(pagos, { f: (v) => reais(v) }))}</div>`;
    },
    os() {
      const F = { Abertas: (o) => o.e < 5, Atrasadas: (o) => sit(o) === 'Atrasada', Pausadas: (o) => o.e === 4, 'Veículo parado': (o) => o.e < 5 && o.crit === 0, Todas: () => true };
      const l = os.filter((o) => (S.causa ? o.causa === S.causa : S.motivo ? o.motivo === S.motivo : F[S.f](o)) && (!S.q || `${o.id} ${frota[o.v].pl} ${frota[o.v].cli} ${o.motivo} ${o.tec}`.toLowerCase().includes(S.q.toLowerCase())));
      return cab('Ordens de serviço', `${l.length} ${S.causa || S.motivo ? `com “${S.causa || S.motivo}”` : 'na lista'}. Clique em uma linha para abrir.`, '<button class="pbt cheio" data-t="nova">Abrir OS</button>')
        + `<div class="pfil"><div class="d-abas">${Object.keys(F).map((f) => `<button data-f="${f}" aria-pressed="${!S.causa && !S.motivo && S.f === f}">${f}</button>`).join('')}</div><input type="search" data-q value="${limpo(S.q)}" placeholder="Placa, cliente, técnico…" aria-label="Buscar ordens"></div>`
        + `<div class="ptab"><table><thead><tr><th>OS</th><th>Veículo</th><th>Motivo</th><th>Etapa</th><th>Prazo</th><th>Situação</th></tr></thead><tbody>${l.slice(0, 40).map((o) => `<tr data-os="${o.id}" tabindex="0"><td><b>${o.id}</b></td><td>${frota[o.v].pl}<small>${frota[o.v].cli}</small></td><td>${o.motivo}<small>${CRIT[o.crit]}</small></td><td>${ETAPAS[o.e]}<small>${o.tec}</small></td><td class="pz">${prazo(o)}<small>${o.volta ? 'reincidência' : `${hr(relogio(o))} de ${hr(metaDe(o))}`}</small></td><td>${selo(o)}</td></tr>`).join('') || '<tr><td colspan="6">Nenhuma ordem com esse filtro.</td></tr>'}</tbody></table></div>`;
    },
    quadro: () => cab('Quadro por etapa', 'Arraste um cartão ou use as setas. O prazo de cada um é calculado pela praça e pela peça.')
      + `<div class="pv-quadro" tabindex="0" aria-label="Quadro de ordens">${ETAPAS.map((e, i) => { const l = os.filter((o) => o.e === i); return `<section data-e="${i}"><h4>${e}<span>${l.length}</span></h4><div>${l.slice(0, i === 5 ? 4 : 9).map((o) => `<article draggable="true" data-id="${o.id}"><button class="abre" data-os="${o.id}"><b>OS ${o.id}</b><p>${o.motivo.split(' › ').at(-1)}</p><small>${frota[o.v].pl} · ${o.tec}</small></button>${prazo(o)}<small>${i === 4 ? 'Relógio pausado' : o.volta ? 'Reincidência' : i === 5 ? sit(o) : `${hr(relogio(o))} de ${hr(metaDe(o))}`}</small><footer><button data-m="-1" aria-label="Voltar etapa da OS ${o.id}" ${i ? '' : 'disabled'}>←</button><button data-m="1" aria-label="Avançar etapa da OS ${o.id}" ${i < 5 ? '' : 'disabled'}>→</button></footer></article>`).join('')}</div></section>`; }).join('')}</div>`,
    det() {
      const o = acha(S.os), v = frota[o.v], m = metas[o.praca], uf = o.praca === 'Capital' || o.id % 3 ? 'PR' : 'SC', mx = Math.max(corridas(o), metaDe(o), 1), linhas = [['Relógio do cliente', corridas(o), 'nunca para', ''], ['Relógio do técnico', relogio(o), pausa(o) ? `${hr(pausa(o))} de pausa descontadas` : 'sem pausas', cor(o)], ['Meta desta OS', metaDe(o), o.volta ? 'reincidência: nasce vencida' : [`${m[0]} h resposta`, `${m[1]} h diagnóstico`, o.peca === 2 ? '10 dias peça importada' : o.peca ? `${m[2]} h peça` : '', `${m[3]} h reparo`].filter(Boolean).join(' + '), 'meta']];
      return `<button class="d-link" data-t="os">← Ordens de serviço</button>` + cab(`OS ${o.id} ${selo(o)}`, `${v.pl}, ${v.m}, ${v.cli}. ${o.motivo}. ${CRIT[o.crit]}.`, `<div class="pac"><button class="pbt" data-mv="-1" ${o.e ? '' : 'disabled'}>Voltar</button><button class="pbt cheio" data-mv="1" ${o.e < 5 ? '' : 'disabled'}>${o.e < 5 ? `Avançar para ${ETAPAS[o.e === 1 && !o.peca ? 3 : o.e + 1].toLowerCase()}` : 'Veículo liberado'}</button></div>`)
        + `<ol class="ptri">${ETAPAS.map((e, i) => `<li class="${i < o.e ? 'feito' : i === o.e ? 'agora' : ''}">${e}</li>`).join('')}</ol><div class="pgr">`
        + caixa('Dois relógios e a meta', `<div class="prel">${linhas.map(([n, h, d, c]) => `<div class="${c}"><p><b>${n}</b><span>${hr(h)}</span></p><i><u style="width:${h / mx * 100}%"></u></i><small>${d}</small></div>`).join('')}</div><div class="psel"><label>Praça<select data-campo="praca">${opc(PRACA, PRACA.indexOf(o.praca))}</select></label><label>Peça<select data-campo="peca">${opc(PECA, o.peca)}</select></label><label class="chk"><input type="checkbox" data-campo="volta" ${o.volta ? 'checked' : ''}> Defeito voltou em 30 dias</label></div>`)
        + caixa('Linha do tempo', `<ol class="plin">${[...o.log].reverse().map((l) => `<li><time>${dt(l.t, 1)}</time>${ETAPAS[l.e]}</li>`).join('')}</ol>`)
        + caixa('Peças e quem paga', `${o.pecas.length ? `<div class="ptab"><table><tbody>${o.pecas.map((p, i) => `<tr><td>${p.n}<small>${p.c}, ${p.orig}</small></td><td>${reais(p.v)}</td><td><select data-paga="${i}" aria-label="Quem paga ${p.n}">${opc(PAGA, p.paga)}</select></td></tr>`).join('')}</tbody></table></div>` : '<p class="d-dica">Nenhuma peça lançada. Peça só entra por uma OS.</p>'}<div class="padd"><select data-prod aria-label="Produto do ERP"><option value="">Buscar no catálogo do ERP…</option>${opc(PRODUTOS.map((p) => p[1]), -1)}</select></div><p class="ptot"><span>Mão de obra ${reais(o.mao)}, frete ${reais(o.frete)}</span><b>${reais(custo(o))}</b></p><p class="ptot"><span>Recuperado com o fornecedor</span><b>${reais(recup(o))}</b></p>`)
        + caixa('Remessa e financeiro', `<p class="d-dica">Destino ${uf}: CFOP <b>${uf === 'PR' ? '5949' : '6949'}</b>, ${uf === 'PR' ? 'dentro' : 'fora'} do estado.</p><div class="prem">${o.email === 'ok' ? '<p class="bom">✓ Remessa gerada e PDF recebido pelo financeiro.</p>' : o.email === 'indo' ? '<p>Gerando remessa e enviando o PDF…</p>' : o.email === 'falha' ? '<p class="mal">E-mail não saiu depois de 3 tentativas: a caixa recusou o anexo.</p><button class="pbt cheio" data-env="2">Reenviar agora</button>' : `<button class="pbt cheio" data-env="1" ${o.pecas.length ? '' : 'disabled'}>Gerar remessa e avisar o financeiro</button>`}</div>`) + '</div>';
    },
    nova() {
      const n = S.n ||= { v: 0, motivo: 0, crit: 1, praca: 0, peca: 0 }, v = frota[n.v], c = cobre(v, Date.now())[0], o = { praca: PRACA[n.praca], peca: n.peca };
      const antes = os.find((x) => x.v === n.v && x.motivo === MOTIVOS[n.motivo] && x.e === 5 && Date.now() - fim(x) < 30 * DIA);
      return cab('Nova ordem de serviço', 'Escolha o veículo: cliente, modelo e garantia vêm da base da frota.') + `<div class="pgr">${caixa('Dados do chamado', `<div class="pform">${[['Placa', 'v', frota.map((x) => x.pl)], ['Motivo', 'motivo', MOTIVOS], ['Criticidade', 'crit', CRIT], ['Praça', 'praca', PRACA], ['Peça', 'peca', PECA]].map(([r, k, l]) => `<label>${r}<select data-n="${k}">${opc(l, n[k])}</select></label>`).join('')}</div><button class="pbt cheio" data-criar>Abrir OS</button>`)}${caixa('O que o sistema já sabe', `<dl class="pdl"><div><dt>Cliente</dt><dd>${v.cli}</dd></div><div><dt>Modelo</dt><dd>${v.m}</dd></div><div><dt>Chassi</dt><dd>${v.ch}</dd></div><div><dt>Quilometragem</dt><dd>${km(v).toLocaleString('pt-BR')} km</dd></div><div><dt>Garantia geral</dt><dd class="${c.st}">${ROT[c.st]}${c.st === 'fora' ? '' : `, até ${dt(c.fim)}`}</dd></div><div><dt>Meta de liberação</dt><dd>${antes ? 'vencida ao nascer' : hr(metaDe(o))}</dd></div></dl>${antes ? `<p class="mal">Mesmo defeito resolvido há menos de 30 dias, na OS ${antes.id}. Esta entra como reincidência.</p>` : ''}`)}</div>`;
    },
    chassi() {
      const v = frota[S.chassi], l = os.filter((o) => o.v === S.chassi), ev = [...l.map((o) => [o.log[0].t, `OS ${o.id}: ${o.motivo}`, `${sit(o)}, ${reais(custo(o))}`, o.id]), [v.nf, 'Nota fiscal emitida', 'Começa a contar a garantia']].sort((a, b) => b[0] - a[0]);
      return cab('Histórico por chassi', 'Tudo o que já aconteceu com um veículo, da nota fiscal até hoje.', `<label class="pinl">Veículo<select data-chassi>${opc(frota.map((x) => `${x.pl}, ${x.m}`), S.chassi)}</select></label>`) + `<div class="pgr">${caixa(`${v.pl}, ${v.cli}`, `<dl class="pdl"><div><dt>Chassi</dt><dd>${v.ch}</dd></div><div><dt>Hodômetro</dt><dd>${km(v).toLocaleString('pt-BR')} km</dd></div><div><dt>Atendimentos</dt><dd>${l.length}</dd></div><div><dt>Custo acumulado</dt><dd>${reais(l.reduce((s, o) => s + custo(o), 0))}</dd></div></dl>${cobre(v, Date.now()).map((c) => `<p class="pcob"><span>${c.n}</span><em class="selo ${c.st}">${ROT[c.st]}</em></p>`).join('')}`)}${caixa('Linha do tempo', `<ol class="plin">${ev.map(([t, a, b, id]) => `<li><time>${dt(t)}</time><div>${id ? `<button class="d-link" data-os="${id}">${a}</button>` : a}<small>${b}</small></div></li>`).join('')}</ol>`)}</div>`;
    },
    garantia() {
      const t = Date.now() + S.meses * 30.4 * DIA, l = frota.map((v) => [v, cobre(v, t)]), n = (s) => l.filter(([, c]) => (s === 'ok' ? c.every((x) => x.st === 'ok') : s === 'fora' ? c.every((x) => x.st === 'fora') : c.some((x) => x.st === 'vence'))).length;
      return cab('Painel de garantias', 'Cada cobertura acaba no que vier primeiro: tempo ou quilometragem.', `<label class="pinl">Ver a frota ${S.meses ? `daqui a ${S.meses} ${S.meses === 1 ? 'mês' : 'meses'}` : 'hoje'}<input type="range" min="0" max="24" value="${S.meses}" data-meses></label>`) + `<div class="pks tres">${kpi('Toda coberta', n('ok'))}${kpi('Algo a vencer', n('vence'), 'em 60 dias ou 1.500 km', 'med')}${kpi('Sem cobertura', n('fora'), '', 'ruim')}</div><div class="ptab"><table><thead><tr><th>Veículo</th><th>Hodômetro</th><th>Geral</th><th>Motor e inversor</th><th>Bateria</th></tr></thead><tbody>${l.map(([v, c]) => `<tr><td>${v.pl}<small>${v.m}</small></td><td>${km(v, t).toLocaleString('pt-BR')} km</td>${c.map((x) => `<td><em class="selo ${x.st}">${ROT[x.st]}</em><small>${x.st === 'fora' ? (x.porKm ? 'passou do limite de km' : 'prazo encerrado') : `até ${dt(x.fim)}`}</small></td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
    },
    forn() {
      const x = TXT[S.lang], k = ['pt', 'en', 'zh'].indexOf(S.lang), c = { analise: 'med', info: 'med', aceita: 'ok', enviada: 'ok', negada: 'ruim' };
      return cab(x.t, x.oculto, `<div class="d-abas">${[['pt', 'Português'], ['en', 'English'], ['zh', '中文']].map(([l, n]) => `<button data-lang="${l}" aria-pressed="${S.lang === l}">${n}</button>`).join('')}</div>`) + `<div class="ptab"><table><thead><tr><th>${x.n}</th><th>${x.p}</th><th>${x.d}</th><th>${x.s}</th><th></th></tr></thead><tbody>${pedidos.map((p, i) => `<tr><td><b>${p[0]}</b></td><td>${p[2][k]}</td><td>${p[3][k]}</td><td><em class="selo ${c[p[1]]}">${x.st[p[1]]}</em></td><td class="pdec">${p[1] === 'analise' ? `<button class="pbt cheio" data-dec="${i}:aceita">${x.a}</button><button class="pbt" data-dec="${i}:info">${x.i}</button><button class="pbt" data-dec="${i}:negada">${x.r}</button>` : ''}</td></tr>`).join('')}</tbody></table></div>`;
    },
    agente: () => cab('Agente do WhatsApp', 'Quem a IA atendeu, o que pediram e no que deu. A conversa ao lado termina abrindo uma OS de verdade nesta demonstração.', '<button class="d-link" data-rep>Repetir conversa</button>') + `<div class="pgr age"><div class="pv-chat"><h4>Triagem de um chamado</h4><div class="zap-msgs" tabindex="0" aria-label="Conversa de triagem"></div></div><div><div class="pks dois">${kpi('Clientes atendidos', 64, 'em 30 dias')}${kpi('OS abertas pela IA', 27, 'com resumo e mídia')}${kpi('Passados ao técnico', 19, 'veículo parado ou risco')}${kpi('Encaminhados ao comercial', 8, 'queriam comprar')}</div>${caixa('Assuntos', barras([['Defeito no veículo', 31], ['Dúvida de uso', 14], ['Revisão', 11], ['Peça ou compra', 8]]))}</div></div>`,
    nps() {
      const p = notas.filter((x) => x.n >= 9).length, r = notas.filter((x) => x.n <= 6).length, n = notas.length;
      return cab('NPS', 'A pesquisa sai depois da entrega. Notas 9 e 10 promovem, até 6 detratam.') + `<div class="pgr">${caixa('Resultado', `<p class="pnps">${pct(p, n) - pct(r, n)}</p>${barras([['Promotores', p], ['Neutros', n - p - r], ['Detratores', r]], { f: (v) => `${v} (${pct(v, n)}%)` })}`)}${caixa('Por mês', colunas([4, 3, 2, 1, 0].map((k) => { const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - k); const l = notas.filter((x) => new Date(x.t).getMonth() === d.getMonth()); return [d.toLocaleString('pt-BR', { month: 'short' }).replace('.', ''), Math.max(0, pct(l.filter((x) => x.n >= 9).length, l.length) - pct(l.filter((x) => x.n <= 6).length, l.length))]; }), (v) => Math.round(v)))}</div><div class="ptab"><table><thead><tr><th>Data</th><th>Cliente</th><th>Nota</th><th>Comentário</th></tr></thead><tbody>${notas.slice(0, 8).map((x, i) => { const g = x.n >= 9 ? 'bom' : x.n >= 7 ? 'neutro' : 'ruim'; return `<tr><td>${dt(x.t)}</td><td>${x.c}</td><td><em class="selo ${g === 'bom' ? 'ok' : g === 'neutro' ? 'med' : 'ruim'}">${x.n}</em></td><td>${FALAS[g][i % FALAS[g].length]}</td></tr>`; }).join('')}</tbody></table></div>`;
    },
    plano: () => cab('Plano de ação IA', 'A IA recebe os números da tela e sugere o que fazer. Aqui o texto é montado com os dados desta demonstração.') + `<div class="pgr">${['Tempo de atendimento', 'Causas de atraso', 'Custo de garantia', 'Reincidência'].map((n, i) => caixa(n, `<div class="pia" data-ia="${i}"><button class="pbt cheio" data-gera="${i}">Gerar análise</button></div>`)).join('')}</div>`,
    comite() {
      const sem = [5, 4, 3, 2, 1, 0].map((k) => { const b = Date.now() - k * 7 * DIA, a = b - 7 * DIA, em = (t) => os.filter((o) => o.log[0].t <= t && (o.e < 5 || fim(o) > t)).length, l = os.filter((o) => o.e === 5 && fim(o) > a && fim(o) <= b); return [`${dt(a).slice(0, 5)} a ${dt(b).slice(0, 5)}`, em(a), os.filter((o) => o.log[0].t > a && o.log[0].t <= b).length, l.length, em(b), mediana(l.map(relogio))]; });
      const por = ETAPAS.slice(0, 5).map((e, i) => { const l = os.flatMap((o) => o.log.map((x, j) => (x.e === i && o.log[j + 1] ? (o.log[j + 1].t - x.t) / H : null)).filter((x) => x !== null)); return [e, l.reduce((s, x) => s + x, 0) / (l.length || 1)]; });
      const marcos = [['1ª resposta', 0], ['Diagnóstico', 1], ['Reparo', 3]].map(([n, e]) => { const l = os.flatMap((o) => { const j = o.log.findIndex((x) => x.e === e); return j >= 0 && o.log[j + 1] ? [[(o.log[j + 1].t - o.log[j].t) / H, metas[o.praca][e]]] : []; }); return [n, pct(l.filter(([a, b]) => a <= b).length, l.length), l.length]; });
      return cab('Comitê semanal', 'O que entrou, o que saiu e o que ficou. A conta de cada semana fecha com a seguinte.', '<button class="pbt" data-imp>Copiar resumo</button>') + `<div class="ptab"><table class="num"><thead><tr><th>Semana</th><th>Início</th><th>Novas</th><th>Liberadas</th><th>Fim</th><th>Tempo mediano</th></tr></thead><tbody>${sem.map((s) => `<tr><td>${s[0]}</td><td>${s[1]}</td><td>+${s[2]}</td><td>−${s[3]}</td><td><b>${s[4]}</b></td><td>${s[5] ? hr(s[5]) : '–'}</td></tr>`).join('')}</tbody></table></div><div class="pgr">${caixa('Tempo médio por etapa', barras(por, { f: hr }))}${caixa('Dentro da meta por etapa', barras(marcos.map(([n, v, q]) => [n, v, `${q} OS`]), { f: (v) => `${v}%` }))}</div>`;
    },
    config() {
      const l = os.filter((o) => o.e === 5), ab = os.filter((o) => o.e < 5);
      return cab('Metas e prazos', 'Mude uma meta e veja o efeito na hora. Quem usa o sistema ajusta sem depender de programador.', '<button class="d-link" data-padrao>Voltar ao padrão</button>') + `<div class="pks tres">${kpi('Liberadas no prazo', `${pct(l.filter((o) => !atrasou(o)).length, l.length)}%`, `${l.length} ordens`)}${kpi('Abertas com atraso', ab.filter((o) => o.e !== 4 && atrasou(o)).length, `de ${ab.length} abertas`, 'ruim')}${kpi('Meta na capital, sem peça', hr(metas.Capital[0] + metas.Capital[1] + metas.Capital[3]))}</div><div class="pgr">${PRACA.map((p) => caixa(p, `<div class="pmet">${['1ª resposta', 'Diagnóstico', 'Peça', 'Reparo'].map((n, i) => `<label>${n}<input type="range" min="${i ? 8 : 1}" max="${i ? 120 : 24}" step="${i ? 4 : 1}" value="${metas[p][i]}" data-meta="${p}:${i}"><output>${metas[p][i]} h</output></label>`).join('')}</div>`)).join('')}</div>${caixa('Como a conta é feita', '<ul class="pcf"><li>O relógio corre em horas corridas, inclusive no fim de semana.</li><li>“Aguardando cliente” é descontado do relógio do técnico, mas não do relógio do cliente.</li><li>A meta é a soma das etapas que aquela OS precisa. Sem peça, a etapa de peça não entra.</li><li>Defeito que volta em até 30 dias já nasce atrasado.</li></ul>')}`;
    },
  };

  el.innerHTML = `<div class="ps"><nav class="ps-menu" aria-label="Telas da plataforma"><p class="ps-marca">Pós-venda</p>${MENU.map(([g, l]) => `<div><small>${g}</small>${l.map(([k, n]) => `<button data-t="${k}">${n}</button>`).join('')}</div>`).join('')}</nav><div class="ps-tela" tabindex="-1"></div></div><p class="ps-av" role="status" hidden></p>`;
  const tela = $(el, '.ps-tela'), aviso = $(el, '.ps-av');
  let some;
  const avisar = (t) => { aviso.textContent = t; aviso.hidden = false; clearTimeout(some); some = setTimeout(() => { aviso.hidden = true; }, 3200); };
  const pintar = () => {
    tela.innerHTML = TELAS[S.tela]();
    $$(el, '.ps-menu [data-t]').forEach((b) => b.toggleAttribute('aria-current', b.dataset.t === (S.tela === 'det' ? 'os' : S.tela)));
    etapa(...ACENDE[S.tela]);
  };
  const ir = (t, x = {}) => { conversa.parar(); Object.assign(S, x, { tela: t }); pintar(); tela.scrollTop = 0; if (t === 'agente') conversa.iniciar(); const at = $(el, '.ps-menu [aria-current]'); if (at) at.parentElement.parentElement.scrollTo({ left: at.offsetLeft - 60 }); };
  const mover = (o, e) => { if (!o || e < 0 || e > 5 || e === o.e) return; if (e < o.e) o.log = o.log.filter((l, i) => !i || l.e < e); if (e || o.log.length > 1 || o.e) { if (e) o.log.push({ e, t: Date.now() }); else o.log = [o.log[0]]; } o.e = e; if (atrasou(o) && !o.causa) o.causa = o.peca === 2 ? CAUSAS[0] : CAUSAS[1]; };
  const conversa = roteiro(el, async (pausa_) => {
    const chat = $(tela, '.zap-msgs'); chat.replaceChildren();
    for (const [de, t] of TRIAGEM) { etapa(...(de === 'ia' ? ['tri', 'gar'] : ['zap'])); await pausa_(de === 'ia' ? 1300 : 900); const d = document.createElement('div'); d.className = `balao ${de === 'ia' ? 'ia' : 'lead'}`; d.textContent = t; chat.append(d); chat.scrollTop = 9e4; }
    etapa('os'); const id = novoId(); os.unshift(nova({ id, v: 0, motivo: MOTIVOS[0], crit: 0, praca: 'Capital', peca: 0, tec: 'Bruna', e: 0, log: [{ e: 0, t: Date.now() }] }));
    const b = document.createElement('button'); b.className = 'pbt cheio'; b.dataset.os = id; b.textContent = `Ver a OS ${id} criada pela IA`; chat.append(b); chat.scrollTop = 9e4;
  });
  const PLANO = [
    () => { const l = os.filter((o) => o.e === 5), i = l.filter((o) => o.praca === 'Interior'), c = l.filter((o) => o.praca === 'Capital'); return [`O tempo mediano é de ${hr(mediana(l.map(relogio)))}. No interior, ${hr(mediana(i.map(relogio)))}; na capital, ${hr(mediana(c.map(relogio)))}.`, 'Separar a fila do interior e combinar a visita já na triagem.', 'Rever em duas semanas o tempo de diagnóstico por técnico.']; },
    () => { const c = conta(os.filter((o) => o.causa && atrasou(o)), (o) => o.causa), t = c.reduce((s, x) => s + x[1], 0); return [`“${c[0][0]}” responde por ${pct(c[0][1], t)}% dos atrasos. Somada a “${c[1][0]}”, chega a ${pct(c[0][1] + c[1][1], t)}%.`, 'Manter em estoque os itens que mais aparecem nessas ordens.', 'Registrar a data prometida pelo fornecedor no dia do pedido.']; },
    () => { const t = os.reduce((s, o) => s + custo(o), 0), r = os.reduce((s, o) => s + recup(o), 0), p = conta(os.flatMap((o) => o.pecas), (x) => x.n)[0]; return [`O custo bruto soma ${reais(t)}, com ${reais(r)} recuperados do fornecedor (${pct(r, t)}%).`, `A peça mais trocada é “${p[0]}”, em ${p[1]} ordens. Vale abrir um pedido único com todas as evidências.`, 'Cobrar a decisão dos pedidos parados em análise.']; },
    () => { const v = os.filter((o) => o.volta); return [`${v.length} ${v.length === 1 ? 'ordem voltou' : 'ordens voltaram'} com o mesmo defeito em até 30 dias: ${v.map((o) => o.id).join(' e ')}.`, 'Repetir o diagnóstico com um segundo técnico antes da liberação.', 'Incluir teste de rodagem quando o defeito for intermitente.']; },
  ];

  el.addEventListener('click', async (ev) => {
    const b = ev.target.closest('button, tr[data-os]'); if (!b) return; const d = b.dataset;
    if (d.t) return ir(d.t, { causa: '', motivo: '' });
    if (d.f) return ir('os', { f: d.f === 'Pausadas' ? 'Pausadas' : d.f, causa: '', motivo: '' });
    if (d.causa) return ir('os', { causa: d.causa, motivo: '' });
    if (d.motivo) return ir('os', { motivo: d.motivo, causa: '' });
    if (d.os) return ir('det', { os: +d.os });
    if (d.dias) { S.dias = +d.dias; return pintar(); }
    if (d.lang) { S.lang = d.lang; return pintar(); }
    if ('rep' in d) return void conversa.iniciar();
    if (d.dec) { const [i, s] = d.dec.split(':'); pedidos[i][1] = s; return pintar(); }
    if (d.m) { const id = b.closest('article').dataset.id, o = acha(id); mover(o, o.e + +d.m); pintar(); $(tela, `[data-id="${id}"] [data-m="${d.m}"]`)?.focus(); return; }
    if (d.mv) { const o = acha(S.os); let e = o.e + +d.mv; if (e === 2 && !o.peca) e += +d.mv; mover(o, e); pintar(); $(tela, `[data-mv="${d.mv}"]`)?.focus(); return; }
    if (d.env) { const o = acha(S.os); o.email = 'indo'; pintar(); etapa('pec', 'fin'); setTimeout(() => { o.email = d.env === '1' && !S.falhou ? 'falha' : 'ok'; S.falhou = true; if (S.tela === 'det' && S.os === o.id) { pintar(); etapa('fin'); } }, 1500); return; }
    if ('criar' in d) { const n = S.n, id = novoId(), antes = os.some((x) => x.v === n.v && x.motivo === MOTIVOS[n.motivo] && x.e === 5 && Date.now() - fim(x) < 30 * DIA); os.unshift(nova({ id, v: n.v, motivo: MOTIVOS[n.motivo], crit: n.crit, praca: PRACA[n.praca], peca: n.peca, tec: um(TEC), mao: 160, volta: antes, e: 0, log: [{ e: 0, t: Date.now() }] })); ir('det', { os: id }); return avisar(`OS ${id} aberta. O técnico foi avisado.`); }
    if ('padrao' in d) { Object.assign(metas, structuredClone(PADRAO)); return pintar(); }
    if ('imp' in d) { const t = $$(tela, 'table.num tr').map((r) => [...r.cells].map((c) => c.textContent).join('\t')).join('\n'); try { await navigator.clipboard.writeText(t); avisar('Resumo copiado. Cole na planilha ou no e-mail.'); } catch { avisar('O navegador não deixou copiar.'); } return; }
    if (d.gera) { const cx = b.parentElement, [a, ...ac] = PLANO[d.gera](); cx.innerHTML = '<p>Lendo os indicadores…</p>'; await new Promise((r) => setTimeout(r, 900)); cx.innerHTML = `<p>${a}</p><ul>${ac.map((x) => `<li>${x}</li>`).join('')}</ul>`; }
  });
  el.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' && ev.target.matches('tr[data-os]')) ir('det', { os: +ev.target.dataset.os }); });
  el.addEventListener('input', (ev) => {
    const t = ev.target, d = t.dataset, refoco = (s) => { pintar(); const n = $(tela, s); n?.focus(); return n; };
    if ('q' in d) { S.q = t.value; S.causa = S.motivo = ''; if (S.q) S.f = 'Todas'; const p = t.selectionStart, n = refoco('[data-q]'); n.setSelectionRange(p, p); }
    else if ('meses' in d) { S.meses = +t.value; refoco('[data-meses]'); }
    else if (d.meta) { const [p, i] = d.meta.split(':'); metas[p][i] = +t.value; refoco(`[data-meta="${d.meta}"]`); }
  });
  el.addEventListener('change', (ev) => {
    const t = ev.target, d = t.dataset, o = S.tela === 'det' && acha(S.os);
    if (d.campo) { o[d.campo] = d.campo === 'praca' ? PRACA[t.value] : d.campo === 'volta' ? t.checked : +t.value; pintar(); }
    else if (d.paga) { o.pecas[d.paga].paga = +t.value; pintar(); }
    else if ('prod' in d && t.value) { const p = PRODUTOS[t.value]; o.pecas.push({ c: p[0], n: p[1], v: p[2], q: 1, orig: 'Nacional', paga: 0 }); if (!o.peca) o.peca = 1; o.email = null; pintar(); }
    else if (d.n) { S.n[d.n] = +t.value; pintar(); $(tela, `[data-n="${d.n}"]`)?.focus(); }
    else if ('chassi' in d) { S.chassi = +t.value; pintar(); }
  });
  el.addEventListener('dragstart', (e) => { const a = e.target.closest?.('article'); if (a) e.dataTransfer.setData('text', a.dataset.id); });
  el.addEventListener('dragover', (e) => { if (e.target.closest('.pv-quadro section')) e.preventDefault(); });
  el.addEventListener('drop', (e) => { const s = e.target.closest('.pv-quadro section'); if (s) { e.preventDefault(); mover(acha(e.dataTransfer.getData('text')), +s.dataset.e); pintar(); } });
  pintar();
}
