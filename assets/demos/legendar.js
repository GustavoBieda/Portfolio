import { $, $$, etapa } from './base.js';

// Transcrição real do vídeo, palavra por palavra [texto, início, fim], e os estilos do app.
const FALA = [[["Esse",0,0.32],["homem",0.32,0.64],["devorou",0.64,1.2],["o",1.2,1.44],["próprio",1.44,1.84],["corpo",1.84,2.16],["por",2.16,2.4],["uma",2.4,2.64],["maldição",2.64,3.2],["divina.",3.2,4]],[["Erisícton",4.4,5.2],["era",5.2,5.44],["rei,",5.44,6.08],["rico,",6.24,6.88],["poderoso",6.88,7.28],["e",7.28,7.6],["sem",7.6,7.84],["medo",7.84,8.08],["dos",8.08,8.32],["deuses.",8.32,8.64]],[["Mas",9.149,9.469],["ele",9.469,9.709],["queria",9.709,10.029],["mais",10.029,10.269],["madeira,",10.269,10.909],["mais",10.909,11.069],["terra,",11.069,11.549],["mais",11.549,11.789],["glória",11.789,12.109],["para",12.109,12.429],["si.",12.429,12.989]],[["No",13.149,13.389],["bosque",13.389,13.709],["sagrado",13.709,14.189],["havia",14.189,14.509],["carvalho",14.749,15.149],["onde",15.149,15.389],["vivia",15.389,15.709],["uma",15.709,15.949],["ninfa.",15.949,16.349]]];
const MODELOS = {
  lima: { nome: 'Lima', f: 'Montserrat', p: 900, t: 86, cor: '#D4FF3F', borda: 8, n: 3, y: 68, up: 1 },
  youtuber: { nome: 'YouTuber', f: 'Luckiest Guy', p: 400, t: 92, cor: '#FFE14D', borda: 11, n: 2, y: 66, up: 1 },
  caixa: { nome: 'Caixa', f: 'Poppins', p: 900, t: 76, cor: '#D4FF3F', borda: 6, n: 3, y: 68, up: 1, caixa: 1 },
  impacto: { nome: 'Impacto', f: 'Anton', p: 400, t: 96, cor: '#FF4D4D', borda: 7, n: 2, y: 66, up: 1 },
  podcast: { nome: 'Podcast', f: 'Kanit', p: 700, t: 60, cor: '#D4FF3F', borda: 0, n: 5, y: 78, fundo: 1 },
  cinema: { nome: 'Cinema', f: 'DM Serif Display', p: 400, t: 80, cor: '#F2C14E', borda: 0, n: 4, y: 74 },
};

export default function (el) {
  const p = el.dataset.raiz;
  document.head.insertAdjacentHTML('beforeend', '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Anton&family=DM+Serif+Display&family=Kanit:wght@700&family=Luckiest+Guy&family=Montserrat:wght@900&family=Poppins:wght@900&display=swap">');
  el.innerHTML = `
    <div class="leg"><div class="celular"><video src="${p}assets/video/legendar.mp4" poster="${p}assets/img/legendar-poster.webp" playsinline loop muted preload="metadata"></video><div class="leg-cap"></div><button class="som">Ativar som</button></div>
      <div class="leg-lado"><div class="d-abas" role="group" aria-label="Legenda"><button data-l="1">Com legenda</button><button data-l="0">Vídeo original</button></div>
        <h4>Modelo</h4><div class="leg-mod" role="group" aria-label="Modelo">${Object.entries(MODELOS).map(([k, m]) => `<button data-m="${k}" style="font-family:'${m.f}';font-weight:${m.p}">${m.nome}</button>`).join('')}</div>
        <h4>Transcrição</h4><p class="leg-txt">${FALA.flat().map((w, i) => `<button data-t="${w[1]}" data-i="${i}">${w[0]}</button>`).join(' ')}</p><p class="d-dica">Clique numa palavra para ir até ela.</p></div></div>`;
  const video = $(el, 'video'), cap = $(el, '.leg-cap'), som = $(el, '.som'), pal = $$(el, '.leg-txt button');
  let m = 'lima', com = true, chave = '';
  const pintar = () => {
    const s = MODELOS[m], agora = video.currentTime; let i = 0, bloco, ativa = -1;
    for (const frase of FALA) {
      for (let k = 0; k < frase.length; k += s.n) { const b = frase.slice(k, k + s.n); if (agora >= b[0][1] && agora < b.at(-1)[2] + .15) { bloco = b; ativa = b.findLastIndex((w) => agora >= w[1]); i += k + ativa; break; } }
      if (bloco) break; i += frase.length;
    }
    const nova = `${m}${com}${bloco ? i : ''}`;
    if (nova === chave) return; chave = nova;
    pal.forEach((b, k) => b.classList.toggle('on', !!bloco && k === i));
    cap.hidden = !com || !bloco; if (cap.hidden) return;
    const u = video.clientWidth / 1080;
    cap.style.cssText = `top:${s.y}%;font:${s.p} ${s.t * u}px/1.15 '${s.f}',sans-serif;text-transform:${s.up ? 'uppercase' : 'none'};-webkit-text-stroke:${s.borda * u}px #000;`;
    cap.innerHTML = `<span class="${s.fundo ? 'fundo' : ''}">${bloco.map((w, k) => `<b class="${k === ativa ? 'on' : ''}" style="${k === ativa ? (s.caixa ? `background:${s.cor};color:#0b0b0e;-webkit-text-stroke:0;border-radius:.16em;padding:0 .14em` : `color:${s.cor}`) : ''}">${w[0]}</b>`).join(' ')}</span>`;
  };
  const marcar = () => { $$(el, '[data-m]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.m === m)); $$(el, '[data-l]').forEach((b) => b.setAttribute('aria-pressed', !!+b.dataset.l === com)); chave = ''; pintar(); };
  const laco = () => { pintar(); if (!video.paused) requestAnimationFrame(laco); };
  video.addEventListener('play', laco); video.addEventListener('seeked', pintar); new ResizeObserver(() => { chave = ''; pintar(); }).observe(video);
  new IntersectionObserver(([e]) => (e.isIntersecting ? video.play().catch(() => {}) : video.pause()), { threshold: .25 }).observe(video);
  el.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b === som) { video.muted = !video.muted; som.textContent = video.muted ? 'Ativar som' : 'Desativar som'; }
    if (b.dataset.m) { m = b.dataset.m; com = true; marcar(); etapa('edi', 'pre'); }
    if (b.dataset.l) { com = !!+b.dataset.l; marcar(); }
    if (b.dataset.t) { video.currentTime = +b.dataset.t + .01; etapa('tra', 'edi'); }
  });
  marcar(); etapa('edi', 'pre');
}
