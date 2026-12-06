const mongoose = require('mongoose');

const contratoSchema = new mongoose.Schema({
    pedido: { type: mongoose.Schema.Types.ObjectId, ref: 'PedidoAluguel', required: true, unique: true }, // no máx. 1 contrato por pedido
    agente: { type: mongoose.Schema.Types.ObjectId, ref: 'Agente', required: true },                     // tem que ser um banco
    valorFinanciado: { type: Number, required: [true, 'Informe o valor financiado.'], min: [0.01, 'O valor financiado deve ser maior que zero.'] },
    prazoMeses: {
        type: Number,
        required: [true, 'Informe o prazo em meses.'],
        min: [1, 'O prazo mínimo é 1 mês.'],
        max: [60, 'O prazo máximo é 60 meses.'],
        validate: { validator: Number.isInteger, message: 'O prazo deve ser um número inteiro de meses.' }
    },
    situacao: { type: String, enum: ['Ativo', 'Quitado', 'Cancelado'], default: 'Ativo' },
    dataContrato: { type: Date, default: Date.now }
});

module.exports = mongoose.model('ContratoCredito', contratoSchema);