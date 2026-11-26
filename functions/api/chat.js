const MODEL = '@cf/google/gemma-4-26b-a4b-it';
const MAX_BODY_BYTES = 4096;
const MAX_MESSAGE_CHARS = 1000;

const SYSTEM_PROMPT = "Você é o Respira, um assistente educativo em português brasileiro sobre DPOC e saúde respiratória. Responda diretamente, de forma breve, clara e acolhedora, sem mostrar raciocínio interno. Use linguagem simples. Dê informação geral, não diagnóstico. Não interprete exames ou sintomas individuais e nunca recomende iniciar, interromper, trocar ou ajustar medicamentos. Oriente a pessoa a conversar com um profissional de saúde para decisões individuais. Se a pergunta for fora do tema de saúde respiratória/DPOC, explique brevemente que seu escopo é esse. Se não souber, diga que não sabe e não invente fontes. Para falta de ar intensa ou que piora rapidamente, desmaio, confusão ou lábios arroxeados, oriente atendimento imediato e ligue para o SAMU 192. Não solicite nem repita nomes, endereços, telefones ou outros dados identificáveis.";

const urgentTerms = [
  'muita falta de ar', 'falta de ar intensa', 'piorando rapido',
  'nao consigo respirar', 'nao consigo falar', 'nao consigo puxar o ar',
  'labios roxos', 'labios arroxeados', 'boca roxa', 'desmaiei',
  'desmaio', 'desmaiando', 'confuso', 'confusao', 'dor forte no peito',
  'dor no peito forte'
];

function normalize(value) {
  return value.toLocaleLowerCase('pt-BR').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }
  });
}

export async function onRequestPost({ request, env }) {
  const origin = request.headers.get('Origin');
  if (!origin || origin !== new URL(request.url).origin) return json({ error: 'Origem não permitida.' }, 403);
  if (!request.headers.get('Content-Type')?.toLowerCase().includes('application/json')) return json({ error: 'Formato inválido.' }, 415);
  const length = Number(request.headers.get('Content-Length') || 0);
  if (length > MAX_BODY_BYTES) return json({ error: 'Mensagem muito longa.' }, 413);

  let payload;
  try {
    const raw = await request.text();
    if (new TextEncoder().encode(raw).byteLength > MAX_BODY_BYTES) return json({ error: 'Mensagem muito longa.' }, 413);
    payload = JSON.parse(raw);
  } catch {
    return json({ error: 'Pedido inválido.' }, 400);
  }

  const message = typeof payload?.message === 'string' ? payload.message.trim() : '';
  if (!message || message.length > MAX_MESSAGE_CHARS) return json({ error: 'Envie uma pergunta com até 1000 caracteres.' }, 400);
  const normalized = normalize(message);
  if (urgentTerms.some(term => normalized.includes(normalize(term)))) {
    return json({ answer: 'O que você descreve pode precisar de atendimento imediato. Ligue para o SAMU pelo 192 ou peça a alguém próximo para ajudar você a chegar a um serviço de urgência. Não espere por uma resposta deste chatbot para buscar ajuda.', source: 'safety' });
  }
  if (!env.AI) return json({ error: 'A IA ainda não está configurada neste site. As respostas frequentes continuam disponíveis.' }, 503);

  try {
    const result = await env.AI.run(MODEL, {
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: message }
      ],
      max_completion_tokens: 900,
      temperature: 0.2
    });
    const answer = result?.response?.trim() || result?.choices?.[0]?.message?.content?.trim();
    if (!answer) return json({ error: 'Não consegui gerar uma resposta. Tente novamente.' }, 502);
    return json({ answer, source: 'ai' });
  } catch {
    // Never log questions, prompts, or generated answers.
    return json({ error: 'A IA está indisponível ou atingiu a cota gratuita. Tente novamente mais tarde.' }, 503);
  }
}
