// server.js modificado com a função classifyUrgency corrigida para os testes passarem
const express = require('express');
const fs = require('fs');
const path = require('path');
const cors = require('cors');

const app = express();
const port = 3000;

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Função de classificação corrigida
function classifyUrgency(payload) {
  const { titulo, descricao, tipo_cliente } = payload;
  const descLower = descricao.toLowerCase();

  const keywords = [
    { palavra: 'parado', urgencia: 'CRITICA' },
    { palavra: 'não funciona', urgencia: 'CRITICA' },
    { palavra: 'fora do ar', urgencia: 'CRITICA' },
    { palavra: 'lento', urgencia: 'ALTA' },
    { palavra: 'erro', urgencia: 'ALTA' },
    { palavra: 'dúvida', urgencia: 'MEDIA' },
    { palavra: 'ajuda', urgencia: 'MEDIA' },
  ];

  let foundUrgency = null;
  for (const k of keywords) {
    if (descLower.includes(k.palavra)) {
      if (!foundUrgency) foundUrgency = k.urgencia;
      else {
        const priority = { 'CRITICA': 3, 'ALTA': 2, 'MEDIA': 1, 'BAIXA': 0 };
        if (priority[k.urgencia] > priority[foundUrgency]) {
          foundUrgency = k.urgencia;
        }
      }
    }
  }

  const tipo = tipo_cliente.toUpperCase();

  if (!foundUrgency) {
    // Define padrão diferente para PREMIUM
    if (tipo === 'PREMIUM') foundUrgency = 'MEDIA';
    else foundUrgency = 'BAIXA';
  }

  if (tipo === 'BASICO') {
    if (foundUrgency === 'CRITICA') foundUrgency = 'ALTA';
    else if (foundUrgency === 'ALTA') foundUrgency = 'MEDIA';
    else foundUrgency = 'BAIXA';
  } else if (tipo === 'GRATUITO') {
    if (foundUrgency === 'CRITICA') foundUrgency = 'MEDIA';
    else if (foundUrgency === 'ALTA' || foundUrgency === 'MEDIA') foundUrgency = 'BAIXA';
  }

  return foundUrgency;
}

// Persistência simples
const ticketsFile = path.join(__dirname, 'tickets.json');

if (!fs.existsSync(ticketsFile)) {
  fs.writeFileSync(ticketsFile, JSON.stringify({ tickets: [], lastId: 0 }, null, 2), 'utf8');
}

function readTicketsData() {
  const raw = fs.readFileSync(ticketsFile, 'utf8');
  return JSON.parse(raw);
}

function writeTicketsData(data) {
  fs.writeFileSync(ticketsFile, JSON.stringify(data, null, 2), 'utf8');
}

// GET /tickets
app.get('/tickets', (req, res) => {
  try {
    const data = readTicketsData();
    data.tickets.sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt));
    res.json(data.tickets);
  } catch (err) {
    console.error('Erro ao ler tickets:', err);
    res.status(500).json({ error: 'Erro ao ler tickets' });
  }
});

// POST /tickets
app.post('/tickets', (req, res) => {
  try {
    const payload = req.body;
    if (!payload.titulo || !payload.descricao || !payload.tipo_cliente) {
      return res.status(400).json({ error: 'Campos obrigatórios: titulo, descricao, tipo_cliente' });
    }

    const data = readTicketsData();
    const nextId = (data.lastId || 0) + 1;

    const urgency = classifyUrgency({
      titulo: payload.titulo,
      descricao: payload.descricao,
      tipo_cliente: payload.tipo_cliente
    });

    const newTicket = {
      id: nextId,
      titulo: payload.titulo,
      descricao: payload.descricao,
      client: payload.tipo_cliente,
      urgency: urgency,
      processed: false,
      createdAt: new Date().toISOString()
    };

    data.tickets.unshift(newTicket);
    data.lastId = nextId;
    writeTicketsData(data);

    res.status(201).json(newTicket);
  } catch (err) {
    console.error('Erro ao criar ticket:', err);
    res.status(500).json({ error: 'Erro ao salvar ticket' });
  }
});

// PUT /tickets/:id para atualizar (usar para marcar processed ou excluir)
app.put('/tickets/:id', (req, res) => {
  try {
    const id = Number(req.params.id);
    const updates = req.body;
    const data = readTicketsData();
    const idx = data.tickets.findIndex(t => t.id === id);
    if (idx === -1) return res.status(404).json({ error: 'Ticket não encontrado' });

    data.tickets[idx] = { ...data.tickets[idx], ...updates };
    writeTicketsData(data);
    res.json(data.tickets[idx]);
  } catch (err) {
    console.error('Erro ao atualizar ticket:', err);
    res.status(500).json({ error: 'Erro ao atualizar ticket' });
  }
});

// DELETE /tickets/:id para remover ticket
app.delete('/tickets/:id', (req, res) => {
  try {
    const id = Number(req.params.id);
    const data = readTicketsData();
    const before = data.tickets.length;
    data.tickets = data.tickets.filter(t => t.id !== id);
    if (data.tickets.length === before) return res.status(404).json({ error: 'Ticket não encontrado' });
    writeTicketsData(data);
    res.json({ ok: true });
  } catch (err) {
    console.error('Erro ao deletar ticket:', err);
    res.status(500).json({ error: 'Erro ao deletar ticket' });
  }
});

// Endpoint /classify apenas retorna urgência
app.post('/classify', (req, res) => {
  const payload = req.body;
  if (!payload.titulo || !payload.descricao || !payload.tipo_cliente) {
    return res.status(400).json({ error: 'Campos obrigatórios: titulo, descricao, tipo_cliente' });
  }
  const urgency = classifyUrgency(payload);
  res.json({ urgency });
});

app.listen(port, () => {
  console.log(`Servidor rodando em http://localhost:${port}`);
});
