// Desenhos de fluxo no estilo n8n. Mostram a arquitetura; configurações, prompts e credenciais ficam de fora.
// Linha: id | coluna | linha | ícone | título | detalhe | tipo | forma (trigger, agent, sub)
import fs from 'node:fs';

const TIPOS = {
  gat: ['#ff9f43', 'Gatilho'], log: ['#f2c811', 'Lógica / Código'], ia: ['#b18cff', 'Inteligência artificial'],
  db: ['#3ECF8E', 'Banco de dados'], cw: ['#1f93ff', 'WhatsApp / Mensagens'], crm: ['#2FC6F6', 'CRM'],
  tela: ['#8af2ff', 'Tela do sistema'], ext: ['#ff7a68', 'Serviço externo'], ok: ['#9cff93', 'Resultado'],
};
const DIM = { agent: [200, 76], sub: [48, 48] };
export const dim = (n) => DIM[n.shape] || [64, 64];

function fluxo(name, nos, ligacoes, extra = {}) {
  const usados = [];
  const nodes = nos.trim().split('\n').map((l) => {
    const [id, c, r, icon, label, sub, tipo, shape = 'node'] = l.split('|').map((x) => x.trim());
    if (!usados.includes(tipo)) usados.push(tipo);
    return { id, x: 34 + 158 * +c, y: 34 + 138 * +r, icon, label, sub, color: TIPOS[tipo][0], shape };
  });
  const connections = ligacoes.trim().split(/\s*;\s*/).filter(Boolean).map((l) => {
    const [, from, seta, to, label] = l.match(/^(\w+)(>|~)(\w+)(?::(.*))?$/);
    return { from, to, label, ...(seta === '~' && { type: 'resource' }) };
  });
  const topo = Math.min(...nodes.map((n) => n.y)) - 34; nodes.forEach((n) => { n.y -= topo; });
  const width = Math.max(...nodes.map((n) => n.x + (n.shape === 'agent' ? 200 : 64))) + 40;
  const height = Math.max(...nodes.map((n) => n.y)) + 130;
  return { name, nodes, connections, width, height, legend: usados.map((t) => ({ color: TIPOS[t][0], label: TIPOS[t][1] })), ...extra };
}

const n8n = JSON.parse(fs.readFileSync(new URL('./fluxos-n8n.json', import.meta.url), 'utf8'));
n8n.sdr[0].name = 'V1: primeiro contato';
n8n.sdr[1].name = 'V1: atendimento';
n8n.blog_auto[0].alias = { pau: ['trg', 'sel'], pes: ['pes', 'pre'], red: ['ger', 'san'], seo: ['slg', 'met', 'key'], cap: ['imp', 'img', 'crp', 'upl'], pub: ['mon', 'pub', 'upd'] };
n8n.followup[0].alias = { ver: ['trg', 'le', 'dd'], hor: ['h1', 'h2', 'h3'], resp: ['g1', 'g2', 'g3'], env1: ['e1', 'u1', 'm1'], env2: ['e2', 'u2', 'm2'], env3: ['e3', 'u3', 'm3'] };

