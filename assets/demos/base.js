// Utilidades das demos: roteiro que roda sozinho, pausa fora da tela e pode ser reiniciado.
export const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const $ = (raiz, s) => raiz.querySelector(s);
export const $$ = (raiz, s) => [...raiz.querySelectorAll(s)];
export const reais = (v, casas = 0) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', minimumFractionDigits: casas, maximumFractionDigits: casas });
export const etapa = (...ids) => { globalThis.etapaAtual = ids; dispatchEvent(new CustomEvent('etapa', { detail: ids })); };

export function visivel(el) {
  const s = { ok: false };
  new IntersectionObserver(([e]) => { s.ok = e.isIntersecting; }, { threshold: .15 }).observe(el);
  return s;
}

const CANCELADO = Symbol('cancelado');
export function roteiro(el, cena) {
  const vis = visivel(el);
  let vez = 0;
  const iniciar = async (...args) => {
    const minha = ++vez;
    const pausa = async (ms) => {
      let falta = calmo ? 0 : ms;
      do {
        await new Promise((r) => setTimeout(r, Math.min(80, falta)));
        if (minha !== vez) throw CANCELADO;
        if (vis.ok && !document.hidden) falta -= 80;
      } while (falta > 0 || !vis.ok);
    };
    try { await cena(pausa, ...args); } catch (e) { if (e !== CANCELADO) throw e; }
  };
  return { iniciar, parar: () => { vez++; } };
}
