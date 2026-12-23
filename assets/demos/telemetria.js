import { $, $$, calmo, etapa, visivel } from './base.js';
import { abas } from './telemetria-abas.js';

const NS = 'http://www.w3.org/2000/svg';
const RUAS = ['M-10 90H650', 'M-10 200H650', 'M-10 310H650', 'M90 -10V410', 'M230 -10V410', 'M390 -10V410', 'M540 -10V410', 'M-10 390C160 330 250 260 390 200S560 60 650 20'];
const ROTAS = [
  'M90 90H390V310H90Z', 'M230 200H540V90H230Z', 'M540 310V90H390V310Z', 'M90 200H230V310H390V200H230V90H90Z', 'M160 256H161',
];
const V = [
  { id: 'VAN-01', modelo: 'Van de carga', soc: 82, vel: 38, base: 38 },
  { id: 'VAN-02', modelo: 'Van de carga', soc: 64, vel: 44, base: 44 },
  { id: 'BAÚ-03', modelo: 'Caminhão baú', soc: 47, vel: 31, base: 31, falha: true },
  { id: 'BAÚ-04', modelo: 'Caminhão baú', soc: 71, vel: 27, base: 27 },
  { id: 'VAN-05', modelo: 'Van de carga', soc: 23, vel: 0, base: 0, carga: true },
];

