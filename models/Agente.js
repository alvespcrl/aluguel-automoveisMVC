const mongoose = require('mongoose');

const agenteSchema = new mongoose.Schema({
    nome: { type: String, required: true, trim: true },
    cnpj: { type: String, required: true, unique: true, trim: true },
    endereco: { type: String, required: true, trim: true },
    tipo: { type: String, enum: ['empresa', 'banco'], required: true }
});

module.exports = mongoose.model('Agente', agenteSchema);