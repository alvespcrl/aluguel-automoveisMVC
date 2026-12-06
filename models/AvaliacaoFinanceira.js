const mongoose = require('mongoose');

const avaliacaoSchema = new mongoose.Schema({
    pedido: { type: mongoose.Schema.Types.ObjectId, ref: 'PedidoAluguel', required: true, unique: true }, // 1 avaliação por pedido
    agente: { type: mongoose.Schema.Types.ObjectId, ref: 'Agente', required: [true, 'Escolha o agente.'] },
    dataAnalise: { type: Date, default: Date.now },
    parecer: { type: String, enum: ['aprovado', 'reprovado'], required: [true, 'Escolha o parecer.'] },
    observacao: { type: String, required: [true, 'Escreva uma observação.'], trim: true }
});

module.exports = mongoose.model('AvaliacaoFinanceira', avaliacaoSchema);