export const fluxos = {
  'agente-sdr': [
    fluxo('V2: em produção', `
wa|0|1|comment-dots|WhatsApp|API oficial|cw|trigger
ent|1|1|layer-group|Entrada|junta mensagens, ouve áudio|log
orq|2|1|shuffle|Orquestrador|máquina de estados|log
int|3|0|robot|Intérprete|só classifica e tira dúvidas|ia|agent
ch|2.75|1.05|brain|Modelo|OpenAI|ia|sub
rag|3.35|1.05|book|Base|conhecimento|db|sub
mem|3.95|1.05|database|Memória|da conversa|db|sub
fup|1|2.2|clock|Follow-up|3 toques, hora comercial|gat|trigger
age|5|0|calendar|Agenda|horários livres|ext
crm|5|1|address-book|CRM|empresa, funil, dono|crm
env|5|2.4|paper-plane|Envio|texto, áudio ou mídia|cw
qa|6.2|1|user-shield|QA|outro modelo avalia|ia
vig|6.2|2.4|heart-pulse|Vigia|falhas a cada 15 min|log`,
      'wa>ent;ent>orq;orq>int;int~ch;int~rag;int~mem;fup>orq;int>age:horário;int>crm:qualificou;orq>env:resposta;crm>qa;env>vig'),
    ...n8n.sdr,
  ],
  'follow-up': n8n.followup,
  'integracao-crm': [
    fluxo('Migração sem parar', `
lead|0|1|bolt|Lead novo|formulário ou WhatsApp|gat|trigger
rot|1|1|shuffle|Sorteio por volume|20% até 100%|log
ada|2|1|plug|Camada de CRM|mesmos comandos|log
bit|3|0|building|Bitrix24|CRM antigo|crm
rd|3|2|bullseye|RD Station|CRM novo|crm
cnpj|4|2|fingerprint|Empresa|criada pelo CNPJ|ext
dono|5|2|user-tie|Responsável|distribuição por regra|log
rec|5|0|code-compare|Conferência|banco contra CRM|db
ok|6|1|circle-check|Negociação|no funil certo|ok`,
      'lead>rot;rot>ada;ada>bit:antigo;ada>rd:novo;rd>cnpj;cnpj>dono;bit>rec;dono>ok;rec>ok'),
    ...n8n.integracao,
  ],
  'blog-automatico': n8n.blog_auto,
  'painel-sdr': [fluxo('Auditoria das conversas', `
bt|0|1|bolt|Analisar|só quando alguém pede|gat|trigger
bus|1|1|comments|Busca conversas|últimas 26 horas|cw
lim|2|1|filter|Prepara|tira ruído e agrupa|log
jul|3|1|user-shield|Avaliador|rubrica de atendimento|ia|agent
nia|4.6|0|robot|Nota da IA|como respondeu|ia
npr|4.6|1|list-check|Nota do processo|seguiu as etapas?|log
ano|4.6|2|triangle-exclamation|Anomalias|com a mensagem exata|log
gra|5.8|1|database|Histórico|por execução|db
pai|7|1|chart-line|Painel|funil, custo e qualidade|tela`,
    'bt>bus;bus>lim;lim>jul;jul>nia;jul>npr;jul>ano;nia>gra;npr>gra;ano>gra;gra>pai')],
  'pos-venda': [
    fluxo('Da mensagem à entrega', `
zap|0|1|comment-dots|WhatsApp|cliente relata|cw|trigger
tri|1|1|robot|Triagem por IA|placa, KM e sintoma|ia
gar|2|0|shield-halved|Garantia|modelo, data da NF e KM|log
os|2.6|1|clipboard-list|Ordem de serviço|aberta já preenchida|tela
sla|4|0|stopwatch|Dois relógios|técnico e cliente|log
pec|4|1|boxes-stacked|Peças|remessa e pedido no ERP|ext
forn|4|2|globe|Fornecedor|portal em 3 idiomas|tela
fin|5.2|1|envelope|Financeiro|e-mail com nova tentativa|ext
rel|6.4|0|chart-column|Comitê semanal|TMA, SLA e custos|tela
nps|6.4|2|star|NPS|depois da entrega|ok`,
      'zap>tri;tri>gar;gar>os;tri>os;os>sla;os>pec;os>forn;pec>fin;sla>rel;fin>rel;os>nps'),
    fluxo('Agente do WhatsApp', `
trg|0|1|comment-dots|Mensagem|número do pós-venda|cw|trigger
hum|1|1|user-shield|Técnico assumiu?|a IA se cala|log
mid|2|0|microphone-lines|Áudio e foto|viram texto|ia
ag|3|1|robot|Agente de triagem|uma pergunta por vez|ia|agent
s1|2.85|2.1|brain|Modelo|IA|ia|sub
s2|3.45|2.1|database|Frota|chassi e placa|db|sub
s3|4.05|2.1|book|Manual|dúvidas de uso|db|sub
rot|4.6|1|code-branch|O que é?|defeito, dúvida, venda|log
abr|5.8|0|clipboard-list|Abre a OS|com resumo e mídia|ok
com|5.8|1|handshake|Comercial|peça ou veículo|cw
pas|5.8|2|headset|Técnico|parado ou risco|cw`,
      'trg>hum;hum>mid:mídia;hum>ag:texto;mid>ag;ag~s1;ag~s2;ag~s3;ag>rot;rot>abr:defeito;rot>com:compra;rot>pas:urgente'),
    fluxo('Peças e financeiro', `
pc|0|1|boxes-stacked|Peça na OS|origem e quem paga|tela|trigger
cf|1|1|location-dot|CFOP|dentro ou fora do PR|log
rm|2|1|file-invoice|Remessa|gerada no ERP|ext
em|3|1|envelope|E-mail com PDF|para o financeiro|ext
okk|4|1|code-branch|Saiu?|confere o envio|log
fim|5|0|circle-check|Registrado|na linha do tempo|ok
ret|5|1|rotate|Tenta de novo|sozinho|log
avi|6|2|triangle-exclamation|Avisa na OS|motivo e botão de reenviar|tela`,
      'pc>cf;cf>rm;rm>em;em>okk;okk>fim:sim;okk>ret:não;ret>avi:ainda não'),
  ],
  telemetria: [fluxo('Do veículo à tela', `
ras|0|1|satellite-dish|Rastreador|leituras do veículo|gat|trigger
ing|1|1|cloud-arrow-up|Ingestão|valida e padroniza|log
rt|2|0|bolt|Tempo real|empurra para a tela|ext
ban|2|2|database|Histórico|por veículo e dia|db
via|3|2|route|Viagens|começo, fim e consumo|log
car|3|1|charging-station|Recargas|energia e tempo|log
ale|4|1|triangle-exclamation|Falhas|código e episódio|log
ana|4.4|2|robot|Resumo por IA|no idioma da pessoa|ia
ace|5.4|1|user-shield|Acesso|cliente, contrato, frota|log
pai|6.6|1|map-location-dot|Painel|mapa, gráficos, relatórios|tela`,
    'ras>ing;ing>rt;ing>ban;ban>via;ban>car;car>ale;via>ana;rt>ace;ale>ace;ana>ace;ace>pai')],
  'portal-de-lotes': [fluxo('Da reserva ao contrato', `
mapa|0|1|map|Mapa de lotes|situação ao vivo|tela|trigger
sim|1|1|calculator|Simulador|Tabela Price|log
res|2|1|lock|Reserva|trava o lote|log
srv|3|0|server|Servidor|refaz a conta|log
mail|3|2|envelope|Avisos|e-mail a cada etapa|ext
apr|4|1|user-check|Aprovação|diretoria decide|tela
pro|5|1|list-check|Proposta|oito etapas|log
lib|6|0|rotate|Recusou|lote volta ao mapa|log
ven|6|1|circle-check|Vendido|com o comprovante|ok`,
    'mapa>sim;sim>res;res>srv;res>mail;srv>apr;mail>apr;apr>pro:aceita;apr>lib:recusa;pro>ven')],
  dashboards: [fluxo('Das origens ao painel', `
crm|0|0|address-book|CRM|negociações e etapas|crm|trigger
ads|0|1|bullhorn|Anúncios|Meta e Google|ext|trigger
api|1.4|.5|code|Padroniza|nomes, datas, moeda|log
cal|2.6|.5|calculator|Calcula|uma regra por indicador|log
cmp|3.8|.5|code-compare|Compara|com o período anterior|log
ven|5|0|chart-column|Vendas|funil e ranking|tela
mkt|5|1|chart-pie|Marketing|canal, custo e região|tela`,
    'crm>api;ads>api;api>cal;cal>cmp;cmp>ven;cmp>mkt')],
  'mythos-factory': [fluxo('Linha de produção', `
rot|0|1|pen-nib|Roteiro|narração e cenas|ia|trigger
rev|1|1|user-check|Eu aprovo|corrijo o que precisar|tela
img|2|0|image|Imagens|uma por cena|ia
voz|2|2|microphone-lines|Narração|e tempo das palavras|ia
lot|3|0|layer-group|Lote|quando a API recusa|log
ani|4|0|film|Movimento|5% IA, resto 2.5D|ia
mon|5|1|scissors|Montagem|corte, legenda, trilha|log
qc|6|1|list-check|Confere|áudio, quadro, duração|log
pub|7|1|share-nodes|Pacote|vídeo, capa, textos, data|ok`,
    'rot>rev;rev>img;rev>voz;img>lot;lot>ani;voz>mon;ani>mon;mon>qc;qc>pub')],
  'motor-de-video': [fluxo('Do texto ao vídeo', `
txt|0|1|pen-nib|Roteiro|nove blocos curtos|log|trigger
voz|1|1|microphone-lines|Narração|voz gerada|ia
sin|2|1|wave-square|Sincronia|tempo de cada palavra|log
cen|3|1|code|Cena|funções que desenham|log
som|3|2|music|Efeitos|som criado por código|log
qua|4|1|film|Quadros|30 por segundo|log
cap|4|0|image|Capa|também por código|log
fim|5|1|circle-check|Episódio|vídeo, capa e legenda|ok`,
    'txt>voz;voz>sin;sin>cen;sin>som;cen>qua;cen>cap;som>fim;qua>fim;cap>fim')],
  legendar: [fluxo('Do envio ao download', `
sub|0|1|cloud-arrow-up|Envio|direto ao armazenamento|ext|trigger
cot|1|1|user-shield|Conta e cota|minutos do plano|log
tra|2|1|microphone-lines|Transcrição|tempo por palavra|ia
edi|3|1|pen-to-square|Editor|texto, modelo, posição|tela
pre|4|0|eye|Prévia|ao vivo no navegador|tela
com|4|1|code|Mesmo desenho|um componente só|log
ren|5|1|server|Vídeo final|funções sob demanda|ext
srt|5|2|file-lines|Arquivo .srt|para outros editores|ok
bai|6|1|download|Download|pronto para postar|ok`,
    'sub>cot;cot>tra;tra>edi;edi>pre;edi>com;com>ren;com>srt;ren>bai')],
  'criador-de-post': [fluxo('Do link ao post', `
ent|0|1|link|Entrada|link, loja ou tema|tela|trigger
ler|1|1|magnifying-glass|Lê o produto|foto, nome e preço|log
mar|2|1|palette|Regras da marca|paleta, tom, pilares|db
cop|3|0|pen-nib|Texto|legenda e hashtags|ia
img|3|2|image|Imagem|foto refeita no estilo|ia
sem|4.2|2|code-branch|Falhou a foto?|segue pela descrição|log
pos|5.4|1|circle-check|Post|único ou carrossel|ok`,
    'ent>ler;ler>mar;mar>cop;mar>img;img>sem;cop>pos;sem>pos')],
  organizador: [fluxo('Tudo num lugar', `
tec|0|1|keyboard|Tecla N|escreve como fala|tela|trigger
ent|1|1|code|Interpreta|data, hora, projeto|log
cu|0|0|list-check|ClickUp|tarefas do trabalho|ext|trigger
gc|0|2|calendar|Google Agenda|reuniões|ext|trigger
jun|2|1|layer-group|Uma lista só|sem duplicar|db
hoj|3.2|0|sun|Hoje|o que fazer agora|tela
cal|3.2|1|calendar-days|Calendário|arrasta no horário livre|tela
cof|3.2|2|vault|Cofre|cifrado no navegador|log`,
    'cu>jun;tec>ent;ent>jun;gc>jun;jun>hoj;jun>cal;jun>cof')],
};
