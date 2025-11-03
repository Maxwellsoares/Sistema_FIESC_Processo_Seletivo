/**
 * classifyUrgency(payload)
 * payload: { titulo, descricao, tipo_cliente }
 * Retorna: 'CRITICA' | 'ALTA' | 'MEDIA' | 'BAIXA'
 *
 * Esta implementação é compatível com a lógica original do server.js.
 * Use este módulo para testes unitários e para integrar à API.
 */
function classifyUrgency(payload) {
  if (!payload || typeof payload !== 'object') throw new Error('payload inválido');
  const titulo = (payload.titulo || '').toLowerCase();
  const descricao = (payload.descricao || '').toLowerCase();
  const tipo_cliente = (payload.tipo_cliente || '').toUpperCase();

  let urgencyScore = 0;

  // palavras-chave que aumentam urgência
  const criticalWords = ['incêndio','fogo','explosão','amputação','hemorragia','desmaio','parada cardíaca','grave'];
  const highWords = ['quebrado','não funciona','falha','sangramento','dor intensa','alta'];
  const mediumWords = ['lentidão','erro','não consegue','problema','atraso'];
  const lowWords = ['dúvida','pergunta','informação','consulta'];

  const text = `${titulo} ${descricao}`;

  for (const w of criticalWords) if (text.includes(w)) urgencyScore += 5;
  for (const w of highWords) if (text.includes(w)) urgencyScore += 3;
  for (const w of mediumWords) if (text.includes(w)) urgencyScore += 2;
  for (const w of lowWords) if (text.includes(w)) urgencyScore += 1;

  // heurística simples por tamanho do texto
  if ((titulo + descricao).length > 200) urgencyScore += 1;

  let urgency = 'BAIXA';
  if (urgencyScore >= 9) urgency = 'CRITICA';
  else if (urgencyScore >= 6) urgency = 'ALTA';
  else if (urgencyScore >= 3) urgency = 'MEDIA';
  else urgency = 'BAIXA';

  // Ajustar por tipo de cliente
  if (tipo_cliente === 'BASICO') {
    if (urgency === 'CRITICA') urgency = 'ALTA';
    else if (urgency === 'ALTA') urgency = 'MEDIA';
    else if (urgency === 'MEDIA') urgency = 'BAIXA';
  } else if (tipo_cliente === 'GRATUITO') {
    if (urgency === 'CRITICA') urgency = 'MEDIA';
    else if (urgency === 'ALTA') urgency = 'BAIXA';
    else if (urgency === 'MEDIA') urgency = 'BAIXA';
  }

  return urgency;
}

module.exports = { classifyUrgency };