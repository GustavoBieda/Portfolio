// Módulo da primeira versão do portfólio, com dados fictícios gerados na hora.
const salesDash = (() => {
    const PRIMARY = 'var(--accent)', TERTIARY = 'var(--cyan)', ERROR = 'var(--red)', MUTED = 'var(--muted)';
    const SEM = { open: TERTIARY, won: PRIMARY, lost: ERROR };
    const STAGES = [
        { id: 'NEW', name: 'Lead', semantic: 'open' },
        { id: 'PREPARATION', name: 'Assumir Conversa', semantic: 'open' },
        { id: 'PREPAYMENT_INVOICE', name: 'Reunião Marcada', semantic: 'open' },
        { id: 'EXECUTING', name: 'Reunião Realizada', semantic: 'open' },
        { id: 'FINAL_INVOICE', name: 'Proposta Enviada', semantic: 'open' },
        { id: 'UC_STANDBY', name: 'Stand-by', semantic: 'open' },
        { id: 'WON', name: 'Negócios Fechados', semantic: 'won' },
        { id: 'LOSE', name: 'Negócios Perdidos', semantic: 'lost' },
    ];
    const FUNNEL = [
        { id: 'NEW', label: 'Lead' },
        { id: 'PREPARATION', label: 'Assumir Conversa' },
        { id: 'PREPAYMENT_INVOICE', label: 'Reunião Marcada' },
        { id: 'EXECUTING', label: 'Reunião Realizada' },
        { id: 'FINAL_INVOICE', label: 'Proposta Enviada' },
        { id: 'WON', label: 'Vendas' },
    ];
    // degradê verde → ciano ao longo do funil (era rosa → roxo)
    const FCOLORS = ['#9cff93', '#7cf0ac', '#5ee2c8', '#43d4de', '#2ec7ec', '#8af2ff'];
    const REPS = ['Ana Prado', 'Bruno Reis', 'Carla Nunes', 'Diego Melo'];
    const COMPANIES = ['Mercado Aurora', 'Padaria Sol Nascente', 'Transportes Vale Azul', 'Floricultura Raiz', 'Clínica Bem-Estar', 'Distribuidora Pinhal', 'Café do Largo', 'Lavanderia Clara', 'Ótica Horizonte', 'Construtora Serra Alta', 'Papelaria Central', 'Farmácia Boa Vida', 'Móveis Tamboré', 'Hortifruti Quintal', 'Gráfica Pontual', 'Pet Shop Amigo'];

    const stageById = Object.fromEntries(STAGES.map(s => [s.id, s]));
    const fmt = v => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
    const fmtK = v => Math.abs(v) >= 1000 ? `${(v / 1000).toFixed(v % 1000 === 0 ? 0 : 1)}K` : String(v);
    const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

    function makeRng(seed) {
        let s = seed;
        return () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; };
    }

    let DEALS = null; // cache

    function weightedStage(rng, monthsAgo) {
        const recent = monthsAgo === 0;
        // Taxa de fechamento realista de SDR (win rate ~35-45% entre as
        // fechadas). LOSE > WON garante perdas visíveis em todo período.
        const w = [
            ['NEW', recent ? 30 : 20], ['PREPARATION', recent ? 12 : 10],
            ['PREPAYMENT_INVOICE', recent ? 9 : 10], ['EXECUTING', recent ? 8 : 10],
            ['FINAL_INVOICE', recent ? 8 : 9], ['UC_STANDBY', recent ? 4 : 5],
            ['WON', recent ? 14 : 14], ['LOSE', recent ? 15 : 22],
        ];
        const total = w.reduce((s, x) => s + x[1], 0);
        let r = rng() * total;
        for (const [id, wt] of w) { r -= wt; if (r <= 0) return id; }
        return 'NEW';
    }

    function buildDeals() {
        if (DEALS) return DEALS;
        const rng = makeRng(20260602);
        const pick = a => a[Math.floor(rng() * a.length)];
        const between = (mn, mx) => mn + rng() * (mx - mn);
        const now = new Date();
        const deals = [];
        let id = 1000;
        // Reduzido: menos negociações por mês que o original (leve, gerado 1x)
        for (let m = 0; m < 6; m++) {
            const count = m === 0 ? 38 : Math.max(12, 30 - m * 4);
            const monthStart = new Date(now.getFullYear(), now.getMonth() - m, 1);
            const monthEnd = m === 0 ? now : new Date(now.getFullYear(), now.getMonth() - m + 1, 0, 23, 59, 59);
            for (let i = 0; i < count; i++) {
                let created;
                if (m === 0 && i < 12) created = new Date(now.getTime() - Math.floor(rng() * (i < 4 ? 1 : 7)) * 86400000);
                else created = new Date(monthStart.getTime() + rng() * (monthEnd.getTime() - monthStart.getTime()));
                if (created > now) created = now;
                const stageId = weightedStage(rng, m);
                const stage = stageById[stageId];
                const advanced = ['EXECUTING', 'FINAL_INVOICE', 'WON', 'UC_STANDBY'].includes(stageId);
                const value = (stageId === 'NEW' && rng() < 0.7) ? 0
                    : Math.round(between(advanced ? 8000 : 1500, advanced ? 90000 : 30000) / 100) * 100;
                const ageDays = Math.max(0, Math.floor((now - created) / 86400000));
                const inStageDays = Math.min(ageDays, Math.floor(Math.pow(rng(), 2.2) * 35));
                deals.push({
                    id: String(id++), title: pick(COMPANIES), stageId, stageName: stage.name,
                    semantic: stage.semantic, value, assignedName: pick(REPS),
                    createdAt: created.toISOString(),
                    enteredStageAt: new Date(Date.now() - inStageDays * 86400000).toISOString(),
                });
            }
        }
        DEALS = deals;
        return deals;
    }

    function inPeriod(iso, period) {
        const d = new Date(iso), now = new Date();
        if (period === 'all') return true;
        if (period === 'day') return d.toDateString() === now.toDateString();
        if (period === 'week') {
            const sun = new Date(now.getFullYear(), now.getMonth(), now.getDate() - now.getDay());
            const sat = new Date(sun.getFullYear(), sun.getMonth(), sun.getDate() + 6, 23, 59, 59, 999);
            return d >= sun && d <= sat;
        }
        if (period === 'month') return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
        return true;
    }

    function metricsOf(arr) {
        const sum = a => a.reduce((s, d) => s + d.value, 0);
        const won = arr.filter(d => d.semantic === 'won');
        const lost = arr.filter(d => d.semantic === 'lost');
        const open = arr.filter(d => d.semantic === 'open');
        return {
            leads: arr.length, openValue: sum(open), wonValue: sum(won),
            wonCount: won.length, lostCount: lost.length, openCount: open.length,
            // conversão = vendas / total de leads (mesma métrica do funil)
            conversion: arr.length > 0 ? (won.length / arr.length) * 100 : 0,
            ticket: won.length > 0 ? sum(won) / won.length : 0,
        };
    }

    function buildWindows(period) {
        const now = new Date(), wins = [];
        if (period === 'day') {
            for (let i = 6; i >= 0; i--) {
                const s = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
                wins.push({ start: s.getTime(), end: new Date(s.getFullYear(), s.getMonth(), s.getDate(), 23, 59, 59, 999).getTime() });
            }
        } else if (period === 'week') {
            const sun = new Date(now.getFullYear(), now.getMonth(), now.getDate() - now.getDay());
            for (let i = 5; i >= 0; i--) {
                const s = new Date(sun.getFullYear(), sun.getMonth(), sun.getDate() - i * 7);
                wins.push({ start: s.getTime(), end: new Date(s.getFullYear(), s.getMonth(), s.getDate() + 6, 23, 59, 59, 999).getTime() });
            }
        } else if (period === 'month') {
            for (let i = 5; i >= 0; i--) {
                const s = new Date(now.getFullYear(), now.getMonth() - i, 1);
                wins.push({ start: s.getTime(), end: new Date(now.getFullYear(), now.getMonth() - i + 1, 0, 23, 59, 59, 999).getTime() });
            }
        } else return null;
        return wins;
    }

    function seriesFor(deals, period, key) {
        const wins = buildWindows(period);
        if (!wins) return null;
        return wins.map(w => metricsOf(deals.filter(d => {
            const t = new Date(d.createdAt).getTime();
            return t >= w.start && t <= w.end;
        }))[key]);
    }

    function sparkline(data, up) {
        if (!data || data.length < 2) return '';
        const w = 66, h = 22, pad = 2;
        const min = Math.min(...data), max = Math.max(...data), range = (max - min) || 1;
        const pts = data.map((v, i) => {
            const x = pad + (i / (data.length - 1)) * (w - 2 * pad);
            const y = h - pad - ((v - min) / range) * (h - 2 * pad);
            return `${x.toFixed(1)},${y.toFixed(1)}`;
        }).join(' ');
        return `<svg width="${w}" height="${h}" style="flex-shrink:0"><polyline points="${pts}" fill="none" stroke="${up ? PRIMARY : ERROR}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
    }

    const COMPARE = { day: 'ontem', week: 'semana anterior', month: 'mês anterior', all: '' };

    function kpiCard(icon, tint, label, value, sub, series, compareLabel, fmtVal) {
        let deltaHtml = `<p style="font-size:11px;color:${MUTED};margin-top:4px">${sub}</p>`;
        if (series && series.length >= 2) {
            const cur = series[series.length - 1], prev = series[series.length - 2];
            let delta = 0, up = true;
            if (prev !== 0) { delta = ((cur - prev) / Math.abs(prev)) * 100; up = delta >= 0; }
            else if (cur > 0) { delta = 100; }
            const col = up ? PRIMARY : ERROR;
            const arrow = up ? 'fa-arrow-up' : 'fa-arrow-down';
            deltaHtml = `<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:8px">
                <div style="min-width:0">
                    <span style="display:inline-flex;align-items:center;gap:2px;font-size:11px;font-weight:600;font-family:'JetBrains Mono',monospace;color:${col}">
                        <i class="fa-solid ${arrow}" style="font-size:9px"></i>${Math.abs(delta).toFixed(0)}%</span>
                    ${compareLabel ? `<span style="font-size:9px;color:${MUTED};margin-left:4px">vs ${compareLabel}</span>` : ''}
                    <p style="font-size:9px;color:${MUTED};opacity:.7;margin-top:2px">anterior: ${fmtVal(prev)}</p>
                </div>${sparkline(series, up)}</div>`;
        }
        return `<div class="dash-kpi">
            <div style="display:flex;align-items:center;gap:8px;margin-bottom:10px">
                <div style="width:30px;height:30px;border-radius:8px;display:flex;align-items:center;justify-content:center;background:${tint}">
                    <i class="fa-solid ${icon}" style="color:color-mix(in srgb, ${tint.replace('0.15', '1')} 62%, var(--text));font-size:13px"></i></div>
                <p style="font-size:11px;color:${MUTED}">${label}</p>
            </div>
            <p class="dash-kpi-val">${value}</p>${deltaHtml}</div>`;
    }

    function relTime(iso) {
        const s = Math.floor((Date.now() - new Date(iso)) / 1000);
        if (s < 60) return `há ${s}s`;
        const m = Math.floor(s / 60); if (m < 60) return `há ${m}min`;
        const h = Math.floor(m / 60); if (h < 24) return `há ${h}h`;
        return `há ${Math.floor(h / 24)}d`;
    }

    function render(container, period) {
        const deals = buildDeals();
        period = period || 'month';
        const filtered = deals.filter(d => inPeriod(d.createdAt, period));
        const M = metricsOf(filtered);
        const cmp = COMPARE[period];

        // ── KPIs ──
        const kpis = `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px">
            ${kpiCard('fa-user-plus', 'rgba(255,105,180,0.15)', 'Leads criados', String(M.leads), 'no período', seriesFor(deals, period, 'leads'), cmp, v => String(Math.round(v)))}
            ${kpiCard('fa-sack-dollar', 'rgba(138,242,255,0.15)', 'Pipeline aberto', fmt(M.openValue), `${M.openCount} negociações`, seriesFor(deals, period, 'openValue'), cmp, fmt)}
            ${kpiCard('fa-trophy', 'rgba(156,255,147,0.15)', 'Ganhas', fmt(M.wonValue), `${M.wonCount} fechadas`, seriesFor(deals, period, 'wonValue'), cmp, fmt)}
            ${kpiCard('fa-bullseye', 'rgba(177,140,255,0.15)', 'Conversão', `${Math.round(M.conversion)}%`, `${M.wonCount} vendas de ${M.leads} leads`, seriesFor(deals, period, 'conversion'), cmp, v => `${Math.round(v)}%`)}
            ${kpiCard('fa-arrow-trend-up', 'rgba(156,255,147,0.15)', 'Ticket médio', fmt(M.ticket), `base ${M.wonCount} ganhas`, seriesFor(deals, period, 'ticket'), cmp, fmt)}
        </div>`;

        // ── Funil ──
        const idxOf = sid => { const i = FUNNEL.findIndex(s => s.id === sid); return i === -1 ? 0 : i; };
        const fdata = FUNNEL.map((stage, i) => {
            const reached = filtered.filter(d => idxOf(d.stageId) >= i);
            return { ...stage, current: filtered.filter(d => d.stageId === stage.id).length, reached: reached.length, reachedValue: reached.reduce((s, d) => s + d.value, 0) };
        });
        const maxR = Math.max(1, fdata[0].reached);
        const wFor = r => 46 + 54 * Math.sqrt(r / maxR);
        const overall = fdata[0].reached > 0 ? Math.round((fdata[fdata.length - 1].reached / fdata[0].reached) * 100) : 0;
        let funnelRows = '';
        fdata.forEach((st, i) => {
            if (i > 0) {
                const prev = fdata[i - 1];
                const conv = prev.reached > 0 ? Math.round((st.reached / prev.reached) * 100) : 0;
                const cc = conv >= 50 ? PRIMARY : conv >= 20 ? 'var(--amber)' : ERROR;
                funnelRows += `<div style="display:flex;justify-content:center;padding:5px 0">
                    <span style="display:inline-flex;align-items:center;gap:4px;font-size:10px;font-weight:500;padding:2px 9px;border-radius:999px;background:var(--panel-2);border:1px solid var(--line-2)">
                        <i class="fa-solid fa-chevron-down" style="font-size:8px;color:${MUTED}"></i><span style="color:${cc};font-family:'JetBrains Mono',monospace">${conv}%</span><span style="color:${MUTED}">conversão</span></span></div>`;
            }
            const topW = wFor(st.reached);
            const next = fdata[i + 1];
            const botW = next ? wFor(next.reached) : topW * 0.62;
            const lt = (100 - topW) / 2, lb = (100 - botW) / 2;
            const clip = `polygon(${lt}% 0, ${100 - lt}% 0, ${100 - lb}% 100%, ${lb}% 100%)`;
            // conteúdo preso à largura da base (parte mais estreita) → nunca vaza do funil
            const contentW = Math.min(topW, botW);
            funnelRows += `<div class="dash-funnel-row">
                <div style="position:absolute;inset:0;clip-path:${clip};background:linear-gradient(180deg, ${FCOLORS[i]} 0%, ${FCOLORS[i]}cc 100%)"></div>
                <div style="position:absolute;top:0;bottom:0;left:50%;transform:translateX(-50%);width:${contentW}%;display:flex;align-items:center;justify-content:space-between;gap:14px;color:#04220a">
                    <span style="font-size:13px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${st.label}</span>
                    <div style="flex-shrink:0;display:flex;align-items:baseline;gap:6px">
                        <span style="font-size:17px;font-weight:800;font-family:'JetBrains Mono',monospace">${st.reached}</span>
                        <span style="font-size:10px;font-weight:600;opacity:.85">${fmt(st.reachedValue)}</span></div></div></div>`;
        });
        const funnelDetail = fdata.map((st, i) => `<div style="text-align:center">
            <span style="display:inline-block;width:8px;height:8px;border-radius:999px;margin-bottom:4px;background:${FCOLORS[i]}"></span>
            <p style="font-size:15px;font-weight:800;font-family:'JetBrains Mono',monospace;line-height:1">${st.current}</p>
            <p style="font-size:9px;color:${MUTED};margin-top:3px;line-height:1.2">${st.label}</p></div>`).join('');
        const funnel = `<div class="dash-glass" style="padding:20px">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:18px">
                <div><h3 style="font-weight:600;font-size:14px">Funil de Vendas</h3>
                    <p style="font-size:11px;color:${MUTED};margin-top:2px">Negociações que alcançaram cada etapa</p></div>
                <div style="text-align:right"><p style="font-size:22px;font-weight:800;color:${PRIMARY};line-height:1;font-family:'JetBrains Mono',monospace">${overall}%</p>
                    <p style="font-size:9px;color:${MUTED};margin-top:3px">Conversão total</p></div></div>
            <div style="max-width:520px;margin:0 auto">${funnelRows}</div>
            <div style="margin-top:18px;padding-top:16px;border-top:1px solid var(--line-2);display:grid;grid-template-columns:repeat(6,1fr);gap:8px">${funnelDetail}</div></div>`;

        // ── Distribuição por etapa ──
        const distMap = {};
        STAGES.forEach(s => distMap[s.id] = { name: s.name, semantic: s.semantic, count: 0, value: 0 });
        filtered.forEach(d => { const c = distMap[d.stageId]; if (c) { c.count++; c.value += d.value; } });
        const distRows = Object.values(distMap);
        const distMax = Math.max(1, ...distRows.map(r => r.count));
        const dist = `<div class="dash-glass" style="padding:20px">
            <h3 style="font-weight:600;font-size:14px">Distribuição por Etapa</h3>
            <p style="font-size:11px;color:${MUTED};margin:2px 0 16px">Situação atual</p>
            <div style="display:flex;flex-direction:column;gap:11px">${distRows.map(r => `
                <div><div style="display:flex;justify-content:space-between;font-size:11px;margin-bottom:4px">
                    <span style="font-weight:500;display:flex;align-items:center;gap:6px"><span style="width:7px;height:7px;border-radius:999px;background:${SEM[r.semantic]}"></span>${r.name}</span>
                    <span style="color:${MUTED};font-family:'JetBrains Mono',monospace">${r.count} · ${fmt(r.value)}</span></div>
                <div class="dash-bar-track"><div class="dash-bar-fill" style="width:${(r.count / distMax) * 100}%;background:${SEM[r.semantic]};opacity:.85"></div></div></div>`).join('')}</div></div>`;

        // ── Feed em tempo real ──
        const feedItems = [...filtered].sort((a, b) => new Date(b.enteredStageAt) - new Date(a.enteredStageAt)).slice(0, 12);
        const feed = `<div class="dash-glass" style="padding:20px">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px">
                <div><h3 style="font-weight:600;font-size:14px">Atividade em tempo real</h3>
                    <p style="font-size:11px;color:${MUTED};margin-top:2px">Últimas movimentações</p></div>
                <i class="fa-solid fa-wave-square" style="color:${PRIMARY};font-size:13px"></i></div>
            <div class="dash-feed" style="display:flex;flex-direction:column;gap:11px">${feedItems.map((d, i) => {
                const act = i % 5 === 0 ? ['fa-plus', PRIMARY, 'Nova negociação'] : i % 11 === 0 ? ['fa-trash', ERROR, 'Removida'] : ['fa-pen', TERTIARY, `Movida para ${d.stageName}`];
                return `<div style="display:flex;align-items:flex-start;gap:10px">
                    <div style="width:26px;height:26px;border-radius:8px;display:flex;align-items:center;justify-content:center;flex-shrink:0;background:var(--panel-2)"><i class="fa-solid ${act[0]}" style="font-size:11px;color:${act[1]}"></i></div>
                    <div style="min-width:0;flex:1"><p style="font-size:11px;font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(d.title)}</p>
                        <p style="font-size:10px;color:${MUTED};white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${act[2]} · ${esc(d.assignedName)}</p></div>
                    <span style="font-size:9px;color:${MUTED};flex-shrink:0;font-family:'JetBrains Mono',monospace">${relTime(d.enteredStageAt)}</span></div>`;
            }).join('')}</div></div>`;

        // ── Ranking por colaborador ──
        const repMap = {};
        filtered.forEach(d => {
            const k = d.assignedName;
            const r = repMap[k] || (repMap[k] = { name: k, total: 0, won: 0, lost: 0, wonValue: 0 });
            r.total++;
            if (d.semantic === 'won') { r.won++; r.wonValue += d.value; }
            else if (d.semantic === 'lost') r.lost++;
        });
        const reps = Object.values(repMap).map(r => ({ ...r, conversion: r.total > 0 ? Math.round(r.won / r.total * 100) : 0 })).sort((a, b) => b.wonValue - a.wonValue);
        const repMaxV = Math.max(1, ...reps.map(r => r.wonValue));
        const repTable = `<div class="dash-glass" style="padding:20px">
            <h3 style="font-weight:600;font-size:14px;display:flex;align-items:center;gap:8px"><i class="fa-solid fa-users" style="color:${PRIMARY};font-size:12px"></i>Desempenho por colaborador</h3>
            <p style="font-size:11px;color:${MUTED};margin:2px 0 14px">Valor ganho e conversão por responsável</p>
            <div style="overflow-x:auto"><table><thead><tr>
                <th>Colaborador</th><th style="text-align:center">Negs.</th><th style="text-align:center">Ganhas</th><th style="text-align:center">Conv.</th><th style="text-align:right">Valor ganho</th></tr></thead>
                <tbody>${reps.map(r => `<tr>
                    <td style="font-weight:500">${esc(r.name)}</td>
                    <td style="text-align:center;color:${MUTED}">${r.total}</td>
                    <td style="text-align:center;color:${PRIMARY}">${r.won}</td>
                    <td style="text-align:center"><span style="font-size:10px;padding:1px 7px;border-radius:999px;background:rgba(177,140,255,0.15);color:var(--violet);font-family:'JetBrains Mono',monospace">${r.conversion}%</span></td>
                    <td style="text-align:right;font-weight:600;font-family:'JetBrains Mono',monospace">${fmt(r.wonValue)}</td></tr>
                    <tr><td colspan="5" style="padding:0 6px 8px;border:0"><div class="dash-bar-track" style="height:5px"><div class="dash-bar-fill" style="width:${(r.wonValue / repMaxV) * 100}%;background:${PRIMARY}"></div></div></td></tr>`).join('')}</tbody></table></div></div>`;

        // ── Cabeçalho + montagem ──
        const PERIODS = [['day', 'Hoje'], ['week', 'Semana'], ['month', 'Mês'], ['all', 'Total']];
        const header = `<div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px">
            <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">
                <span class="dash-chip" style="background:rgba(177,140,255,0.15);color:var(--violet)"><i class="fa-solid fa-database" style="font-size:10px"></i>Demonstração</span>
                <span style="display:inline-flex;align-items:center;gap:6px;font-size:11px;color:${MUTED}">
                    <span style="position:relative;display:flex;width:7px;height:7px"><span style="position:absolute;width:100%;height:100%;border-radius:999px;background:${PRIMARY};opacity:.75;animation:ping 1.4s cubic-bezier(0,0,0.2,1) infinite"></span><span style="position:relative;width:7px;height:7px;border-radius:999px;background:${PRIMARY}"></span></span>
                    Nomes e valores fictícios</span></div>
            <div style="display:flex;background:var(--panel);border:1px solid var(--line-2);border-radius:9px;padding:2px" id="dashTabs">
                ${PERIODS.map(([id, lb]) => `<button class="dash-tab${id === period ? ' active' : ''}" data-period="${id}">${lb}</button>`).join('')}</div></div>`;

        container.innerHTML = header + kpis + funnel +
            `<div class="dash-two-col">${dist}${feed}</div>` + repTable;

        // troca de período (re-render só do conteúdo)
        container.querySelector('#dashTabs').addEventListener('click', e => {
            const btn = e.target.closest('.dash-tab');
            if (btn) render(container, btn.dataset.period);
        });
    }

    return { render };
})();

const marketingDash = (() => {
    const AMBER = 'var(--amber)', CYAN = 'var(--cyan)', GREEN = 'var(--accent)', ERROR = 'var(--red)', MUTED = 'var(--muted)';
    // paths dos 27 estados (viewBox 0 0 353.845 367.766)
    const BR = {MG:"M248.7,178.3 L247.7,179.2 L248.9,181.3 L248.1,182.2 L246.2,181.3 L244.4,183.2 L246.2,184.4 L244.8,185.8 L246.2,187.7 L245.3,189.5 L243.9,190.9 L242.1,192.2 L241.8,193.9 L240.3,194.4 L240,196 L242.3,197.8 L242.2,200.1 L240.5,202 L239.1,202.4 L239.1,204.8 L241.5,203.8 L242.1,205.8 L239.8,207.7 L240.8,209.3 L240.1,211.5 L235.9,214.5 L234,213.5 L229.1,212.9 L225.7,215.8 L218.1,217.8 L214.5,218.9 L211.1,222.8 L209.8,227.2 L209,230.2 L214,228.5 L217.7,228.6 L220.9,229.7 L222.2,231.7 L229.8,232.5 L235.5,230.7 L241.7,230.9 L241.7,232.4 L242.7,234.6 L242.2,238 L243.7,240.3 L247.3,241.4 L248.2,245.3 L246.9,249.4 L249.1,254.1 L254.4,251.9 L254.8,249.8 L258.4,249.2 L260.7,250.9 L265.9,249.4 L273.3,247.4 L278.3,247.2 L282.3,244.5 L284.1,245.8 L286.1,244.1 L286.1,241 L288.3,239.2 L286.8,237.5 L287.5,236.4 L290.9,236 L290.7,230.9 L291.4,230.8 L295.1,230.2 L296,226 L298.9,223.6 L298.5,220.5 L296.8,218.8 L296.1,216.7 L298,214.9 L297.2,212.4 L298.4,211.4 L300.5,212.1 L301.9,211.3 L300.8,209.9 L300.4,208.2 L305.5,209.9 L306.7,207.9 L305.1,206.2 L303.2,206.7 L302.2,202.2 L303.5,198.8 L305.6,198.6 L306.1,196.9 L305.4,195.6 L307.6,192.7 L306.6,190 L302.8,189.7 L302.1,188 L298.7,187 L298.3,188.4 L295.5,188.2 L294.4,186.5 L294.4,185.4 L289.9,181.8 L286.4,183.5 L283.9,180.7 L281.2,179.5 L280.8,177.7 L277.6,176.9 L275.2,178.6 L273,177.8 L272.1,175.6 L269.3,174.9 L264.6,176.6 L264.1,178.6 L259.4,180.4 L256.9,182.7 L255.3,182.5 L252.9,184 L251.6,183.5 L252.6,181.3 L251,180.8Z",GO:"M237.8,165.2 L234.5,165.3 L233.9,163.4 L229,165.1 L228,160.5 L224.9,160.2 L222.1,164.9 L215.5,162.1 L215.9,157.6 L213.5,161.8 L211.7,165 L212,167 L210.3,168.9 L210.4,172 L208.8,174.6 L209.2,177.7 L206.2,182.1 L204.3,181.6 L202.3,183.5 L202,186.9 L201.2,188.7 L197.4,189.3 L195.4,191.3 L194.1,192.4 L194,195.1 L190.7,195.9 L190.2,197.9 L190.4,199 L188.1,200 L187.7,202.2 L188.2,206.4 L189.4,207.4 L189.4,208.9 L188,209.9 L188.7,212.7 L190,211.9 L191.5,213.1 L191.6,215.5 L196.9,216.7 L199.6,219.3 L203.3,219.4 L206.1,222.1 L211.1,222.8 L214.5,218.9 L218.1,217.8 L225.7,215.8 L229.1,212.9 L234,213.5 L235.9,214.5 L240.1,211.5 L240.8,209.3 L239.8,207.7 L242.1,205.8 L241.5,203.8 L239.1,204.8 L239.1,202.4 L240.5,202 L242.2,200.1 L242.3,197.8 L240,196 L240.3,194.4 L241.8,193.9 L242.1,192.2 L243.9,190.9 L233.8,190.9 L233.7,186.9 L234.9,185.8 L235.1,183.8 L241,183.4 L243.7,184.5 L243.8,187.4 L243.9,190.9 L245.3,189.5 L246.2,187.7 L244.8,185.8 L246.2,184.4 L244.4,183.2 L246.2,181.3 L248.1,182.2 L248.9,181.3 L247.7,179.2 L248.7,178.3 L251,180.8 L252.6,181.3 L253.6,179.5 L253.2,178.2 L254,176.3 L253.5,174.6 L251.3,174.3 L251.7,172.2 L250.1,170.3 L250.7,167.9 L252.4,166.6 L251.4,164.9 L253,163.6 L252.5,162 L250.8,162 L244,162.9Z",TO:"M249.9,134.8 L247.4,133.2 L248.3,132.1 L245.9,130.6 L245.3,128.1 L243.2,127.5 L243.2,126 L245,126 L244.5,122.6 L245.5,121.7 L249.1,122.8 L249.3,121.2 L246.9,120.1 L248.3,117.3 L246.6,116.5 L244.4,118.9 L243,116.5 L241.4,115.3 L239.2,114.2 L238.2,112.3 L238.5,108.4 L238.1,101.9 L235.7,96.3 L232.4,95.7 L229.7,97 L232,99 L232,103.1 L231.5,106.5 L228.7,108.7 L225.2,109.3 L223.6,110.4 L223.7,111.2 L224.8,113.1 L223.3,117.2 L223.3,118.6 L225,122.4 L220.5,129.6 L218.3,132.2 L216.6,135.1 L216.1,137.8 L214.8,142.5 L212.4,145.7 L212.1,148.3 L211.1,151.3 L211.9,153.3 L212.2,155.3 L211.8,157.1 L212.6,159.2 L213.5,161.8 L215.9,157.6 L215.5,162.1 L222.1,164.9 L224.9,160.2 L228,160.5 L229,165.1 L233.9,163.4 L234.5,165.3 L237.8,165.2 L244,162.9 L250.8,162 L250.5,160.8 L251.6,160 L249.5,156.8 L250.3,155.6 L252.6,154.2 L252.5,152.4 L251,153 L250.6,151.9 L251.9,151.1 L251.8,149.7 L250.7,149.2 L249.3,149.3 L247.6,147.4 L248.6,145.8 L250.5,144.1 L250.1,141.1 L253.9,140.3 L254.7,138.6 L250.8,137.3Z",RJ:"M293.2,239.5 L290.9,236 L287.5,236.4 L286.8,237.5 L288.3,239.2 L286.1,241 L286.1,244.1 L284.1,245.8 L282.3,244.5 L278.3,247.2 L273.3,247.4 L265.9,249.4 L265.9,253 L262.4,257.9 L263.2,259.5 L263.8,260.3 L266.8,260.1 L267,259.2 L268.1,259.2 L267,258.6 L266.1,258.9 L265.5,258.5 L266.1,258.1 L265.1,258.2 L265.5,257.2 L266.7,255.8 L268.4,255.8 L268.9,256.4 L267.9,257.4 L269.4,256.7 L270.6,255.6 L272.9,255.6 L273.3,256.1 L275.3,256.1 L276.4,256.4 L277.3,256.4 L277.8,255.7 L277.6,255.2 L277.7,254.6 L279.3,253.5 L279.8,254.1 L279.7,255.3 L278.8,255.7 L279,256 L280.2,256.1 L284.8,256.4 L286.7,256.4 L286.5,256 L284.8,256.3 L282.7,255.9 L284.5,255.2 L286.7,255.3 L286.8,255.8 L288.5,255.8 L289,256 L290.4,254.6 L289.8,253.9 L289.7,252.3 L291.9,250.1 L295.5,249.4 L298.7,247.1 L297.9,245.1 L298.4,241.7 L296.4,239.2Z",SP:"M265.9,253 L265.9,249.4 L260.7,250.9 L258.4,249.2 L254.8,249.8 L254.4,251.9 L249.1,254.1 L246.9,249.4 L248.2,245.3 L247.3,241.4 L243.7,240.3 L242.2,238 L242.7,234.6 L241.7,232.4 L241.7,230.9 L235.5,230.7 L229.8,232.5 L222.2,231.7 L220.9,229.7 L217.7,228.6 L214,228.5 L209,230.2 L208.4,231.7 L204.8,235.9 L204.4,237.8 L203.4,239.4 L201.3,243.9 L197.8,247.4 L194.2,249.9 L190.4,253.5 L193.4,254.1 L196.6,253.9 L199.6,253.2 L201.2,252.8 L202.1,254.3 L203.1,254.3 L207.1,254.3 L212.4,257.2 L218.7,256.4 L220.9,258.3 L220.8,263.5 L220.4,266.1 L221.9,269.4 L224.9,269.2 L228.4,269.7 L229.3,273.4 L232.2,276.2 L235.2,274.7 L234.5,277.7 L236.1,278.6 L236.2,277.9 L235.5,278.2 L235.7,276.7 L237.2,275.2 L238.3,274.9 L240.7,273.1 L240.4,272.9 L242.6,271.9 L244.9,269.6 L246.4,267.8 L247.8,266.6 L248.9,266.6 L249.8,265.9 L250.7,266.6 L251.3,266.7 L251.7,265.3 L253.5,263.7 L256.4,263.8 L257.5,264.4 L257.6,264.7 L258.5,264.8 L258.6,264.3 L259.1,264.2 L259.3,263.6 L258.8,263.5 L258.7,263 L259.5,262.1 L260.6,262.2 L261.3,261 L263.2,259.5 L262.4,257.9Z",BA:"M327.9,147.1 L324.4,145.5 L326.1,143.1 L327.9,142.5 L328.2,139.5 L324.2,137.6 L324.1,136.1 L325.6,134.4 L324.4,131.5 L323.1,128.8 L321.7,127.4 L319.7,127.2 L319.2,125.8 L317.5,125.8 L315.4,123.9 L312.5,124.2 L310.5,125.8 L308.8,126.1 L308.1,128.5 L305.8,130.8 L303.5,131.1 L301.8,130.4 L301.5,128.7 L299.1,128.1 L299.8,125.8 L298,124.1 L295.1,124.5 L292.7,126.1 L292.5,127.2 L290.1,127.5 L289.4,129.4 L286.9,130.3 L285.2,130.3 L283.6,131.6 L281.3,131.6 L278.6,129.2 L277.5,130.7 L275.2,128.9 L273.4,130.7 L273.6,132.8 L274.8,134 L274.3,136.4 L272.5,137.5 L272.1,139.7 L271,139.5 L269.9,141 L267.2,140.8 L265.4,142.8 L260.1,143.1 L257.6,139 L254.7,138.6 L253.9,140.3 L250.1,141.1 L250.5,144.1 L248.6,145.8 L247.6,147.4 L249.3,149.3 L250.7,149.2 L251.8,149.7 L251.9,151.1 L250.6,151.9 L251,153 L252.5,152.4 L252.6,154.2 L250.3,155.6 L249.5,156.8 L251.6,160 L250.5,160.8 L250.8,162 L252.5,162 L253,163.6 L251.4,164.9 L252.4,166.6 L250.7,167.9 L250.1,170.3 L251.7,172.2 L251.3,174.3 L253.5,174.6 L254,176.3 L253.2,178.2 L253.6,179.5 L252.6,181.3 L251.6,183.5 L252.9,184 L255.3,182.5 L256.9,182.7 L259.4,180.4 L264.1,178.6 L264.6,176.6 L269.3,174.9 L272.1,175.6 L273,177.8 L275.2,178.6 L277.6,176.9 L280.8,177.7 L281.2,179.5 L283.9,180.7 L286.4,183.5 L289.9,181.8 L294.4,185.4 L294.4,186.5 L295.5,188.2 L298.3,188.4 L298.7,187 L302.1,188 L302.8,189.7 L306.6,190 L307.6,192.7 L305.4,195.6 L306.1,196.9 L305.6,198.6 L303.5,198.8 L302.2,202.2 L303.2,206.7 L305.1,206.2 L306.7,207.9 L305.5,209.9 L310.5,213.9 L311.2,210.7 L314.3,208.1 L315.5,206.1 L314.5,205 L314.8,202.6 L315.4,200.7 L315.3,197.7 L316.4,194.4 L316.2,192.6 L317.2,190.7 L317.1,188.2 L316.5,186.8 L316.2,185.2 L316.7,183 L316.4,182.8 L316.7,182.1 L317.1,182.4 L317.3,181.9 L316.8,181.6 L316.9,181 L316.2,179.1 L316.1,177.3 L316.8,175.7 L317.2,171.7 L317.9,169.3 L317.4,169.4 L317,171 L316.7,170.8 L316.8,169.9 L317.2,169.6 L316.8,169.5 L317.2,169.1 L316.9,168.9 L317.2,167.9 L317.9,168.7 L318.1,168.4 L317.6,167.3 L317,167.4 L316.9,166 L317.4,166.1 L317.3,165.3 L318.3,164.8 L318.1,164.4 L319.5,163.2 L318.9,163.3 L318.8,162.7 L319.3,162.7 L319.4,162 L318.8,161.9 L318.9,161.4 L318.1,161.3 L318.3,161 L319.1,161.1 L319.4,160.1 L320.1,160.1 L320.1,160.9 L320.3,161.2 L320.8,160.6 L320.8,161.2 L321.6,161.2 L321.3,161.9 L320.9,161.9 L320.7,163.2 L322,162.9 L325.9,159.2 L327.9,156 L330.1,152.5 L329.7,152.2 L329.6,151.2 L330,151.1 L330.1,151.7 L330.4,151.8 L331.2,149.7 L330.6,149.5 L330.6,148.9 L327.9,148.9Z",MT:"M156.3,203.2 l1.1,1.1l3.3-1.7l3.3,0.5l1.6,1.7l4.8,1.7l1.9-0.2l2.9-2l2.5,0.8l2.4-0.3l2.4-2.7 l1.7,0.4l0.4,1l-0.3,3.4l1.5,1.7l2.1,1.1l1.3-1v-1.4l-1.1-1l-0.5-4.2l0.4-2.2 l2.3-1l-0.2-1l0.5-2l3.3-0.9l0.1-2.7l1.3-1.1l1.9-2l3.8-0.6l0.9-1.8l0.3-3.4 l2-1.9l1.9,0.6l3-4.4l-0.5-3.1l1.6-2.6l-0.1-3.1l1.7-1.9l-0.3-2l1.8-3.2l-0.9-2.6 l-0.9-2.1l0.4-1.7l-0.3-2l-0.9-2l1-3l0.4-2.6l2.4-3.2l1.3-4.7l0.5-2.7l-57.9-0.1 l-4-1.1l-3.9-2.3l-2.9-4.4l-1.9-4.7c0,0-1-1.3-1.1-1.7c-0.1-0.4-0.6-2.9-0.6-2.9l-2-1.4 l-0.5,1.6l0.8,3l-1.3,2.1l-0.7,2.3l-26.1,1l-1.1,2.7l1.6,3.3l-1.6,5.7l0.4,4.3l2.7,0.9 l1.3,2.3l4.6-0.7l4.4,0.9l0.9,3.6l-1.6,2.6l2.7,5.7l-1.7,1.4l0.6,2.6l-3.1,1l0.6,3.9 l-2.5,3.4l1.3,5v8.2l-2.1,0.4l4,8.8l2.7,1.1l4.9,0.6l3.7-1.3l5.4,1.2l-0.5,2 l1.3,9l2.5,0.6l3.9,5.5l3.2-2.8L156.3,203.2z",RS:"M215.7,320.7 L214.7,320.4 L217.2,316.1 L219.9,313.5 L219.7,311.8 L218.4,310.8 L216.6,311.3 L214.5,312.3 L213.1,312.3 L211.1,310.5 L209.1,306.9 L207.3,303.6 L205.2,302.6 L201.3,301.6 L198.9,300.4 L196.2,298.8 L193,298.2 L189,298.2 L185.4,298.6 L183.6,298.3 L171,304.4 L165,310.1 L159.2,319.4 L151.9,325.4 L150.6,328.4 L155.5,328.6 L158.9,331.7 L161.1,332.3 L162,334.2 L163.5,335.9 L163.4,336.7 L164.6,337.7 L166,336.9 L166.4,335.9 L168.8,335.8 L171,338.5 L180.8,347 L183.4,347.7 L189,354.6 L186.9,359.5 L187.1,362.9 L186,366.6 L186.4,367.8 L187.6,364.9 L192.6,360.2 L195.5,356 L197,350.8 L200.1,348.8 L199.8,348.4 L198.5,348.9 L198.4,347.8 L199.6,347.5 L197.9,346.9 L198.2,346.1 L199.2,346 L199.8,345 L200.1,342.8 L201.5,341.7 L202.7,341.9 L203.1,340.6 L203.7,340.9 L203.9,338 L205,336.5 L205.1,337.6 L205.7,335.7 L206.8,334.5 L206.8,333.8 L205.1,333.2 L205,332.6 L205.6,331.8 L206,332.8 L207,333.3 L208.6,333.2 L209.6,331.9 L211.6,331.2 L212,333.3 L211.3,333.6 L211.2,332.9 L210.6,332.8 L210.8,336.5 L209.3,337.2 L209.2,338 L208.1,338.5 L207.9,341.1 L206.5,342.3 L205.3,342.4 L203.6,345.2 L202.8,345.2 L202.2,346.2 L200.6,345.8 L200.3,346.3 L201,347.3 L200.4,348.2 L200.8,348.6 L201.3,347.5 L204.8,345.4 L211.3,338.8 L216.6,326.9 L218.4,320.9 L218.7,320.5 L217.3,319.5Z",SC:"M224.8,286 L220.7,288.3 L217.4,286.3 L214.5,286.8 L212.1,286.3 L207.2,289.4 L206,291.2 L206.1,293 L204.8,293.7 L199.7,292.7 L196.4,291.3 L193.9,291.4 L192.4,289.5 L189.5,290.2 L186.6,289 L183.6,290.6 L185.2,294.3 L183.6,298.3 L185.4,298.6 L189,298.2 L193,298.2 L196.2,298.8 L198.9,300.4 L201.3,301.6 L205.2,302.6 L207.3,303.6 L209.1,306.9 L211.1,310.5 L213.1,312.3 L214.5,312.3 L216.6,311.3 L218.4,310.8 L219.7,311.8 L219.9,313.5 L217.2,316.1 L214.7,320.4 L215.7,320.7 L217.3,319.5 L218.7,320.5 L226.8,312.9 L227.7,313 L228.3,312.5 L227.9,311.2 L228.2,310.2 L229.3,309.9 L229.4,308.6 L229.9,308.6 L229.5,310.1 L229.8,310 L230.3,307.7 L230.3,305.8 L230.2,305.6 L230.4,304.5 L229.8,302.9 L230,301.7 L230.4,301.2 L229.8,300.8 L229.9,300 L230.7,299.7 L230.8,299.4 L230.5,298.9 L231.4,298.3 L231.9,298.6 L232.3,298.1 L231.4,297.2 L231,297.8 L230.5,297.6 L230.7,296.8 L230.2,296.7 L230,295.8 L230.5,294.9 L229.8,294.6 L229.6,292.8 L230.1,290.7 L229.3,289.5 L228.5,289.7 L227.8,289.5 L228.7,289 L227.8,288 L229,288.8 L230.2,287.8 L228.2,287.1Z",PR:"M234.5,277.7 L235.2,274.7 L232.2,276.2 L229.3,273.4 L228.4,269.7 L224.9,269.2 L221.9,269.4 L220.4,266.1 L220.8,263.5 L220.9,258.3 L218.7,256.4 L212.4,257.2 L207.1,254.3 L203.1,254.3 L202.1,254.3 L201.2,252.8 L199.6,253.2 L196.6,253.9 L193.4,254.1 L190.4,253.5 L186.9,256.7 L185.4,259.6 L184.6,263.4 L183.6,265.1 L180.2,265.9 L177.8,274.1 L177.7,278.8 L176.3,281.8 L183,283 L184.5,288.2 L183.6,290.6 L186.6,289 L189.5,290.2 L192.4,289.5 L193.9,291.4 L196.4,291.3 L199.7,292.7 L204.8,293.7 L206.1,293 L206,291.2 L207.2,289.4 L212.1,286.3 L214.5,286.8 L217.4,286.3 L220.7,288.3 L224.8,286 L228.2,287.1 L230.2,287.8 L230.2,284.9 L229.1,284.5 L230,284.4 L231.1,282.3 L232.3,281.5 L231.7,281.3 L231.1,281.5 L231,280.9 L229.6,281 L229.1,281.1 L229.4,280.7 L228.5,279.9 L229.9,280.4 L230.5,280.1 L230.9,280.7 L231.6,279.6 L231.4,278.8 L231.9,279 L232.3,278.7 L232.3,279.5 L232.9,279.9 L233.5,279.5 L233.8,279.6 L233,280.3 L233.1,281.1 L233.5,281.1 L234.4,279.6 L236.1,278.6Z",MS:"M184.6,263.4 L185.4,259.6 L186.9,256.7 L190.4,253.5 L194.2,249.9 L197.8,247.4 L201.3,243.9 L203.4,239.4 L204.4,237.8 L204.8,235.9 L208.4,231.7 L209,230.2 L209.8,227.2 L211.1,222.8 L206.1,222.1 L203.3,219.4 L199.6,219.3 L196.9,216.7 L191.6,215.5 L191.5,213.1 L190,211.9 L188.7,212.7 L188,209.9 L185.9,208.8 L184.4,207 L184.7,203.6 L184.3,202.6 L182.6,202.2 L180.2,204.9 L177.8,205.1 L175.4,204.4 L172.4,206.4 L170.5,206.6 L165.8,204.9 L164.1,203.1 L160.8,202.7 L157.5,204.4 L156.3,203.2 L152.9,207.9 L149.7,210.7 L144.9,224.8 L146.2,228.3 L144.7,231.2 L146,232.9 L147.9,237.6 L145.4,246.3 L146.4,248.8 L149.4,249.2 L161,248.6 L163.5,249.5 L165.2,248.7 L167.7,250.8 L169,265.2 L173.4,266 L176,263.9 L180.2,265.9 L183.6,265.1ZM157.1,70.6 L159.7,67.6 L161.8,63.9 L159.5,63.9 L156.3,66.7 L154.7,68.6Z",PI:"M303.1,108.2 L302.5,105.3 L299.8,105.3 L299,100 L299.2,97.5 L297.9,96.4 L297.7,94.3 L298.4,93.2 L296.7,91.5 L296,87.6 L297.6,84.9 L296.8,80.1 L294.6,78.5 L294.3,76.4 L295.8,73.3 L292.9,73.1 L290.8,72.8 L289.2,71.6 L289.5,73.7 L289.1,76.7 L283.7,80.6 L280.7,84.7 L278.7,88.7 L279.4,90.7 L281.6,92.8 L281.8,95 L277.8,99.3 L278.1,101.4 L280,104.5 L278.7,108.1 L277.6,110.2 L276.3,110.4 L272.1,108.5 L270,109.2 L267.7,112.8 L260.7,117 L256.4,119.7 L256,121.9 L256.1,126.4 L253.9,128.7 L253.3,131.5 L255.9,134.6 L254.7,138.6 L257.6,139 L260.1,143.1 L265.4,142.8 L267.2,140.8 L269.9,141 L271,139.5 L272.1,139.7 L272.5,137.5 L274.3,136.4 L274.8,134 L273.6,132.8 L273.4,130.7 L275.2,128.9 L277.5,130.7 L278.6,129.2 L281.3,131.6 L283.6,131.6 L285.2,130.3 L286.9,130.3 L289.4,129.4 L290.1,127.5 L292.5,127.2 L292.7,126.1 L295.1,124.5 L296,122.4 L300.7,120.3 L302.1,118.9 L301.7,114.6 L300.6,111.9 L302,110.6Z",MA:"M253.3,131.5 L253.9,128.7 L256.1,126.4 L256,121.9 L256.4,119.7 L260.7,117 L267.7,112.8 L270,109.2 L272.1,108.5 L276.3,110.4 L277.6,110.2 L278.7,108.1 L280,104.5 L278.1,101.4 L277.8,99.3 L281.8,95 L281.6,92.8 L279.4,90.7 L278.7,88.7 L280.7,84.7 L283.7,80.6 L289.1,76.7 L289.5,73.7 L289.2,71.6 L287.6,71.2 L287.9,71.9 L286.8,72 L286.5,71.4 L285.9,71.8 L284.4,71.5 L283.4,70.5 L281,69.5 L277.9,67.7 L276.1,67.5 L275.9,67.8 L276.6,68.2 L276.5,68.4 L275.9,68.2 L276.1,68.7 L275.5,68.7 L275.3,68 L275.1,68.2 L275.2,69.1 L274.3,69 L273.2,68.6 L273.6,67.9 L273.2,67.8 L272.9,68.6 L272.7,68 L272.3,68.9 L271.9,69 L271.1,70.2 L269.7,71.1 L269.4,70.7 L269.1,70.9 L268.9,70.7 L268.6,71 L268.6,70.4 L268.3,70.4 L267.8,71.6 L268.3,73.1 L268.1,73.3 L267.1,73.2 L266.6,74.8 L266.8,72.8 L265.7,71.6 L265.5,71.1 L265.9,70.7 L266.2,69.2 L266.9,68.2 L266.2,67.7 L266.3,67.4 L267,67.7 L267.2,67.3 L266.9,66.1 L266.1,65.6 L265.6,65.7 L266,66.3 L265.2,65.9 L264.3,66.6 L264.6,67.1 L264.1,67.1 L263.8,66.4 L263.2,66.3 L264.4,65.9 L264.2,65.7 L266,65 L265.8,64.6 L265.1,64.8 L265.6,64.4 L265,63.4 L264.5,63.6 L264.2,63.3 L264.7,62.8 L263.9,62.9 L263.7,62.1 L264.3,61.9 L264.1,61.5 L263.4,61.3 L263.7,60.4 L263.3,60 L262.6,60.7 L262.2,60.1 L261.7,60.7 L261.4,60.5 L261.5,60.1 L260.8,60.4 L260.1,61.1 L259.8,60.8 L259.6,61.4 L258.9,61.2 L258.6,61.7 L258.9,62.4 L258.5,62.6 L259.4,63.4 L257.9,62.6 L258.5,62.3 L258.3,61.8 L257.7,61.8 L257.5,61 L258.4,60.5 L258.5,59.6 L258.1,59.2 L259.2,58.7 L259.1,58.2 L257.9,58.5 L257.9,58.9 L256.7,59.1 L256,58.9 L255.9,58.1 L255,57.7 L254.1,58.2 L253.3,57.8 L251.9,58 L251.2,58.8 L250,61.9 L248.7,66.2 L246.9,70.3 L245.7,71.7 L242.2,75.3 L241.4,76.6 L241.2,77.3 L241.7,80.1 L241.4,82 L238.1,86.3 L236,89.3 L232.6,92.3 L228.3,93 L227.8,94.1 L229.7,97 L232.4,95.7 L235.7,96.3 L238.1,101.9 L238.5,108.4 L238.2,112.3 L239.2,114.2 L241.4,115.3 L243,116.5 L244.4,118.9 L246.6,116.5 L248.3,117.3 L246.9,120.1 L249.3,121.2 L249.1,122.8 L245.5,121.7 L244.5,122.6 L245,126 L243.2,126 L243.2,127.5 L245.3,128.1 L245.9,130.6 L248.3,132.1 L247.4,133.2 L249.9,134.8 L250.8,137.3 L254.7,138.6 L255.9,134.6Z",PA:"M228.3,93 l4.3-0.7l3.4-3l2.1-2.9l3.3-4.4l0.4-1.9l-0.5-2.7l0.1-0.8l0.9-1.3l3.5-3.6l1.2-1.4 l1.8-4.1l1.3-4.3l1.1-3.1l0.7-0.8l1.4-0.2l0.4-0.8l-0.2-0.7l-0.7-0.2l-1.3,0.4l-0.7-0.9 l-0.6-0.2l-1.6,0.9l-0.8-0.2l-0.1-0.6l-0.6-0.8h-0.8l-0.2-0.6l-0.3-0.1l-0.8,0.4l-0.4-0.8 l-1.1,0.1v-0.4l-1.2,0.1v-0.5l-0.4-0.1l-0.4,0.4l-0.3-0.2l-0.1-0.5h-0.4l-0.7,0.5l-0.9,0.2 l-0.3-0.7l-0.3,0.1l0.1,0.6l-0.5-0.1V52.4l-0.5-0.2l-0.3,0.4l0.3,0.3l-0.7-0.2l-0.2-0.4l-0.5,0.1 l-0.1,0.5l-0.9-0.3l-1.1,0.7l0.1,0.4l-0.4-0.1l-0.8,0.6l-0.6,1l0.3,1.2l-0.9-0.6l-0.7,0.7 l0.1,0.5l0.4,0.4l-0.4,0.1l-0.2,1.2l0.3,0.8l0.6,0.2l1.6,0.6l-1.6-0.4l-1.1,0.5l-0.1,0.3 l1.4,1.2l-1.8-1.2l0-0.7l-0.6,0.2l-0.2-0.6h-0.4l-0.2,0.7l-1,0.5l0.1-0.6l-0.4-0 l-1.8,1.6l-0.6,2.2l-1.7,1.8l0.3,0.8l-1.1,0.5l0.3,1.6l-0.8,0.8v1.4l-0.6-1.5l0.7-0.7 l-0.4-1.9l2.5-3.2l0.1-1.3l-0.4-0.3l-2.3,1.1l-0.5-0.4l-1.6,0.1l-1,0.7l-1.9,0.2l-1-0.4 l-1.2-0.3l-0.3,0.4l0.7,1.4l-0.5-0.5l-0.7,0.3l-0.1,1l-0.1-1.2l0.5-0.2v-0.6l-2.1-0.3 l-2,0.7l0,2.1l-0.5-2.2l0.7-0.5l-0.9-0.2l1.8-0.7l0.3-0.9l0.8,0.5l0.1,0.7l1.1,0.3 l0.1-0.7l1-0.3l0.2,0.4l1.4,0.2l0.3-0.3l0.1-0.5l0.4-0.3v0.5l1.1,0.1l0.3-0.3l-0.1-0.6 l0.1-0.3l0.2,0.4l1,0.6l1.1-0.3l0.2-0.9l0.1,1l2.2-0.7l-0.1-0.5l0.8,0.2l1.8-0.8 l-0.1-0.3l0.6,0.1l1.9-0.7l0.6-2.1l-0.1-0.7l-0.5,0.2l0.7-0.6l0.6-0.2l-0.1-1.1l0.9-0.7 l0.1-2l0.9-1.9v-0.9l-0.9-0.3l-2.4-0.2l-1.5-1.1l-1.4,0.4l-4.1,0.8l-4.4-0.6l-0.4,0.5 l-0.6-0.2l-1.9,1.5l0,0.7l-0.4-0.5l-0.7,1.6v2.8l0.2,0.3l-0.3,0.1l-0.7,0.9l-0.4,1.6 l1.8,0.1l-0.9,0.2l0.6,0.3l-1.4-0.2l0,1.5l-0.7-1.7l0.4-1.1l-0.3-0.8l-1.4,0.1l-0.1,0.5 l-2,0.4l-1.4,1.3l-2.4,0.7l-0.5,0.5l-2.1,1.2l-1.8,0.3l-0.2,0.7l-1.1-0l-0.6,0.4 l-0.8,2.5l0.3,0.8l1,3.5l-0.4,0.6l0.1,0.5l-0.4-0.6l0.2-0.5l-1.6-3l0.4-2.9l1-1.4 l0.7-0.3l0.8,0.2l0.1-0.4l-0.8-0.4l-2.4,0.3l-1,0.3l-1.4-0.1l-1.2,0.9l0.1,0.5l-1,0 l-2.6,0.9h-0.3l0.5-0.4l2.2-0.8l0.8-1.1l0.9-0.6l2.3,0.1l0.7-1.2l2,0.1l1.6-0.6 l-0.5-0.6l0-0l-2.6-0.2l-0.6-1.3l0.8-1.3l-0.4-1.3l-1.1-1l-3-3.2l-3-3.6l-0.4-4.4 l-1.5-1l-2.5-1.7l-0.8-3.4l-8.2-2.5l-1-3.2l-0.2-4.8l-1.7,0.2l-1.1-1.2l-2.5,1.3 l-2,0.4l-2.5-0.9l-1,1l0.5,1.5l1.2,1.7l-1.3,1.1h-1.5l-4.1-0.8l-0.3,1.7l-3.1,0.4 l-1.6-2.6l-1.9,0.4l-0.8,1.8l-3,0.5l-2.4,1.4l-0.9-1.2l-1.4,1.4l-1.6,0.6l0.6,2.1 l-3.3,0.1l0.8,7.3l-0.1,4.1l1.6,5l2.9,2l1.3,4.1l1.4,1.9l7.4,0.9l3.7,2.6l0.3,2.3 l3.3-2.9h2.3l-2.1,3.7l-2.6,3l-2.1,6l-12.8,27l-2.3,0.9l-0.7,2.3l2,3.3l0.1,1.6 l0.4,1.6l0.9,0.4l-0.1,2.9l2,1.4c0,0,0.4,2.4,0.6,2.9c0.1,0.4,1.1,1.7,1.1,1.7l1.9,4.7 l2.9,4.4l3.9,2.3l4,1.1l57.9,0.1l1.6-2.9l2.3-2.6l4.4-7.1l-1.6-3.9v-1.4l1.5-4.1 l-1.1-1.9l-0.1-0.9l1.6-1.1l3.6-0.6l2.7-2.2l0.6-3.4v-4.1l-2.4-2l-1.9-2.9L228.3,93z",DF:"M243.7,184.5 L241,183.4 L235.1,183.8 L234.9,185.8 L233.7,186.9 L233.8,190.9 L243.9,190.9 L243.8,187.4ZM211.8,27.9 L212,28.7 L212.3,28.7 L212.8,30 L213.6,30.1 L214.6,28.8 L213.6,26.6 L213.3,26.6 L213.3,27 L212.2,27.4ZM212,26.9 L212.1,27.3 L213,26.9 L213,26.5 L212.1,26.2 L211.6,26.7 L211.7,26.9ZM215.4,29.8 L215.2,29.4 L215,29.6 L215.3,30ZM216.5,36.7 L216.1,36.7 L215.7,37.1 L215.7,37.4 L216.2,37.3ZM215.8,38.9 L216.4,38.4 L216.6,37.5 L216.3,37.5 L216.2,37.9 L215.9,37.9 L215.6,38.1ZM219.8,46.9 L219,47.6 L219.1,47.9 L219.5,48.4 L220.1,48.5 L222.3,48.1 L223,47.1 L222.4,46.2 L220.8,46.1ZM197.5,60.6 L197.9,61 L199.2,60.7 L199.7,60.3 L199.1,59.9ZM194.5,60.5 L194.8,60.7 L196.5,60.3 L195.8,60ZM190.9,61.8 L191.7,61.5 L191.7,61 L190.8,61.5ZM207.3,54.8 L208,51.3 L207.7,50.1 L206.5,50.1 L203.4,51.5 L201.6,55.4 L202,56.2 L201.4,57.2 L199.9,57.8 L199.6,58.9 L199.2,59.7 L200.2,60.3 L204,57.4 L204.1,56.9 L205.9,55.9ZM201.1,56.2 L200.6,57.2 L201,57 L201.5,56.4ZM205.1,57.6 L205.7,56.8 L204.3,57.4 L204.1,58.1ZM207.8,55.6 L208.2,54.9 L208.2,53.7 L207.7,54.3 L207.6,55 L205.9,56.3 L206.7,56.3ZM208.6,55.8 L209.7,55.4 L209.6,55.1 L207.8,55.8 L207.4,56.6 L208.3,56.4ZM209.5,54.1 L208.5,54.5 L208.4,55.1 L209.4,54.4ZM210.9,52.1 L210.6,52.3 L210.3,51.8 L209,52.8 L208.7,53.3 L208.5,54.3 L211,52.9ZM210.7,53.5 L209.9,53.9 L209.9,54.4 L210.4,54.7 L210.8,54ZM210.8,55.4 L210.9,54.9 L210.5,55.1 L210,55.1 L210.3,55.5ZM211.5,53.9 L211.3,53.6 L211.2,54.2ZM208.4,51.6 L208.2,52.6 L208.2,53.1 L208.5,52.5ZM208.8,52.3 L209.6,51.8 L209.6,51.2 L208.9,51.6ZM208.3,50.9 L208,50.3 L208.1,50.9ZM209.5,48.7 L208.8,48.9 L208.9,49.7 L208.4,50.2 L208.7,50.5 L209.4,49.8 L209.4,49.4 L210.8,48.5 L210.1,48.4 L209.7,47.9ZM204.9,50.1 L204.6,50.6 L206.4,49.7 L206.2,49.3ZM207.3,47.7 L206.6,48.7 L206.6,49.1 L209.1,47.4 L209.1,46.2 L207.8,46.9ZM208.5,49 L207.4,49.5 L207.4,49.8 L208.5,49.4ZM211.2,48.3 L210,47.8 L210.3,48.1ZM213.6,46.1 L213.3,45.3 L211.9,46 L210.3,46 L209.9,47.1 L210,47.4 L211.4,47.8 L211.5,48.1 L212,47.5 L213.2,47.1ZM212.1,47.9 L211.1,48.8 L212,48.8ZM211.2,49.2 L210.4,49.2 L209.1,50.9 L210,51ZM211.7,49.3 L211.4,49.4 L210.2,51 L211.7,50.7ZM212.5,49.8 L212,50.1 L212,50.5ZM212.9,45.2 L212.7,44.6 L211,45.3 L211,45.7 L212,45.5ZM217.2,45.1 L216.6,44.5 L215.4,44.6 L215.3,45.8 L215.6,46.4 L217.8,46.3 L217.9,46.9 L218.4,47.2 L221.1,45.5 L220.6,45 L222.4,43.9 L221.8,43.4 L220.9,43.8 L219.4,43.9 L218.4,44.9ZM214.9,46.1 L214.5,45.6 L214,45.6 L213.9,46.2 L214.6,46.7ZM214.2,44.9 L213.8,44.8 L213.9,45.2 L214.2,45.2ZM215.1,44.9 L214.4,44.8 L214.7,45.2 L215.1,45.2ZM215.3,44.1 L216.2,44 L216.8,43.6 L215.9,43.3 L215.7,42.2 L215.9,40.4 L215.4,40.3 L215.5,39.7 L214.7,40.1 L214.6,41.5 L214.8,42.7 L214.1,43.1 L213.9,44.3 L215.1,44.6ZM216.2,41.9 L216.8,42.6 L217.9,41.9 L218.6,40.4 L218.2,40.2 L218,40.7 L216.4,40.6ZM217.8,43.6 L217,44.1 L217.4,44.2 L218.7,43.9 L218.9,43 L218.1,42.7ZM215.5,63.4 L216.3,63.6 L217.3,63.4 L217.8,63 L215.7,63ZM222.9,65.6 L223.4,64.9 L223.2,64.6 L222.9,65.2ZM222.3,66.8 L222.7,66.6 L222.6,66.3 L222,66.8ZM227.7,60.1 L227.9,60.1 L228.2,59.7 L227.8,59.6Z",ES:"M300.4,208.2 L300.8,209.9 L301.9,211.3 L300.5,212.1 L298.4,211.4 L297.2,212.4 L298,214.9 L296.1,216.7 L296.8,218.8 L298.5,220.5 L298.9,223.6 L296,226 L295.1,230.2 L291.4,230.8 L290.7,230.9 L290.9,236 L293.2,239.5 L296.4,239.2 L298.4,241.7 L299.4,239.6 L299.9,239.3 L301.7,236.2 L303.7,234.7 L305.8,226.9 L307.1,225.5 L309.2,224.9 L311.1,222.3 L310.5,213.9 L305.5,209.9Z",SE:"M338.8,139.4 L335.5,136.2 L332.6,136.2 L330.4,132.7 L324.4,131.5 L325.6,134.4 L324.1,136.1 L324.2,137.6 L328.2,139.5 L327.9,142.5 L326.1,143.1 L324.4,145.5 L327.9,147.1 L327.9,148.9 L330.6,148.9 L331.1,148.8 L331.3,149.3 L331.9,148.1 L331.8,147.5 L332,146.8 L331.4,146.4 L332.6,146.6 L332.1,147.3 L332.2,147.8 L333.1,145.3 L338.5,142.1 L339.3,141.2Z",AL:"M343.9,126.7 L341.5,125.8 L340.5,129.2 L337.4,128.8 L334.8,130.4 L333.8,128.9 L332.2,128.7 L332.2,127.4 L330.6,126.2 L329.1,127.4 L327.6,125.4 L326.6,127.7 L323.1,128.8 L324.4,131.5 L330.4,132.7 L332.6,136.2 L335.5,136.2 L338.8,139.4 L339.3,141.2 L342.2,138.4 L342.3,137 L346,133.9 L346,132.9 L346.4,133.4 L347.2,132.7 L346.9,132.1 L347.5,132.5 L348.6,130.5 L351.4,125.8 L347.2,124.5Z",RN:"M328.1,101.5 L330.8,99.1 L333.6,99.7 L332.8,101.8 L331.4,101.8 L329.6,105 L331.4,104.8 L331.5,106.7 L335.4,105.7 L335.8,107.7 L338.5,106.7 L337.6,103.5 L340.9,102.1 L341.9,104 L344.1,102.7 L347.9,104 L351.6,103 L350.3,99.4 L350.1,99.2 L350.6,98.6 L349.7,95.4 L347.8,93.5 L344,92.5 L342,93.1 L339.3,92.6 L337.1,92.7 L335.2,91.3 L333.1,91.5 L331.6,89.2 L331.6,89.2 L326.9,93 L324.6,97.7 L321.8,99 L319.7,102 L320.1,104 L322.1,102.7 L323.9,103.8 L326.8,100.5Z",PB:"M326.4,113.2 L328.5,113 L329.8,111.1 L334.5,111.4 L334.5,112.8 L332.2,113.1 L333.1,115.1 L330.8,116.4 L331.9,118.5 L334.1,118.1 L335.5,120.2 L337.6,119.7 L337.8,117.2 L343.2,114.8 L344.1,116 L345.6,115.2 L345.1,114.1 L346.6,113 L349.1,113.5 L350.3,110 L353.2,108.8 L353,107.7 L351.6,103 L347.9,104 L344.1,102.7 L341.9,104 L340.9,102.1 L337.6,103.5 L338.5,106.7 L335.8,107.7 L335.4,105.7 L331.5,106.7 L331.4,104.8 L329.6,105 L331.4,101.8 L332.8,101.8 L333.6,99.7 L330.8,99.1 L328.1,101.5 L326.8,100.5 L323.9,103.8 L323.9,106.4 L322.6,107 L320.9,106.7 L319.7,107.4 L318.8,106.5 L317.7,108 L317.8,109 L319.9,109.1 L319.2,111 L320.5,112.5 L319.8,113.7 L323.4,116.4Z",PE:"M353.2,108.8 L350.3,110 L349.1,113.5 L346.6,113 L345.1,114.1 L345.6,115.2 L344.1,116 L343.2,114.8 L337.8,117.2 L337.6,119.7 L335.5,120.2 L334.1,118.1 L331.9,118.5 L330.8,116.4 L333.1,115.1 L332.2,113.1 L334.5,112.8 L334.5,111.4 L329.8,111.1 L328.5,113 L326.4,113.2 L323.4,116.4 L319.8,113.7 L317.8,113.5 L315.2,116.2 L311.5,111.8 L309.4,111.7 L307.8,110.8 L306.4,112 L302.8,112.1 L300.6,111.9 L301.7,114.6 L302.1,118.9 L300.7,120.3 L296,122.4 L295.1,124.5 L298,124.1 L299.8,125.8 L299.1,128.1 L301.5,128.7 L301.8,130.4 L303.5,131.1 L305.8,130.8 L308.1,128.5 L308.8,126.1 L310.5,125.8 L312.5,124.2 L315.4,123.9 L317.5,125.8 L319.2,125.8 L319.7,127.2 L321.7,127.4 L323.1,128.8 L326.6,127.7 L327.6,125.4 L329.1,127.4 L330.6,126.2 L332.2,127.4 L332.2,128.7 L333.8,128.9 L334.8,130.4 L337.4,128.8 L340.5,129.2 L341.5,125.8 L343.9,126.7 L347.2,124.5 L351.4,125.8 L353.3,118.4 L353.8,112.5Z",RO:"M124.6,162.5 L127.7,161.5 L127.1,158.9 L128.9,157.5 L126.1,151.8 L127.7,149.2 L126.9,145.6 L122.4,144.8 L117.9,145.5 L116.6,143.2 L113.9,142.4 L113.4,138.1 L115,132.4 L113.4,129.1 L114.6,126.4 L112,124.1 L108.2,124.1 L103.7,121.7 L101.3,117.7 L96.6,117.7 L93.7,119.5 L91.6,122.2 L91.6,124.9 L90.6,126.5 L87.9,126.9 L84.8,128.8 L85,132.8 L83.5,134.4 L81.8,134.4 L79.5,137.4 L79.7,137.4 L79.5,144.7 L82.7,152.3 L86.1,153.9 L89.1,157 L95.3,157.2 L97.7,159.2 L100.8,158.9 L104.2,162.6 L107.6,163.9 L110.1,166.6 L117.5,166.7 L122.7,169.7 L125.1,166.3Z",AP:"M174.3,33.6 L182.5,36.1 L183.3,39.5 L185.7,41.2 L187.3,42.2 L187.6,46.5 L190.7,50.2 L193.7,53.4 L194.9,54.3 L195.3,55.7 L194.5,57 L195.1,58.3 L197.6,58.5 L199.1,57.7 L200.9,54.1 L201.5,53.9 L202.7,51.2 L206.1,48.9 L207.6,46.6 L210.2,44.9 L211.4,42.8 L214.2,40.4 L214.3,39.7 L215.4,38.3 L215.5,36.5 L216,36.1 L216.3,36.2 L217.3,35.3 L217,34.8 L215.8,35.4 L215.3,35.1 L214.8,34.5 L214.2,35 L214.2,35.3 L213.2,35.6 L213.9,35.2 L213.8,34.9 L214.4,34.3 L215,34.2 L215.5,35 L216,35.1 L216.9,34.7 L217,33.8 L216.8,32.9 L217.1,31.7 L216.4,31 L214.1,30.4 L212.8,30.7 L211.8,30.2 L211.8,29.6 L211.1,28.5 L211.2,27.9 L210.5,27.8 L210.8,27.4 L210.3,26 L209.6,23.4 L207.9,18.4 L207.4,13.4 L207.1,12.8 L206.7,13.1 L206.4,14.6 L206.4,12.4 L205.2,9.8 L203.1,7.9 L202.7,8.7 L202.6,10.2 L202.3,9.2 L201.6,10.7 L199.9,11.5 L199,12.2 L196.2,15.3 L194.2,19.8 L192.8,24.6 L188.5,28.7 L184.2,28.7 L180.8,30.7 L176.3,29.8 L174.3,26.7 L173.2,25.6 L173.4,30.4Z",AC:"M34.7,120.7 L27.5,118.9 L16.3,117.8 L10,116.1 L2.2,113.9 L0.1,114.5 L0,116.4 L1.5,117.9 L2.1,120 L6.2,124.6 L8.2,126.1 L8.5,128.2 L9.2,129.9 L7.5,133.1 L8.5,134.3 L13.4,133.8 L14.3,135.1 L17.7,138.9 L21.7,138.8 L25.7,137 L26.3,134.5 L27.8,133.3 L29.7,130.5 L30.9,130.5 L29.8,134.4 L31.2,135.7 L32,142 L33.9,144.2 L38.2,141.8 L41.9,142.4 L46,142.3 L50.4,146.2 L52.4,146.4 L54.2,142.1 L56.8,140.2 L63.8,140 L70.3,136.4 L51.5,129.2Z",CE:"M329.8,88.4 L328.4,88.6 L327.3,87.7 L326.8,86.1 L326.2,85.4 L324.6,84.6 L321.7,81.5 L317.1,78.4 L313.7,75.6 L312,75.3 L307.7,72.4 L305.5,71.9 L301.8,72.6 L295.8,73.3 L294.3,76.4 L294.6,78.5 L296.8,80.1 L297.6,84.9 L296,87.6 L296.7,91.5 L298.4,93.2 L297.7,94.3 L297.9,96.4 L299.2,97.5 L299,100 L299.8,105.3 L302.5,105.3 L303.1,108.2 L302,110.6 L300.6,111.9 L302.8,112.1 L306.4,112 L307.8,110.8 L309.4,111.7 L311.5,111.8 L315.2,116.2 L317.8,113.5 L319.8,113.7 L320.5,112.5 L319.2,111 L319.9,109.1 L317.8,109 L317.7,108 L318.8,106.5 L319.7,107.4 L320.9,106.7 L322.6,107 L323.9,106.4 L323.9,103.8 L322.1,102.7 L320.1,104 L319.7,102 L321.8,99 L324.6,97.7 L326.9,93 L331.6,89.2Z",RR:"M101.3,34 L104.2,37.7 L104.4,44.5 L107,50.9 L105.9,53 L112.7,58.9 L113,54.4 L116.7,50.7 L119.1,54 L124,53.4 L123.4,49.9 L126.7,48.5 L128.3,44 L137.8,43.9 L136.9,36.5 L135.6,34.9 L133.8,34.6 L129.5,30.1 L130.2,27.2 L129.6,25.8 L126.8,24.3 L126.5,21.5 L128.2,18.4 L128.5,14.5 L130.7,12.7 L130.7,10.4 L128.9,7.9 L126.6,7.4 L125.7,6 L126.4,4.1 L126.6,1.2 L125.1,0.4 L123.8,0.8 L121.8,0 L120.9,0.5 L120.1,4 L113.5,6.6 L113.6,8.6 L108.1,9.7 L103.7,9.9 L100.3,12.7 L97.8,13.4 L95.8,12.5 L93.3,12.7 L90.1,9.8 L86.6,8.8 L84.4,11.8 L86.6,11.2 L89.2,12.6 L90,15.6 L89,17 L88.4,20.2 L88.5,24.6 L91.2,26.5 L94.8,25.9 L96.6,26.5 L95.8,28.2 L99.6,29.6Z",AM:"M159.5,63.9 L156.3,66.7 L156,64.4 L152.3,61.9 L144.8,61 L143.4,59.2 L142.1,55 L139.3,53 L137.7,48 L137.8,43.9 L128.3,44 L126.7,48.5 L123.4,49.9 L124,53.4 L119.1,54 L116.7,50.7 L113,54.4 L112.7,58.9 L105.9,53 L107,50.9 L104.4,44.5 L104.2,37.7 L101.3,34 L99.6,29.6 L95.8,28.2 L93.6,28 L92.4,29 L89.8,29.9 L89.8,32.4 L87.3,34.8 L86.2,33.3 L83.7,35.5 L77.7,36.9 L75.8,39.8 L73.5,39.4 L72,39.5 L70.9,40.2 L68.9,39.6 L65.1,36.2 L63.3,37.7 L62.1,36.8 L62.3,32.7 L60.2,29.4 L58,29.3 L57.2,32.3 L55.1,32.9 L53.2,29.2 L51.6,29.3 L51.1,31.4 L39.9,31.6 L38.6,34.2 L39.9,36.9 L43.7,37.1 L44.6,39.5 L43.7,42.3 L40,40.8 L37.5,42.8 L37.1,50 L40.4,53.2 L40.2,56.3 L43.2,58.7 L38.4,87.1 L34.4,85.8 L28.6,85.2 L27.6,87.2 L20.7,88.2 L12.1,92.7 L10.6,94.9 L9.5,99.3 L7.8,102.2 L8.4,103.8 L7.7,105.5 L3.5,107.9 L2.2,111.9 L2.2,113.9 L10,116.1 L16.3,117.8 L27.5,118.9 L34.7,120.7 L51.5,129.2 L70.3,136.4 L79.5,137.4 L81.8,134.4 L83.5,134.4 L85,132.8 L84.8,128.8 L87.9,126.9 L90.6,126.5 L91.6,124.9 L91.6,122.2 L93.7,119.5 L96.6,117.7 L101.3,117.7 L103.7,121.7 L108.2,124.1 L112,124.1 L114.6,126.4 L140.6,125.4 L141.3,123.1 L142.6,121 L141.9,118 L142.4,116.4 L142.6,113.5 L141.7,113.1 L141.3,111.5 L141.1,110 L139.1,106.7 L139.8,104.4 L142.1,103.5 L155,76.6 L157.1,70.6 L159.7,67.6 L161.8,63.9Z"};
    const BR_VB = '0 0 353.845 367.766';
    const UF_NOME = { AC:'Acre', AL:'Alagoas', AM:'Amazonas', AP:'Amapá', BA:'Bahia', CE:'Ceará', DF:'Distrito Federal', ES:'Espírito Santo', GO:'Goiás', MA:'Maranhão', MG:'Minas Gerais', MS:'Mato Grosso do Sul', MT:'Mato Grosso', PA:'Pará', PB:'Paraíba', PE:'Pernambuco', PI:'Piauí', PR:'Paraná', RJ:'Rio de Janeiro', RN:'Rio Grande do Norte', RO:'Rondônia', RR:'Roraima', RS:'Rio Grande do Sul', SC:'Santa Catarina', SE:'Sergipe', SP:'São Paulo', TO:'Tocantins' };
    // peso relativo de leads por estado (SP domina, Sul/Sudeste fortes)
    const UF_W = { SP:100, MG:52, RJ:46, PR:38, RS:36, SC:30, BA:24, GO:20, PE:18, CE:16, DF:15, ES:14, PA:12, MT:11, MS:10, MA:9, PB:8, RN:8, AM:7, PI:6, AL:6, SE:5, RO:5, TO:4, AC:3, AP:3, RR:2 };
    const CANAIS = [
        { nome: 'Meta Ads', icon: 'fa-brands fa-meta', w: 34, cpl: 45, ctr: 1.9, paid: true },
        { nome: 'Google Ads', icon: 'fa-brands fa-google', w: 27, cpl: 60, ctr: 3.4, paid: true },
        { nome: 'Instagram', icon: 'fa-brands fa-instagram', w: 14, cpl: 32, ctr: 1.2, paid: true },
        { nome: 'LinkedIn Ads', icon: 'fa-brands fa-linkedin', w: 8, cpl: 120, ctr: 0.8, paid: true },
        { nome: 'Orgânico / SEO', icon: 'fa-solid fa-magnifying-glass', w: 10, cpl: 0, ctr: 0, paid: false },
        { nome: 'Indicação', icon: 'fa-solid fa-user-group', w: 7, cpl: 0, ctr: 0, paid: false },
    ];
    const CAMPANHAS = [
        { nome: 'Remarketing — Frota', canal: 'Meta Ads' },
        { nome: 'Search — Locação PR', canal: 'Google Ads' },
        { nome: 'Lookalike 2% — Sul', canal: 'Meta Ads' },
        { nome: 'Display — Aquisição', canal: 'Google Ads' },
        { nome: 'Reels — Institucional', canal: 'Instagram' },
        { nome: 'ABM — Grandes Contas', canal: 'LinkedIn Ads' },
    ];
    const TICKET = 61000; // ticket médio de venda (consistente com o dash de vendas)

    const fmt = v => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
    const fmtN = v => Math.round(v).toLocaleString('pt-BR');
    const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    function makeRng(seed) { let s = seed; return () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; }; }

    let DAILY = null; // [{t: Date, leads}] últimos 90 dias
    function buildDaily() {
        if (DAILY) return DAILY;
        const rng = makeRng(70260721);
        const now = new Date();
        const arr = [];
        for (let i = 189; i >= 0; i--) {
            const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
            const trend = 34 + (189 - i) * 0.42;
            const week = [0.75, 1.15, 1.2, 1.15, 1.1, 1.0, 0.7][d.getDay()];
            const noise = 0.75 + rng() * 0.5;
            let leads = Math.round(trend * week * noise);
            if (i === 4) leads = Math.round(leads * 1.7); // pico de campanha
            if (i === 0) leads = Math.round(leads * 0.35); // dia corrente parcial
            arr.push({ t: d, leads: Math.max(4, leads) });
        }
        DAILY = arr;
        return arr;
    }

    function inPeriod(d, period) {
        const now = new Date();
        if (period === 'all') return true;
        if (period === 'day') return d.toDateString() === now.toDateString();
        if (period === 'week') { const sun = new Date(now.getFullYear(), now.getMonth(), now.getDate() - now.getDay()); return d >= sun; }
        if (period === 'month') return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
        return true;
    }

    function aggregate(periodLeads) {
        const wSum = CANAIS.reduce((s, c) => s + c.w, 0);
        const varia = k => 1 + Math.sin(periodLeads * 0.013 + k) * 0.08;
        const canais = CANAIS.map((base, k) => {
            const c = { ...base, cpl: base.cpl * varia(k), ctr: base.ctr * varia(k + 3) };
            const leads = Math.round(periodLeads * c.w / wSum);
            const spend = Math.round(leads * c.cpl);
            const clicks = c.paid ? Math.round(leads / 0.11) : 0;
            const impressions = c.paid && c.ctr ? Math.round(clicks / (c.ctr / 100)) : 0;
            return { ...c, leads, spend, clicks, impressions };
        });
        const invest = canais.reduce((s, c) => s + c.spend, 0);
        const clicks = canais.reduce((s, c) => s + c.clicks, 0);
        const impressions = canais.reduce((s, c) => s + c.impressions, 0);
        const vendas = Math.round(periodLeads * 0.005); // leads de mídia convertem ~0,5% a venda
        const receita = vendas * TICKET;
        return {
            leads: periodLeads, invest, clicks, impressions, vendas, receita, canais,
            cpl: periodLeads > 0 ? invest / periodLeads : 0,
            ctr: impressions > 0 ? (clicks / impressions) * 100 : 0,
            roas: invest > 0 ? receita / invest : 0,
            conv: periodLeads > 0 ? (vendas / periodLeads) * 100 : 0,
            mql: Math.round(periodLeads * 0.12),
        };
    }

    function periodLeadsFor(daily, period) {
        return daily.filter(x => inPeriod(x.t, period)).reduce((s, x) => s + x.leads, 0);
    }

    function buildWindows(period) {
        const now = new Date(), wins = [];
        if (period === 'day') { for (let i = 6; i >= 0; i--) { const s = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i); wins.push([s, new Date(s.getFullYear(), s.getMonth(), s.getDate(), 23, 59, 59, 999)]); } }
        else if (period === 'week') { const sun = new Date(now.getFullYear(), now.getMonth(), now.getDate() - now.getDay()); for (let i = 5; i >= 0; i--) { const s = new Date(sun.getFullYear(), sun.getMonth(), sun.getDate() - i * 7); wins.push([s, new Date(s.getFullYear(), s.getMonth(), s.getDate() + 6, 23, 59, 59, 999)]); } }
        else if (period === 'month') { for (let i = 5; i >= 0; i--) { const s = new Date(now.getFullYear(), now.getMonth() - i, 1); wins.push([s, new Date(now.getFullYear(), now.getMonth() - i + 1, 0, 23, 59, 59, 999)]); } }
        else return null;
        return wins;
    }
    function seriesFor(daily, period, key) {
        const wins = buildWindows(period);
        if (!wins) return null;
        return wins.map(([a, b]) => aggregate(daily.filter(x => x.t >= a && x.t <= b).reduce((s, x) => s + x.leads, 0))[key]);
    }
    function sparkline(data, up) {
        if (!data || data.length < 2) return '';
        const w = 66, h = 22, pad = 2;
        const min = Math.min(...data), max = Math.max(...data), range = (max - min) || 1;
        const pts = data.map((v, i) => `${(pad + (i / (data.length - 1)) * (w - 2 * pad)).toFixed(1)},${(h - pad - ((v - min) / range) * (h - 2 * pad)).toFixed(1)}`).join(' ');
        return `<svg width="${w}" height="${h}" style="flex-shrink:0"><polyline points="${pts}" fill="none" stroke="${up ? GREEN : ERROR}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
    }
    const COMPARE = { day: 'ontem', week: 'semana anterior', month: 'mês anterior', all: '' };

    function kpiCard(icon, color, tint, label, value, sub, series, compareLabel, fmtVal, invert) {
        let body = `<p style="font-size:11px;color:${MUTED};margin-top:4px">${sub}</p>`;
        if (series && series.length >= 2) {
            const cur = series[series.length - 1], prev = series[series.length - 2];
            let delta = 0; if (prev !== 0) delta = ((cur - prev) / Math.abs(prev)) * 100; else if (cur > 0) delta = 100;
            const rising = delta >= 0;
            const good = invert ? !rising : rising;
            const col = good ? GREEN : ERROR;
            body = `<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:8px">
                <div style="min-width:0"><span style="display:inline-flex;align-items:center;gap:2px;font-size:11px;font-weight:600;font-family:'JetBrains Mono',monospace;color:${col}">
                    <i class="fa-solid ${rising ? 'fa-arrow-up' : 'fa-arrow-down'}" style="font-size:9px"></i>${Math.abs(delta).toFixed(0)}%</span>
                    ${compareLabel ? `<span style="font-size:9px;color:${MUTED};margin-left:4px">vs ${compareLabel}</span>` : ''}
                    <p style="font-size:9px;color:${MUTED};opacity:.7;margin-top:2px">anterior: ${fmtVal(prev)}</p></div>${sparkline(series, good)}</div>`;
        }
        return `<div class="dash-kpi">
            <div style="display:flex;align-items:center;gap:8px;margin-bottom:10px">
                <div style="width:30px;height:30px;border-radius:8px;display:flex;align-items:center;justify-content:center;background:${tint}"><i class="${icon}" style="color:${color};font-size:13px"></i></div>
                <p style="font-size:11px;color:${MUTED}">${label}</p></div>
            <p class="dash-kpi-val">${value}</p>${body}</div>`;
    }

    function leadsPorDia(daily, period) {
        let days = daily.filter(x => inPeriod(x.t, period));
        if (days.length < 2) days = daily.slice(-14);
        if (days.length > 31) days = days.slice(-31);
        const idx0 = daily.indexOf(days[0]);
        const ma = days.map((_, k) => {
            const gi = idx0 + k; let s = 0, n = 0;
            for (let j = Math.max(0, gi - 6); j <= gi; j++) { s += daily[j].leads; n++; }
            return s / n;
        });
        const W = Math.max(560, days.length * 42), H = 210, padL = 34, padR = 12, padT = 14, padB = 26;
        const iw = W - padL - padR, ih = H - padT - padB;
        const maxV = Math.max(...days.map(d => d.leads), ...ma) * 1.1 || 10;
        const x = i => padL + (days.length === 1 ? iw / 2 : (i / (days.length - 1)) * iw);
        const y = v => padT + ih - (v / maxV) * ih;
        const fmtDay = d => `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`;
        let grid = '', yl = '';
        for (let g = 0; g <= 4; g++) { const v = maxV * g / 4, yy = y(v); grid += `<line x1="${padL}" y1="${yy}" x2="${W - padR}" y2="${yy}" stroke="var(--line)"/>`; yl += `<text x="${padL - 6}" y="${yy + 3}" text-anchor="end" fill="${MUTED}" font-size="9" font-family="JetBrains Mono,monospace">${Math.round(v)}</text>`; }
        const step = Math.ceil(days.length / 12);
        let xl = '';
        days.forEach((d, i) => { if (i % step === 0 || i === days.length - 1) xl += `<text x="${x(i)}" y="${H - 8}" text-anchor="middle" fill="${MUTED}" font-size="8" font-family="JetBrains Mono,monospace">${fmtDay(d.t)}</text>`; });
        const linePts = days.map((d, i) => `${x(i).toFixed(1)},${y(d.leads).toFixed(1)}`).join(' ');
        const maPts = ma.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
        const dots = days.map((d, i) => `<circle cx="${x(i).toFixed(1)}" cy="${y(d.leads).toFixed(1)}" r="2.6" fill="${CYAN}" stroke="var(--bg)" stroke-width="1"><title>${fmtDay(d.t)}: ${d.leads} leads</title></circle>`).join('');
        const area = `${linePts} ${x(days.length - 1).toFixed(1)},${y(0)} ${x(0).toFixed(1)},${y(0)}`;
        return `<div class="dash-glass" style="padding:20px">
            <h3 style="font-weight:600;font-size:14px;color:${AMBER}">Leads por Dia</h3>
            <p style="font-size:11px;color:${MUTED};margin:2px 0 12px">Evolução diária de leads com média móvel de 7 dias</p>
            <div style="overflow-x:auto"><svg viewBox="0 0 ${W} ${H}" width="${W}" style="max-width:100%;min-width:${Math.min(W, 560)}px">
                <defs><linearGradient id="mktArea" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${CYAN}" stop-opacity="0.22"/><stop offset="100%" stop-color="${CYAN}" stop-opacity="0"/></linearGradient></defs>
                ${grid}${yl}${xl}
                <polygon points="${area}" fill="url(#mktArea)"/>
                <polyline points="${maPts}" fill="none" stroke="${MUTED}" stroke-width="1.3" stroke-dasharray="4 4" opacity="0.7"/>
                <polyline points="${linePts}" fill="none" stroke="${CYAN}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>
                ${dots}</svg></div>
            <div style="display:flex;gap:16px;margin-top:8px;font-size:10px;color:${MUTED};font-family:'JetBrains Mono',monospace">
                <span><span style="display:inline-block;width:14px;height:2px;background:${CYAN};vertical-align:middle;margin-right:4px"></span>Leads/dia</span>
                <span><span style="display:inline-block;width:14px;height:0;border-top:2px dashed ${MUTED};vertical-align:middle;margin-right:4px"></span>Média móvel 7d</span></div></div>`;
    }

    function leadsPorRegiao(periodLeads) {
        const wSum = Object.values(UF_W).reduce((s, w) => s + w, 0);
        const perUf = {}; let comLead = 0;
        for (const uf in BR) { const l = Math.round(periodLeads * (UF_W[uf] || 0) / wSum); perUf[uf] = l; if (l > 0) comLead++; }
        const maxL = Math.max(1, ...Object.values(perUf));
        const shade = l => {
            if (l <= 0) return 'var(--panel-2)';
            const t = Math.pow(l / maxL, 0.55);
            return `color-mix(in srgb, #f2c811 ${Math.round(16 + 84 * t)}%, var(--panel-2))`;
        };
        const paths = Object.keys(BR).map(uf => `<path d="${BR[uf]}" fill="${shade(perUf[uf])}" stroke="var(--panel)" stroke-width="0.6"><title>${UF_NOME[uf]}: ${fmtN(perUf[uf])} leads</title></path>`).join('');
        const top = Object.entries(perUf).sort((a, b) => b[1] - a[1]).slice(0, 5);
        const topHtml = top.map(([uf, l]) => `<div style="display:flex;justify-content:space-between;font-size:11px;padding:3px 0"><span style="color:var(--text)">${uf} · ${UF_NOME[uf]}</span><span style="font-family:'JetBrains Mono',monospace;color:${AMBER}">${fmtN(l)}</span></div>`).join('');
        return `<div class="dash-glass" style="padding:20px">
            <h3 style="font-weight:600;font-size:14px;color:${AMBER}">Leads por Região</h3>
            <p style="font-size:11px;color:${MUTED};margin:2px 0 8px">${fmtN(periodLeads)} leads · ${comLead} estados</p>
            <div class="mkt-map-grid" style="display:grid;grid-template-columns:1.4fr 1fr;gap:12px;align-items:center">
                <div><svg viewBox="${BR_VB}" style="width:100%;max-height:300px">${paths}</svg>
                    <div style="display:flex;align-items:center;justify-content:center;gap:8px;margin-top:6px;font-size:9px;color:${MUTED};font-family:'JetBrains Mono',monospace">
                        Menos<span style="width:90px;height:8px;border-radius:2px;background:linear-gradient(90deg,color-mix(in srgb,#f2c811 16%,var(--panel-2)),#f2c811)"></span>Mais</div></div>
                <div><p style="font-size:10px;color:${MUTED};text-transform:uppercase;letter-spacing:.05em;font-family:'JetBrains Mono',monospace;margin-bottom:6px">Top estados</p>${topHtml}</div></div></div>`;
    }

    function porCanal(agg) {
        const maxL = Math.max(1, ...agg.canais.map(c => c.leads));
        const rows = agg.canais.map(c => `<div style="margin-bottom:11px">
            <div style="display:flex;justify-content:space-between;font-size:11px;margin-bottom:4px">
                <span style="font-weight:500;display:flex;align-items:center;gap:7px"><i class="${c.icon}" style="color:${AMBER};width:14px;text-align:center"></i>${c.nome}</span>
                <span style="color:${MUTED};font-family:'JetBrains Mono',monospace">${fmtN(c.leads)} leads${c.cpl ? ` · ${fmt(c.cpl)}/lead` : ' · orgânico'}</span></div>
            <div class="dash-bar-track"><div class="dash-bar-fill" style="width:${(c.leads / maxL) * 100}%;background:${c.paid ? AMBER : GREEN};opacity:.85"></div></div></div>`).join('');
        return `<div class="dash-glass" style="padding:20px">
            <h3 style="font-weight:600;font-size:14px">Desempenho por Canal</h3>
            <p style="font-size:11px;color:${MUTED};margin:2px 0 14px">Leads e custo por lead por origem</p>${rows}</div>`;
    }

    function funilMkt(agg) {
        const stages = [
            { label: 'Impressões', v: agg.impressions }, { label: 'Cliques', v: agg.clicks },
            { label: 'Leads', v: agg.leads }, { label: 'MQL', v: agg.mql }, { label: 'Vendas', v: agg.vendas },
        ];
        const FC = ['#f2c811', '#e0b021', '#cf9a2f', '#b3d13a', '#9cff93'];
        const maxV = Math.max(1, stages[0].v);
        const wFor = v => 44 + 56 * Math.sqrt(v / maxV);
        let rows = '';
        stages.forEach((st, i) => {
            if (i > 0) { const conv = stages[i - 1].v > 0 ? (st.v / stages[i - 1].v * 100) : 0; rows += `<div style="display:flex;justify-content:center;padding:4px 0"><span style="display:inline-flex;align-items:center;gap:4px;font-size:10px;padding:2px 9px;border-radius:999px;background:var(--panel-2);border:1px solid var(--line-2)"><i class="fa-solid fa-chevron-down" style="font-size:8px;color:${MUTED}"></i><span style="color:${AMBER};font-family:'JetBrains Mono',monospace">${conv < 1 ? conv.toFixed(1) : Math.round(conv)}%</span></span></div>`; }
            const topW = wFor(st.v), botW = i < stages.length - 1 ? wFor(stages[i + 1].v) : topW * 0.6;
            const lt = (100 - topW) / 2, lb = (100 - botW) / 2;
            const clip = `polygon(${lt}% 0, ${100 - lt}% 0, ${100 - lb}% 100%, ${lb}% 100%)`;
            const cW = Math.min(topW, botW);
            rows += `<div style="position:relative;height:50px">
                <div style="position:absolute;inset:0;clip-path:${clip};background:linear-gradient(180deg,${FC[i]},${FC[i]}cc)"></div>
                <div style="position:absolute;top:0;bottom:0;left:50%;transform:translateX(-50%);width:${cW}%;display:flex;align-items:center;justify-content:space-between;gap:12px;color:#04220a">
                    <span style="font-size:12px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${st.label}</span>
                    <span style="font-size:15px;font-weight:800;font-family:'JetBrains Mono',monospace;flex-shrink:0">${fmtN(st.v)}</span></div></div>`;
        });
        return `<div class="dash-glass" style="padding:20px">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:14px">
                <div><h3 style="font-weight:600;font-size:14px">Funil de Marketing</h3><p style="font-size:11px;color:${MUTED};margin-top:2px">Impressão → clique → lead → MQL → venda</p></div>
                <div style="text-align:right"><p style="font-size:20px;font-weight:800;color:${AMBER};line-height:1;font-family:'JetBrains Mono',monospace">${agg.leads > 0 ? (agg.vendas / agg.leads * 100).toFixed(1) : 0}%</p><p style="font-size:9px;color:${MUTED};margin-top:3px">Lead → venda</p></div></div>
            <div style="max-width:520px;margin:0 auto">${rows}</div></div>`;
    }

    function tabelaCampanhas(agg) {
        const rng = makeRng(99);
        const canalById = Object.fromEntries(agg.canais.map(c => [c.nome, c]));
        const rows = CAMPANHAS.map(cp => {
            const c = canalById[cp.canal] || agg.canais[0];
            const share = 0.25 + rng() * 0.5;
            const leads = Math.max(1, Math.round(c.leads * share / 2.5));
            const clicks = c.clicks ? Math.round(c.clicks * share / 2.5) : Math.round(leads / 0.11);
            const impr = c.impressions ? Math.round(c.impressions * share / 2.5) : Math.round(clicks / 0.02);
            const spend = Math.round(leads * (c.cpl || 14));
            const ctr = impr > 0 ? (clicks / impr * 100) : 0;
            return { ...cp, leads, clicks, impr, spend, ctr, cpl: leads > 0 ? spend / leads : 0 };
        }).sort((a, b) => b.leads - a.leads);
        return `<div class="dash-glass" style="padding:20px">
            <h3 style="font-weight:600;font-size:14px;display:flex;align-items:center;gap:8px"><i class="fa-solid fa-rectangle-ad" style="color:${AMBER};font-size:12px"></i>Campanhas ativas</h3>
            <p style="font-size:11px;color:${MUTED};margin:2px 0 14px">Desempenho por campanha no período</p>
            <div style="overflow-x:auto"><table><thead><tr>
                <th>Campanha</th><th>Canal</th><th style="text-align:right">Impressões</th><th style="text-align:right">Cliques</th><th style="text-align:center">CTR</th><th style="text-align:right">Leads</th><th style="text-align:right">CPL</th><th style="text-align:right">Investido</th></tr></thead>
                <tbody>${rows.map(r => `<tr>
                    <td style="font-weight:500;white-space:nowrap">${esc(r.nome)}</td>
                    <td style="color:${MUTED};white-space:nowrap">${esc(r.canal)}</td>
                    <td style="text-align:right;font-family:'JetBrains Mono',monospace;color:${MUTED}">${fmtN(r.impr)}</td>
                    <td style="text-align:right;font-family:'JetBrains Mono',monospace;color:${MUTED}">${fmtN(r.clicks)}</td>
                    <td style="text-align:center"><span style="font-size:10px;padding:1px 7px;border-radius:999px;background:rgba(138,242,255,0.12);color:${CYAN};font-family:'JetBrains Mono',monospace">${r.ctr.toFixed(1)}%</span></td>
                    <td style="text-align:right;font-family:'JetBrains Mono',monospace;color:${AMBER}">${fmtN(r.leads)}</td>
                    <td style="text-align:right;font-family:'JetBrains Mono',monospace">${fmt(r.cpl)}</td>
                    <td style="text-align:right;font-family:'JetBrains Mono',monospace;font-weight:600">${fmt(r.spend)}</td></tr>`).join('')}</tbody></table></div></div>`;
    }

    function render(container, period) {
        const daily = buildDaily();
        period = period || 'month';
        const periodLeads = periodLeadsFor(daily, period);
        const A = aggregate(periodLeads);
        const cmp = COMPARE[period];

        const kpis = `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px">
            ${kpiCard('fa-solid fa-user-plus', '#e0508f', 'rgba(255,105,180,0.15)', 'Leads gerados', fmtN(A.leads), 'no período', seriesFor(daily, period, 'leads'), cmp, v => fmtN(v))}
            ${kpiCard('fa-solid fa-money-bill-trend-up', CYAN, 'rgba(138,242,255,0.15)', 'Investimento', fmt(A.invest), 'em mídia paga', seriesFor(daily, period, 'invest'), cmp, fmt)}
            ${kpiCard('fa-solid fa-tag', AMBER, 'rgba(242,200,17,0.15)', 'CPL', fmt(A.cpl), 'custo por lead', seriesFor(daily, period, 'cpl'), cmp, fmt, true)}
            ${kpiCard('fa-solid fa-arrow-pointer', 'var(--violet)', 'rgba(177,140,255,0.15)', 'CTR médio', `${A.ctr.toFixed(1)}%`, `${fmtN(A.clicks)} cliques`, seriesFor(daily, period, 'ctr'), cmp, v => `${v.toFixed(1)}%`)}
            ${kpiCard('fa-solid fa-arrow-trend-up', GREEN, 'rgba(156,255,147,0.15)', 'ROAS', `${A.roas.toFixed(1)}x`, `${fmtN(A.vendas)} vendas · ${A.conv.toFixed(1)}% conv.`, seriesFor(daily, period, 'roas'), cmp, v => `${v.toFixed(1)}x`)}
        </div>`;

        const PERIODS = [['day', 'Hoje'], ['week', 'Semana'], ['month', 'Mês'], ['all', 'Total']];
        const header = `<div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px">
            <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">
                <span class="dash-chip" style="background:rgba(242,200,17,0.15);color:${AMBER}"><i class="fa-solid fa-database" style="font-size:10px"></i>Demonstração</span>
                <span style="display:inline-flex;align-items:center;gap:6px;font-size:11px;color:${MUTED}"><span style="position:relative;display:flex;width:7px;height:7px"><span style="position:absolute;width:100%;height:100%;border-radius:999px;background:${AMBER};opacity:.75;animation:ping 1.4s cubic-bezier(0,0,0.2,1) infinite"></span><span style="position:relative;width:7px;height:7px;border-radius:999px;background:${AMBER}"></span></span>Nomes e valores fictícios</span></div>
            <div style="display:flex;background:var(--panel);border:1px solid var(--line-2);border-radius:9px;padding:2px" id="mktTabs">
                ${PERIODS.map(([id, lb]) => `<button class="dash-tab${id === period ? ' active' : ''}" data-period="${id}" style="${id === period ? `background:${AMBER};color:var(--bg)` : ''}">${lb}</button>`).join('')}</div></div>`;

        container.innerHTML = header + kpis + leadsPorDia(daily, period) +
            `<div class="dash-two-col">${leadsPorRegiao(periodLeads)}${porCanal(A)}</div>` +
            funilMkt(A) + tabelaCampanhas(A);

        container.querySelector('#mktTabs').addEventListener('click', e => {
            const btn = e.target.closest('.dash-tab'); if (btn) render(container, btn.dataset.period);
        });
    }
    return { render };
})();

export default function (el) {
  el.innerHTML = '<div class="d-barra"><div class="d-abas" role="group" aria-label="Painel"><button data-d="v" aria-pressed="true">Vendas</button><button data-d="m" aria-pressed="false">Marketing</button></div></div><div class="ilha dash"></div>';
  const alvo = el.querySelector('.ilha');
  el.addEventListener('click', (e) => {
    const b = e.target.closest('[data-d]'); if (!b) return;
    el.querySelectorAll('[data-d]').forEach((x) => x.setAttribute('aria-pressed', x === b));
    (b.dataset.d === 'v' ? salesDash : marketingDash).render(alvo, 'month');
    dispatchEvent(new CustomEvent('etapa', { detail: b.dataset.d === 'v' ? ['crm', 'api', 'ven'] : ['ads', 'api', 'mkt'] }));
  });
  salesDash.render(alvo, 'month');
  globalThis.etapaAtual = ['crm', 'api', 'ven']; dispatchEvent(new CustomEvent('etapa', { detail: ['crm', 'api', 'ven'] }));
}
