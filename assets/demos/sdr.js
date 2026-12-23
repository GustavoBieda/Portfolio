import { $, etapa, roteiro } from './base.js';

// Conversas fictícias; a lógica (o que cada etapa faz) é a do agente real.
const CENAS = {
  compra: { nome: 'Quer comprar', lead: 'Marina Alves', passos: [
    { de: 'lead', txt: 'Oi! Vi o anúncio do utilitário elétrico, quanto custa?' },
    { liga: ['ent'], log: 'Entrada: mensagem normalizada, lead criado no banco' },
    { liga: ['orq', 'int'], log: 'Intérprete: intenção "dúvida de preço", origem anúncio', crm: { Origem: 'Anúncio', Etapa: 'Lead' } },
    { liga: ['env'], de: 'ia', txt: 'Oi, Marina! O valor depende da versão e do uso. Você quer comprar, alugar ou representar a marca?' },
    { de: 'lead', txt: 'comprar' }, { de: 'lead', txt: 'faço entrega de flores aqui em curitiba' },
    { liga: ['ent'], log: 'Entrada: esperou as mensagens seguidas e juntou as 2' },
    { liga: ['orq', 'int'], log: 'Intérprete: operação = compra, uso = entrega urbana', crm: { Operação: 'Compra', Uso: 'Entrega urbana', Cidade: 'Curitiba' } },
    { liga: ['env'], de: 'ia', txt: 'Boa, entrega urbana é o uso mais comum por aqui. Me passa o CNPJ para eu já abrir seu atendimento?' },
    { de: 'lead', txt: '12.345.678/0001-95' },
    { liga: ['orq', 'crm'], log: 'CRM: CNPJ validado, empresa criada, negociação movida para MQL', crm: { Empresa: 'Floricultura Raiz', Etapa: 'MQL' } },
    { liga: ['env'], de: 'ia', txt: 'Encontrei a Floricultura Raiz. Vou te passar para a vendedora com tudo anotado, sem você precisar repetir nada.' },
    { liga: ['crm'], log: 'CRM: responsável sorteada por equilíbrio, resumo anexado', crm: { Responsável: 'Vendedora A' } },
    { liga: ['qa'], log: 'QA: conversa avaliada por um segundo modelo. Seguiu o roteiro.' } ] },
  audio: { nome: 'Manda áudio', lead: 'João Pedro', passos: [
    { de: 'lead', audio: '0:09' },
    { liga: ['ent'], log: 'Entrada: áudio transcrito: "queria saber como faz pra representar vocês em Joinville"' },
    { liga: ['orq', 'int'], log: 'Intérprete: operação = representação', crm: { Operação: 'Representação', Cidade: 'Joinville', Etapa: 'Lead' } },
    { liga: ['env'], log: 'Envio: lead falou por áudio, resposta também vai em áudio' },
    { de: 'ia', audio: '0:12' },
    { de: 'lead', txt: 'pode ser ligação amanhã de manhã?' },
    { liga: ['orq', 'age'], log: 'Agenda: horário livre reservado às 9h30', crm: { Ligação: 'Amanhã, 9h30', Etapa: 'Entrar em contato' } },
    { liga: ['env'], de: 'ia', txt: 'Combinado, João! Ligação amanhã às 9h30. Até lá, pode mandar dúvidas por aqui.' },
    { liga: ['crm'], log: 'CRM: negociação atualizada e SDR avisado', crm: { Responsável: 'SDR B' } } ] },
  sumiu: { nome: 'Para de responder', lead: 'Rafael Lima', passos: [
    { de: 'ia', txt: 'Rafael, me passa o CNPJ da empresa para eu abrir seu atendimento?' },
    { sep: 'algumas horas depois', liga: ['fup'], log: 'Follow-up: sem resposta, 1º toque dentro do horário comercial', crm: { Etapa: 'Follow-up', Toques: '1 de 3' } },
    { liga: ['env'], de: 'ia', txt: 'Oi, Rafael! Conseguiu separar o CNPJ? Com ele eu já adianto tudo por aqui.' },
    { sep: 'no dia seguinte', liga: ['fup'], log: 'Follow-up: 2º toque, com outra abordagem', crm: { Toques: '2 de 3' } },
    { liga: ['env'], de: 'ia', txt: 'Se ajudar, posso te mandar fotos das versões com baú. Quer ver?' },
    { de: 'lead', txt: 'opa, correria aqui. manda sim!' },
    { liga: ['orq', 'int'], log: 'Orquestrador: lead voltou, cadência zerada', crm: { Etapa: 'Lead', Toques: 'reiniciado' } },
    { liga: ['env'], de: 'ia', txt: 'Mandei! Enquanto você olha: a compra seria para quando?' } ] },
};

