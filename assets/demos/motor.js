// O episódio pronto ao lado do roteiro. As palavras acendem com os tempos usados na animação.
import { $, $$, etapa } from './base.js';
const NOME = { hook: 'Gancho', name: 'Nome', film: 'Fato', s1: 'Passo 1', s2: 'Passo 2', s3: 'Passo 3', caveat: 'Ressalva', take: 'Conclusão', cta: 'Chamada' };
export default async function (el) {
  const R = await (await fetch(new URL('./ep42.json', import.meta.url))).json();
  el.innerHTML = `<div class="mot"><video src="../assets/video/motor.mp4" poster="../assets/img/motor-poster.webp" controls playsinline preload="none"></video><div class="mot-r">${R.map(([id, , , w], i) => `<button data-i="${i}"><small>${NOME[id] || id}</small><span>${w.map(([p, t]) => `<i data-t="${t}">${p}</i>`).join(' ')}</span></button>`).join('')}</div></div>`;
  const v = $(el, 'video'), bl = $$(el, '[data-i]'), pal = $$(el, '[data-t]').map((e) => [+e.dataset.t, e]); let ant = -1;
  const segue = () => { const t = v.currentTime + .05; let b = -1; R.forEach((s, i) => { if (t >= s[1]) b = i; }); pal.forEach(([q, e]) => e.classList.toggle('dita', q <= t)); if (b !== ant) { ant = b; bl.forEach((e, i) => e.classList.toggle('agora', i === b)); const c = $(el, '.mot-r'), a = bl[b]; if (a && c.scrollHeight > c.clientHeight + 4) c.scrollTo({ top: a.offsetTop - c.offsetTop - 60, behavior: 'smooth' }); } if (!v.paused && !v.ended) requestAnimationFrame(segue); };
  v.addEventListener('play', () => { etapa('voz', 'sin', 'cen', 'som'); segue(); }); v.addEventListener('seeked', segue); v.addEventListener('pause', () => etapa('fim')); etapa('txt');
  el.addEventListener('click', (e) => { const b = e.target.closest('[data-i]'); if (!b) return; const t = R[b.dataset.i][1] + .01; if (v.readyState) v.currentTime = t; else v.addEventListener('loadedmetadata', () => { v.currentTime = t; }, { once: true }); v.play().catch(() => {}); });
}
