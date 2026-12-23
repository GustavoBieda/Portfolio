// Camada entre o agente e o CRM: preenche só o vazio, e a virada de fornecedor por volume.
import { $, $$, calmo, etapa } from './base.js';
const CAMPOS = [['Cidade', 'Londrina', ''], ['Uso', 'Entregas urbanas', ''], ['Quantidade', '3 veículos', '2 veículos'], ['Prazo', 'Até março', ''], ['CNPJ', '11.222.333/0001-81', ''], ['Observação do vendedor', '', 'Ligar depois das 14h']];
const espera = (ms) => new Promise((r) => setTimeout(r, calmo ? 0 : ms));
export default function (el) {
  el.innerHTML = `<div class="d-barra"><div class="d-abas"><button data-a="0">Registrar no CRM</button><button data-a="1">Trocar de CRM sem parar</button></div></div><div class="crm-t"></div>`;
  const cx = $(el, '.crm-t'); let aba = 0, val = CAMPOS.map((c) => c[2]), log = [], vol = 20, falha = false, vez = 0;
  const sorte = Array.from({ length: 100 }, (_, i) => (i * 61 + 17) % 100);
  const registro = () => `<div class="pgr"><section class="pcx"><header><h4>O que o agente entendeu na conversa</h4></header><dl class="crm-ia">${CAMPOS.filter((c) => c[1]).map((c) => `<div><dt>${c[0]}</dt><dd>${c[1]}</dd></div>`).join('')}</dl><button class="pbt cheio" data-sinc>Sincronizar com o CRM</button></section>
    <section class="pcx"><header><h4>Negociação no CRM</h4><button class="d-link" data-zera>Recomeçar</button></header><div class="crm-campos">${CAMPOS.map((c, i) => `<label data-c="${i}"><span>${c[0]}</span><input value="${val[i].replace(/"/g, '&quot;')}" placeholder="vazio"></label>`).join('')}</div></section></div>
    <section class="pcx crm-log"><header><h4>Registro da sincronização</h4></header><ul aria-live="polite">${log.map((l) => `<li class="${l[0]}">${l[1]}</li>`).join('') || '<li>Escreva em algum campo do CRM, como faria um vendedor, e sincronize. O que você digitou não será apagado.</li>'}</ul></section>`;
  const virada = () => { const rd = sorte.filter((s) => s < vol).length; return `<div class="crm-vol"><label>Leads novos indo para o RD Station: <b>${vol}%</b><input type="range" min="0" max="100" step="5" value="${vol}" data-vol></label><div class="d-abas"><button data-p="20" aria-pressed="${vol === 20}">Piloto</button><button data-p="50" aria-pressed="${vol === 50}">Metade</button><button data-p="100" aria-pressed="${vol === 100}">Virada</button></div></div>
    <div class="crm-pts" role="img" aria-label="${rd} de 100 leads no RD Station">${sorte.map((s, i) => `<i class="${s < vol ? 'rd' : ''}${falha && i === 42 ? ' falta' : ''}"></i>`).join('')}</div>
    <div class="pks">${[['Bitrix24', 100 - rd, 'CRM antigo', ''], ['RD Station', rd - (falha && sorte[42] < vol ? 1 : 0), 'CRM novo', 'rd'], ['Conferência', falha ? '1 faltando' : 'Tudo bate', 'banco contra os dois CRMs', falha ? 'ruim' : '']].map(([a, b, c, d]) => `<div class="pk ${d}"><small>${a}</small><b>${b}</b><span>${c}</span></div>`).join('')}</div>
    <div class="crm-pe"><p>O agente não sabe para qual CRM está escrevendo. O sorteio é fixo por lead: quem entrou no piloto continua nele quando o volume sobe.</p><button class="pbt" data-falha>${falha ? 'Reenviar o lead que faltou' : 'Simular um lead perdido no caminho'}</button></div>`; };
  const pintar = () => { $$(el, '[data-a]').forEach((b) => b.setAttribute('aria-pressed', +b.dataset.a === aba)); cx.innerHTML = aba ? virada() : registro(); if (aba) etapa('rot', 'ada', ...(vol < 100 ? ['bit'] : []), ...(vol ? ['rd'] : []), 'rec'); else etapa('lead', 'ada'); };
  const sincronizar = async () => {
    const minha = ++vez; log = []; $(cx, '[data-sinc]').disabled = true; const ul = $(cx, '.crm-log ul'); ul.replaceChildren(); etapa('ada', 'rd');
    for (const [i, c] of CAMPOS.entries()) {
      if (!c[1]) continue; await espera(430); if (minha !== vez) return;
      const lab = $(cx, `[data-c="${i}"]`), inp = $(lab, 'input'), tem = inp.value.trim();
      const l = !tem ? ['novo', `${c[0]}: estava vazio, preenchido com “${c[1]}”.`] : tem === c[1] ? ['', `${c[0]}: já estava igual, nada a fazer.`] : ['nota', `${c[0]}: já tinha um valor. Ele fica, e “${c[1]}” vai para as observações.`];
      if (!tem) inp.value = c[1]; val[i] = inp.value; lab.className = l[0]; log.push(l); const li = document.createElement('li'); li.className = l[0]; li.textContent = l[1]; ul.append(li);
      if (c[0] === 'CNPJ') etapa('cnpj', 'dono');
    }
    etapa('ok'); $(cx, '[data-sinc]').disabled = false;
  };
  el.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset; if (d.a) { aba = +d.a; vez++; } else if ('sinc' in d) return void sincronizar(); else if ('zera' in d) { vez++; val = CAMPOS.map((c) => c[2]); log = []; } else if (d.p) vol = +d.p; else if ('falha' in d) falha = !falha; pintar(); });
  el.addEventListener('input', (e) => { if ('vol' in e.target.dataset) { vol = +e.target.value; pintar(); $(cx, '[data-vol]').focus(); } else if (e.target.closest('[data-c]')) val[e.target.closest('[data-c]').dataset.c] = e.target.value; });
  pintar();
}