const onda = Array.from({ length: 26 }, (_, i) => `<i style="height:${5 + Math.abs(Math.sin(i * 1.7) * 13 + Math.cos(i) * 5).toFixed(0) * 1}px"></i>`).join('');

export default function (el) {
  el.innerHTML = `
    <div class="d-barra"><div class="d-abas" role="group" aria-label="Situação do lead">${Object.entries(CENAS).map(([k, c]) => `<button data-c="${k}">${c.nome}</button>`).join('')}</div><button class="d-link" data-rep>Repetir</button></div>
    <div class="sdr">
      <div class="zap"><div class="zap-topo"><span></span><div><b></b><small>WhatsApp</small></div></div><div class="zap-msgs" tabindex="0" aria-label="Conversa"></div></div>
      <div class="sdr-lado">
        <div class="sdr-crm"><h4>Negociação no CRM</h4><dl></dl></div>
        <div class="sdr-log"><h4>O que o sistema fez</h4><ol></ol></div>
      </div>
    </div>`;
  const msgs = $(el, '.zap-msgs'), log = $(el, '.sdr-log ol'), crm = $(el, '.sdr-crm dl');
  let atual = 'compra';
  const por = (no) => { msgs.append(no); msgs.scrollTop = msgs.scrollHeight; };
  const balao = (p) => {
    const d = document.createElement('div');
    d.className = `balao ${p.de}`;
    if (p.audio) d.innerHTML = `<span class="onda" aria-label="Mensagem de áudio">${onda}</span><small>${p.audio}</small>`; else d.textContent = p.txt;
    return d;
  };
  const r = roteiro(el, async (pausa, k) => {
    const c = CENAS[k];
    msgs.replaceChildren(); log.replaceChildren(); crm.replaceChildren(); etapa();
    $(el, '.zap-topo b').textContent = c.lead;
    $(el, '.zap-topo span').textContent = c.lead[0];
    el.querySelectorAll('[data-c]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.c === k));
    await pausa(500);
    for (const p of c.passos) {
      if (p.sep) { const s = document.createElement('div'); s.className = 'sep'; s.textContent = p.sep; por(s); await pausa(900); }
      if (p.liga) etapa(...p.liga); else if (p.de === 'lead') etapa('wa');
      if (p.log) { const li = document.createElement('li'); li.textContent = p.log; log.prepend(li); }
      for (const [campo, valor] of Object.entries(p.crm || {})) {
        let dd = $(crm, `[data-k="${campo}"]`);
        if (!dd) { crm.insertAdjacentHTML('beforeend', `<div><dt>${campo}</dt><dd data-k="${campo}"></dd></div>`); dd = crm.lastElementChild.lastElementChild; }
        dd.textContent = valor; dd.classList.remove('novo'); void dd.offsetWidth; dd.classList.add('novo');
      }
      if (p.de) {
        if (p.de === 'ia') { const d = document.createElement('div'); d.className = 'balao ia digita'; d.innerHTML = '<i></i><i></i><i></i>'; por(d); try { await pausa(1100); } finally { d.remove(); } }
        por(balao(p));
      }
      await pausa(p.log ? 1500 : 1200);
    }
    etapa();
  });
  el.addEventListener('click', (e) => {
    const b = e.target.closest('[data-c]');
    if (b) r.iniciar(atual = b.dataset.c); else if (e.target.closest('[data-rep]')) r.iniciar(atual);
  });
  r.iniciar(atual);
}
