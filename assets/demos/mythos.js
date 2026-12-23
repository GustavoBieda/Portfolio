import { $, $$, etapa, roteiro } from './base.js';

const ETAPAS = [
  ['rot', 'Roteiro', 'Escreve a narração e divide em cenas'], ['img', 'Imagens', 'Uma por cena, no mesmo estilo visual'], ['voz', 'Narração', 'Voz sintética com o tempo de cada palavra'],
  ['ani', 'Movimento', 'Anima algumas cenas, câmera 2.5D no resto'], ['mon', 'Montagem', 'Corte, legenda, trilha e exportação'],
];
const FALAS = ['Na margem aparece uma velha curvada,', 'com um anel de ouro no dedo, pedindo passagem.', 'Do outro lado, a velha se transforma', 'na mulher mais bonita do Egito.', 'Seth a vê e larga a refeição dos deuses', 'para ir atrás dela.'];

export default function (el) {
  const p = el.dataset.raiz;
  el.innerHTML = `
    <div class="myt"><div class="myt-pain"><div class="myt-ent"><span>Título do vídeo</span><b></b></div>
      <ol class="myt-et">${ETAPAS.map(([, a, b]) => `<li><b>${a}</b><small>${b}</small><i></i></li>`).join('')}</ol>
      <div class="myt-saida"><div class="myt-rot"></div><div class="myt-cenas">${Array.from({ length: 8 }, (_, i) => `<img src="${p}assets/img/oraculo-${i}.webp" alt="Cena ${i + 1} do vídeo" width="240" height="426">`).join('')}</div></div>
      <button class="d-link" data-rep>Rodar de novo</button></div>
      <div class="celular"><video src="${p}assets/video/oraculo.mp4" poster="${p}assets/img/oraculo-poster.webp" playsinline loop muted preload="none"></video><div class="myt-espera"><span></span></div><button class="som" hidden>Ativar som</button></div></div>`;
  const video = $(el, 'video'), espera = $(el, '.myt-espera'), som = $(el, '.som'), li = $$(el, '.myt-et li'), cenas = $$(el, '.myt-cenas img'), rot = $(el, '.myt-rot'), titulo = $(el, '.myt-ent b');
  const r = roteiro(el, async (pausa) => {
    video.pause(); som.hidden = true; espera.hidden = false; espera.firstChild.textContent = 'Aguardando título';
    li.forEach((x) => { x.className = ''; $(x, 'i').style.width = 0; }); cenas.forEach((c) => c.classList.remove('ok')); rot.replaceChildren(); titulo.textContent = '';
    for (const c of 'A disputa entre Hórus e Seth') { titulo.textContent += c; await pausa(38); }
    for (let i = 0; i < 5; i++) {
      li[i].className = 'agora'; espera.firstChild.textContent = ETAPAS[i][1]; etapa(ETAPAS[i][0]);
      const n = i === 0 ? FALAS.length : i === 1 ? 8 : 6;
      for (let k = 0; k < n; k++) {
        if (i === 0) rot.insertAdjacentHTML('beforeend', `<p>${FALAS[k]}</p>`);
        if (i === 1) cenas[k].classList.add('ok');
        $(li[i], 'i').style.width = `${(k + 1) / n * 100}%`; await pausa(230);
      }
      li[i].className = 'feito';
    }
    etapa('pub'); espera.hidden = true; som.hidden = false; video.currentTime = 0; video.play().catch(() => {});
  });
  new IntersectionObserver(([e]) => { if (!e.isIntersecting) video.pause(); else if (espera.hidden) video.play().catch(() => {}); }, { threshold: .1 }).observe(video);
  som.addEventListener('click', () => { video.muted = !video.muted; som.textContent = video.muted ? 'Ativar som' : 'Desativar som'; });
  $(el, '[data-rep]').addEventListener('click', () => r.iniciar());
  r.iniciar();
}
