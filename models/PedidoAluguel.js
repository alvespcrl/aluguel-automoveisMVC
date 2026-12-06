const mongoose = require('mongoose');

const STATUS = ['Em análise', 'Aprovado', 'Reprovado', 'Cancelado', 'Contrato em execução'];

const pedidoSchema = new mongoose.Schema({
    cliente:   { type: mongoose.Schema.Types.ObjectId, ref: 'Cliente',   required: [true, 'Escolha o cliente.'] },
    automovel: { type: mongoose.Schema.Types.ObjectId, ref: 'Automovel', required: [true, 'Escolha o automóvel.'] },
    agente:    { type: mongoose.Schema.Types.ObjectId, ref: 'Agente' },   // responsável pela análise (preenchido depois)
    dataInicio: { type: Date, required: [true, 'Informe a data de início.'] },
    dataFim: {
        type: Date,
        required: [true, 'Informe a data de fim.'],
        validate: {
            validator: function (fim) { return !this.dataInicio || fim >= this.dataInicio; },
            message: 'A data de fim não pode ser anterior à data de início.'
        }
    },
    dataCriacao: { type: Date, default: Date.now },
    status: { type: String, enum: STATUS, default: 'Em análise' }
});

pedidoSchema.methods.podeEditar = function () {
    return this.status === 'Em análise';
};

pedidoSchema.methods.podeCancelar = function () {
    return this.status === 'Em análise' || this.status === 'Aprovado';
};

pedidoSchema.methods.cancelar = function () {
    if (!this.podeCancelar()) {
        throw new Error('Este pedido não pode mais ser cancelado (status: ' + this.status + ').');
    }
    this.status = 'Cancelado';
};


// RN04: só pedido "Em análise" pode ser avaliado (cancelado nunca avança)
pedidoSchema.methods.podeSerAvaliado = function () {
    return this.status === 'Em análise';
};

// RN05: a avaliação registra o agente responsável
pedidoSchema.methods.aprovar = function (agenteId) {
    if (!this.podeSerAvaliado()) throw new Error('Só pedidos em análise podem ser avaliados (status: ' + this.status + ').');
    this.status = 'Aprovado';
    this.agente = agenteId;
};

pedidoSchema.methods.reprovar = function (agenteId) {
    if (!this.podeSerAvaliado()) throw new Error('Só pedidos em análise podem ser avaliados (status: ' + this.status + ').');
    this.status = 'Reprovado';
    this.agente = agenteId;
};

// Contrato só nasce de pedido aprovado
pedidoSchema.methods.podeIniciarContrato = function () {
    return this.status === 'Aprovado';
};

pedidoSchema.methods.iniciarContrato = function () {
    if (!this.podeIniciarContrato()) throw new Error('Só pedidos aprovados podem iniciar contrato (status: ' + this.status + ').');
    this.status = 'Contrato em execução';
};

const PedidoAluguel = mongoose.model('PedidoAluguel', pedidoSchema);
PedidoAluguel.STATUS = STATUS;
module.exports = PedidoAluguel;
