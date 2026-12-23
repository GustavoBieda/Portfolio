// Módulo da primeira versão do portfólio, com dados fictícios gerados na hora.
const postStudio = (() => {
    let C = null, active = 'produto';
    const raiz = document.querySelector('[data-demo]').dataset.raiz;

    const chrome = (inner) => inner;

    const segCtl = (labels, activeIdx) => `<div class="studio-seg">${labels.map((l, i) => `<button class="${i === activeIdx ? 'on' : ''}" onclick="postStudio.seg(this)">${l}</button>`).join('')}</div>`;

    // ── Telas de entrada (fragmentos, sem hero) ──
    const forms = {
        produto: () => `
            <div class="studio-panel">
                <h4>Fonte do Produto</h4>
                ${segCtl(['Colar link', 'Shopify'], 0)}
                <label class="studio-label" style="margin-top:14px">URL do produto</label>
                <div style="display:flex;gap:10px">
                    <input class="studio-input" placeholder="https://sualoja.com/products/puca-retratil-95">
                    <button class="studio-btn gray" style="flex-shrink:0">Buscar</button>
                </div>
            </div>
            <div class="studio-panel">
                <h4>Formato</h4>
                <label class="studio-label">Tipo de post</label>
                ${segCtl(['Imagem única', 'Carrossel'], 0)}
                <div style="display:flex;gap:18px;margin-top:12px;flex-wrap:wrap">
                    <div><label class="studio-label">Proporção</label><select class="studio-select"><option>Story 9:16</option><option>Feed 4:5</option><option>Quadrado 1:1</option></select></div>
                </div>
            </div>
            <div class="studio-panel">
                <label class="studio-label teal">Observações (opcional)</label>
                <textarea class="studio-area" placeholder="Ex: destacar preço; foco em pesca de pesqueiro..."></textarea>
            </div>
            <button class="studio-btn terra"><i class="fa-solid fa-wand-magic-sparkles" style="margin-right:7px"></i>Gerar Post</button>`,
        institucional: () => `
            <div class="studio-panel">
                <h4>Pilar da Marca</h4>
                <p class="hint">Sobre o que esse post fala.</p>
                <div class="studio-pillars studio-pillars-2">
                    ${PILLARS.map((p, i) => `<div class="studio-pillar ${i === 0 ? 'on' : ''}" onclick="postStudio.pickPillar(this)"><b>${p[0]}</b><span>${p[1]}</span></div>`).join('')}
                </div>
            </div>
            <div class="studio-panel">
                <h4>Formato</h4>
                <label class="studio-label">Tipo de post</label>
                ${segCtl(['Imagem única', 'Carrossel'], 0)}
                <label class="studio-label" style="margin-top:12px">Proporção</label>
                <select class="studio-select" style="max-width:220px"><option>Feed 4:5</option><option>Story 9:16</option></select>
            </div>
            <button class="studio-btn terra"><i class="fa-solid fa-wand-magic-sparkles" style="margin-right:7px"></i>Gerar Post</button>`,
        temas: () => `
            <div class="studio-panel">
                <h4>Encontrar Temas</h4>
                <label class="studio-label teal">Sub-nicho</label>
                <select class="studio-select" style="max-width:240px"><option>Todos os nichos</option><option>Pesca esportiva</option><option>Camping / trilha</option></select>
                <label class="studio-label teal" style="margin-top:12px">Direcionamento (opcional)</label>
                <input class="studio-input" placeholder="Ex: foco em iniciantes, mitos, erros comuns...">
            </div>
            <div class="studio-panel" style="background:#faf7f0;border-style:dashed">
                <label class="studio-label" style="margin-bottom:10px">Temas sugeridos <span style="color:#b8b0a0">· clique pra gerar</span></label>
                <div class="studio-theme on"><b>Cedo é sempre melhor pra pescar?</b><span>Desmonta o mito do amanhecer com ciência do comportamento do peixe.</span></div>
                <div class="studio-theme"><b>Trava de rosca x trava de mola</b><span>Qual segura de verdade na hora do peixe grande.</span></div>
                <div class="studio-theme"><b>Pressão atmosférica e pesca</b><span>Por que peixe some quando a frente fria chega.</span></div>
            </div>
            <button class="studio-btn dark"><i class="fa-solid fa-magnifying-glass" style="margin-right:7px"></i>Encontrar mais</button>`,
    };
    const PILLARS = [
        ['Manifesto da marca', 'Trecho do manifesto: "Mateiro é quem conhece o caminho — e divide."'],
        ['De mateiro pra mateiro', 'Conversa de igual pra igual. Tira a marca do pedestal.'],
        ['Curadoria honesta', 'Só entra produto que a gente usaria. Catálogo enxuto.'],
        ['Valores', 'Honestidade, cuidado, acesso e comunidade.'],
        ['Quem é a Mateiros', 'Nasceu da vontade de juntar quem gosta de estar fora.'],
        ['Bastidores / cuidado', 'Pós-venda com pessoa de verdade, troca tranquila.'],
    ];

    // ── Resultado: mockup do Instagram (coluna única) ──
    const RESULTS = {
        produto: {
            img: `${raiz}assets/img/studio-produto.webp`,
            grad: 'linear-gradient(120deg,#2f3a22 0%,#5a6238 45%,#8a8348 100%)',
            overlay: `<div class="ig-overlay" style="justify-content:flex-end;align-items:center;text-align:right"><div style="font-family:Georgia,serif;color:#e8d9a8;font-size:30px;line-height:1.1;text-shadow:0 2px 12px rgba(0,0,0,.5)">Puçá<br>Retrátil<br>95 cm</div></div>`,
            paras: [
                'Puçá Retrátil Sougayilang 95 cm, cabo telescópico com trava por rosca.',
                'A gente trouxe esse puçá pra quem sabe como é: você cansa o peixe na linha, traz ele pra perto, e na última hora perde. Uma hora de pesca. Embora.',
                'Esse aqui resolve isso. Dobrado, cabe no porta-malas. Aberto, vira uma rede de 95 cm que recolhe peixe de até 4 kg sem drama.',
                'O aro é alumínio reforçado, não entorta. A rede é nylon de malha fina: não machuca o peixe e não enrosca anzol. O cabo trava por rosca de verdade.',
                'R$ 117,90. Se quiser saber mais, é só chamar a gente. De mateiro pra mateiro.',
            ],
            tags: '#mateiros #puçá #puçáretrátil #pescaesportiva #pescabrasil #equipamentodepesca #dicadepesca #pescador #carpafishing #tilápia #jalapão #outdoorbrasil',
            date: '3 de junho',
        },
        institucional: {
            img: `${raiz}assets/img/studio-institucional.webp`,
            grad: 'linear-gradient(180deg,#c98a4a 0%,#8a6a3e 40%,#2a2418 100%)',
            overlay: `<div class="ig-overlay" style="align-items:flex-end"><div style="font-family:Georgia,serif;color:#f7f1e6;font-size:30px;line-height:1.12;text-shadow:0 2px 12px rgba(0,0,0,.6)">Quem é da<br>mata, sabe.</div></div>`,
            paras: [
                'Mateiro não é título. É jeito de andar.',
                'É quem conhece o caminho, e divide. Quem sabe que rio bom é o que ainda guarda silêncio. Que a mata boa ensina sem dizer nada.',
                'A Mateiros nasceu disso. Não de prateleira, não de catálogo. De gente que foi, que errou, que aprendeu e voltou pra contar.',
                'A gente não é só uma loja. É uma turma. E turma boa você reconhece na primeira conversa, porque ela te ouve antes de te vender qualquer coisa.',
                'Se você é da mata, já sabe. Se tá chegando agora, bem-vindo. De mateiro pra mateiro.',
            ],
            tags: '#mateiros #demateiropramateiro #amataensina #pescaesportiva #trilhascamping #outdoorbrasil #jalapao #naturezabrasil #vidaaoarlivre #aventura #matosim',
            date: '3 de junho',
        },
        temas: {
            img: `${raiz}assets/img/studio-temas.webp`,
            grad: 'linear-gradient(180deg,#3a4a5a 0%,#5a5a4a 45%,#1a1c16 100%)',
            carousel: true,
            overlay: `<div class="ig-overlay" style="align-items:flex-start"><div style="font-family:Georgia,serif;color:#f2ede2;font-size:21px;line-height:1.22;text-shadow:0 2px 12px rgba(0,0,0,.6)"><span style="font-size:12px;font-family:'Oswald',sans-serif;text-transform:uppercase;letter-spacing:.05em;display:block;margin-bottom:8px;color:#d8c9a0">Mateiros</span>Cedo é sempre melhor pra pescar?<br>Não necessariamente.</div></div>`,
            paras: [
                'Todo pescador de lei já ouviu: "tem que chegar antes do sol." E não tá errado, mas também não tá completo.',
                'A ciência explica: o comportamento do peixe muda com a temperatura da água, a pressão atmosférica e a claridade. De manhã cedo, a água mais fresca e o oxigênio mais alto favorecem a atividade. Mas isso vale mais pra dias quentes.',
                'No inverno? O peixe prefere o meio da manhã. Em dias nublados? O pôr do sol vira uma janela tão boa quanto o amanhecer. Espécie também conta.',
                'O mito não é que "cedo é bom", é que "cedo é sempre melhor". Não é. A melhor hora é a hora certa pra aquele dia, aquela água, aquele peixe.',
                'A gente tá sempre por aqui se quiser trocar ideia. De mateiro pra mateiro.',
            ],
            tags: '#mateiros #pescaesportiva #dicasdepesca #pescador #comportamentodopeixe #curiosidadesdepesca #melhorhoradepescar #temperaturadaagua #demateiropramateiro #pescacomciencia',
            date: '3 de junho',
        },
    };

    function igResult(id) {
        const r = RESULTS[id];
        const caption = r.paras.map((p, i) => i === 0
            ? `<p><span class="u">mateiros.outdoor</span>${p}</p>`
            : `<p>${p}</p>`).join('') + `<p class="ig-tags">${r.tags}</p>`;
        const carouselUi = r.carousel
            ? `<div style="position:absolute;right:12px;top:50%;transform:translateY(-50%);width:24px;height:24px;border-radius:50%;background:rgba(255,255,255,.85);display:flex;align-items:center;justify-content:center;color:#333"><i class="fa-solid fa-chevron-right" style="font-size:10px"></i></div>
               <div style="position:absolute;bottom:10px;left:50%;transform:translateX(-50%);display:flex;gap:5px"><span style="width:5px;height:5px;border-radius:50%;background:#fff"></span><span style="width:5px;height:5px;border-radius:50%;background:rgba(255,255,255,.5)"></span><span style="width:5px;height:5px;border-radius:50%;background:rgba(255,255,255,.5)"></span></div>`
            : '';
        // <img> real com fallback: se carregar, esconde o overlay de texto;
        // se falhar (arquivo ainda não existe), mantém o gradiente + texto.
        return `<div class="ig ig-stack">
            <div class="ig-media" style="background:${r.grad}">
                <img src="${r.img}" alt="Post ${id}" width="755" height="945" loading="lazy">
                ${r.overlay}${carouselUi}
            </div>
            <div class="ig-side">
                <div class="ig-head">
                    <div class="ig-ava">M</div>
                    <div style="flex:1"><span class="ig-user">mateiros.outdoor</span></div>
                    <span class="ig-follow">Seguir</span>
                    <i class="fa-solid fa-ellipsis" style="color:#262626;font-size:14px;margin-left:6px"></i>
                </div>
                <div class="ig-caption">${caption}</div>
                <div class="ig-actions">
                    <i class="fa-regular fa-heart"></i><i class="fa-regular fa-comment"></i><i class="fa-regular fa-paper-plane"></i>
                    <i class="fa-regular fa-bookmark save"></i>
                </div>
                <div class="ig-foot">Seja a primeira pessoa a <b>curtir isso</b> · ${r.date}</div>
            </div>
        </div>`;
    }

    const MODES = [['produto', '01 · Produtos'], ['institucional', '02 · Institucional'], ['temas', '03 · Temas']];
    const SUBS = {
        produto: 'Cola o link do produto ou escolhe da Shopify. A gente recompõe a foto no estilo Mateiros.',
        institucional: 'Posts de marca a partir da estratégia Mateiros. Escolhe um pilar e a gente escreve no tom.',
        temas: 'A gente encontra temas do nicho com cara de viralizar. Escolhe um e vira post pronto.',
    };

    function view() {
        return `<div class="studio">
            <div class="studio-eyebrow">Studio de Conteúdo · <b>De mateiro pra mateiro</b></div>
            <h3 class="studio-h1">Crie posts no jeito da Mateiros</h3>
            <p class="studio-lead">${SUBS[active]}</p>
            <div class="studio-tabs">${MODES.map(([id, l]) => `<button class="${id === active ? 'on' : ''}" onclick="postStudio.go('${id}')">${l}</button>`).join('')}</div>
            <div class="studio-showcase">
                <div class="studio-pane">
                    <span class="pane-tag"><i class="fa-solid fa-sliders"></i> A tela do app</span>
                    ${forms[active]()}
                </div>
                <div class="studio-pane">
                    <span class="pane-tag terra"><i class="fa-solid fa-arrow-right-long"></i> O post gerado</span>
                    ${igResult(active)}
                </div>
            </div>
        </div>`;
    }

    function go(mode) {
        active = mode;
        if (!C) return;
        C.innerHTML = chrome(view());
        
    }
    function seg(btn) { [...btn.parentElement.children].forEach(b => b.classList.remove('on')); btn.classList.add('on'); }
    function pickPillar(el) { [...el.parentElement.children].forEach(p => p.classList.remove('on')); el.classList.add('on'); }
    function render(container) { C = container; active = 'produto'; go('produto'); }

    return { render, go, seg, pickPillar };
})();

window.postStudio = postStudio;
export default (el) => { postStudio.render(el); globalThis.etapaAtual = ['cop', 'img', 'pos']; dispatchEvent(new CustomEvent('etapa', { detail: ['cop', 'img', 'pos'] })); };