export default function (el) {
  el.innerHTML = `
    <div class="tel">
      <div class="tel-mapa"><svg viewBox="0 0 640 400" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Mapa com cinco veículos em movimento">
        <path d="M430 0H640V60C560 80 500 40 430 0Z" class="agua"/><rect x="104" y="214" width="112" height="82" rx="10" class="parque"/>
        ${RUAS.map((d) => `<path d="${d}" class="rua"/>`).join('')}<path class="rota"/><g class="carros"></g></svg>
        <div class="tel-aviso" role="status" hidden></div></div>
      <div class="tel-lado">
        <div class="tel-frota" role="group" aria-label="Veículos">${V.map((v, i) => `<button data-v="${i}"><b>${v.id}</b><span></span></button>`).join('')}</div>
        <div class="tel-det"><div class="tel-nome"><b></b><span></span></div>
          <div class="tel-soc"><div><i></i></div><strong></strong></div>
          <dl><div><dt>Velocidade</dt><dd data-m="vel"></dd></div><div><dt>Potência</dt><dd data-m="pot"></dd></div><div><dt>Temp. bateria</dt><dd data-m="temp"></dd></div><div><dt>Desvio de células</dt><dd data-m="cel"></dd></div></dl>
          <div class="tel-graf"><canvas aria-hidden="true"></canvas><p><span class="c1">velocidade</span><span class="c2">potência</span></p></div></div>
      </div>
    </div>`;
  const aoVivo = abas(el);
  const g = $(el, '.carros'), rota = $(el, '.rota'), aviso = $(el, '.tel-aviso'), cv = $(el, 'canvas'), vis = visivel(el);
  let sel = 0, t = 0, avisou = false;
  V.forEach((v, i) => {
    v.caminho = document.createElementNS(NS, 'path'); v.caminho.setAttribute('d', ROTAS[i]);
    v.len = v.caminho.getTotalLength(); v.pos = v.len * (.13 + i * .19); v.temp = 29 + i; v.cel = 9 + i * 2; v.pot = 0;
    v.hist = Array.from({ length: 60 }, (_, k) => [v.base ? v.base + Math.sin(k / 5 + i) * 12 : 0, v.base ? 14 + Math.cos(k / 4 + i) * 10 : -7]);
    v.g = document.createElementNS(NS, 'g'); v.g.setAttribute('class', 'carro'); v.g.dataset.v = i;
    v.g.innerHTML = `<circle r="17" class="halo"/><circle r="8" class="pt"/><text y="-15" text-anchor="middle">${v.id}</text>`;
    g.append(v.g);
  });
  const escolher = (i) => {
    sel = i; rota.setAttribute('d', ROTAS[i]);
    $$(el, '.tel-frota button').forEach((b, k) => b.setAttribute('aria-pressed', k === i));
    V.forEach((v, k) => v.g.classList.toggle('sel', k === i)); pintar();
  };
  const estado = (v) => (v.carga ? 'Carregando' : v.cel > 45 ? 'Atenção' : 'Em rota');
  function pintar() {
    const v = V[sel];
    $(el, '.tel-nome b').textContent = v.id; $(el, '.tel-nome span').textContent = `${v.modelo}, ${estado(v).toLowerCase()}`;
    $(el, '.tel-soc i').style.width = `${v.soc}%`; $(el, '.tel-soc strong').textContent = `${Math.round(v.soc)}%`;
    const m = { vel: `${Math.round(v.vel)} km/h`, pot: `${v.pot.toFixed(1).replace('.', ',')} kW`, temp: `${v.temp.toFixed(1).replace('.', ',')} °C`, cel: `${Math.round(v.cel)} mV` };
    for (const k in m) $(el, `[data-m=${k}]`).textContent = m[k];
    $(el, '[data-m=cel]').classList.toggle('ruim', v.cel > 45);
    $$(el, '.tel-frota span').forEach((s, i) => { s.textContent = `${Math.round(V[i].soc)}% · ${estado(V[i])}`; s.className = V[i].cel > 45 ? 'ruim' : ''; });
    V.forEach((x) => { const p = x.caminho.getPointAtLength(x.pos % x.len); x.g.setAttribute('transform', `translate(${p.x} ${p.y})`); x.g.classList.toggle('ruim', x.cel > 45); x.g.classList.toggle('carga', !!x.carga); });
    const L = cv.clientWidth, A = cv.clientHeight, dpr = Math.min(2, devicePixelRatio || 1);
    if (!L) return;
    cv.width = L * dpr; cv.height = A * dpr;
    const c = cv.getContext('2d'); c.scale(dpr, dpr);
    const css = getComputedStyle(el);
    [[0, 70, '--accent'], [1, 45, '--cyan']].forEach(([k, max, cor]) => {
      c.beginPath(); v.hist.forEach((h, i) => { const y = A - 6 - (h[k] + 10) / (max + 10) * (A - 12); i ? c.lineTo(i / 59 * L, y) : c.moveTo(0, y); });
      c.strokeStyle = css.getPropertyValue(cor); c.lineWidth = 1.8; c.stroke();
    });
  }
  const passo = (dt) => {
    t += dt;
    V.forEach((v, i) => {
      if (v.carga) { v.soc = Math.min(100, v.soc + dt * .35); v.pot = -7.2 + Math.sin(t + i) * .3; }
      else {
        v.vel = Math.max(4, v.base + Math.sin(t * .9 + i * 2) * 13 + Math.sin(t * 2.3 + i) * 4);
        v.pot = Math.cos(t * .9 + i * 2) * 14 + v.vel * .28; v.pos += v.vel * dt * .75; v.soc = Math.max(8, v.soc - dt * .07);
      }
      v.temp += ((v.falha && t > 9 ? 37 : 30 + i * .6) - v.temp) * dt * .06;
      v.cel = v.falha && t > 6 ? Math.min(68, v.cel + dt * 4.2) : 10 + i * 2 + Math.sin(t + i) * 2;
    });
    if (!avisou && V[2].cel > 45) {
      avisou = true; aviso.hidden = false;
      aviso.innerHTML = '<b>BAÚ-03: células fora do padrão</b><span>O desvio vem subindo nas últimas leituras. Sugerida inspeção antes de virar pane.</span>';
      escolher(2); etapa('ana', 'ale');
    }
  };
  let ant = 0, acum = 0;
  const quadro = (agora) => {
    const dt = Math.min(.05, (agora - ant) / 1000 || 0); ant = agora;
    if (vis.ok && aoVivo()) {
      passo(dt); acum += dt;
      if (acum > .25) { acum = 0; V.forEach((v) => { v.hist.push([v.vel, v.pot]); v.hist.shift(); }); if (!avisou) etapa(...[['ras'], ['ing'], ['ban', 'rt'], ['pai']][Math.floor(t / 1.4) % 4]); }
      pintar();
    }
    requestAnimationFrame(quadro);
  };
  el.addEventListener('click', (e) => { const b = e.target.closest('[data-v]'); if (b) escolher(+b.dataset.v); });
  escolher(0);
  new ResizeObserver(pintar).observe(cv);
  if (calmo) { for (let i = 0; i < 400; i++) passo(.05); pintar(); } else requestAnimationFrame(quadro);
}
