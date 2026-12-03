const mongoose = require('mongoose');

const vinculoSchema = new mongoose.Schema({
    entidadeEmpregadora: { type: String, required: true, trim: true },
    rendimento: { type: Number, required: true, min: 0 }
}, { _id: false });


const clienteSchema = new mongoose.Schema({
    nome: { type: String, required: true, trim: true },
    cpf: { type: String, required: true, unique: true, trim: true },
    rg: { type: String, required: true, trim: true },
    endereco: { type: String, required: true, trim: true },
    profissao: { type: String, required: true, trim: true },
    vinculos: {
        type: [vinculoSchema],
        default: [],
        validate: {
            validator: (lista) => lista.length <= 3,
            message: 'Um cliente pode ter no máximo 3 vínculos empregatícios.'
        }
    }
});

module.exports = mongoose.model('Cliente', clienteSchema);