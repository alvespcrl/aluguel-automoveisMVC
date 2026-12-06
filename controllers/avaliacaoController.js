const Pedido = require('../models/PedidoAluguel');
const Agente = require('../models/Agente');
const Avaliacao = require('../models/AvaliacaoFinanceira');

// Tela com os pedidos que ainda esperam análise
exports.pendentes = async (req, res) => {
    try {
        const pedidos = await Pedido.find({ status: 'Em análise' }).populate('cliente').populate('automovel');
        res.render('avaliacoes/pendentes', { pedidos });
    } catch (err) {
        res.status(500).json({ erro: err.message });
    }
};

// Formulário de avaliação de um pedido
exports.formAvaliar = async (req, res) => {
    try {
        const pedido = await Pedido.findById(req.params.pedidoId).populate('cliente').populate('automovel');
        if (!pedido) return res.status(404).json({ erro: 'Pedido nao encontrado' });
        if (!pedido.podeSerAvaliado()) return res.status(400).json({ erro: 'Este pedido não pode ser avaliado (status: ' + pedido.status + ').' });
        const agentes = await Agente.find();
        res.render('avaliacoes/avaliar', { pedido, agentes, erro: null });
    } catch (err) {
        res.status(500).json({ erro: err.message });
    }
};

// Grava a avaliação e muda o status do pedido
exports.avaliar = async (req, res) => {
    const { parecer, observacao } = req.body;
    const agente = req.session.usuario.agente;   // agente = quem está logado
    try {
        const pedido = await Pedido.findById(req.params.pedidoId).populate('cliente').populate('automovel');
        if (!pedido) return res.status(404).json({ erro: 'Pedido nao encontrado' });

        try {
            const existe = agente ? await Agente.findById(agente) : null;
            if (!existe) throw new Error('Escolha o agente.');

            // Valida a avaliação ANTES de mexer no pedido (se falhar, nada é salvo)
            const avaliacao = new Avaliacao({ pedido: pedido._id, agente, parecer: parecer || undefined, observacao });
            await avaliacao.validate();

            if (parecer === 'aprovado') pedido.aprovar(agente);
            else pedido.reprovar(agente);

            // Sem transação: salva o pedido e depois a avaliação (limitação para citar no README)
            await pedido.save();
            await avaliacao.save();
            res.redirect('/avaliacoes');
        } catch (err) {
            const msg = err.name === 'ValidationError' ? Object.values(err.errors).map(e => e.message).join(' | ') : err.message;
            res.status(400).render('avaliacoes/avaliar', { pedido, agentes: await Agente.find(), erro: msg });
        }
    } catch (err) {
        res.status(500).json({ erro: err.message });
    }
};

// Histórico de avaliações já feitas
exports.historico = async (req, res) => {
    try {
        const avaliacoes = await Avaliacao.find()
            .populate('agente')
            .populate({ path: 'pedido', populate: [{ path: 'cliente' }, { path: 'automovel' }] })
            .sort({ dataAnalise: -1 });
        res.render('avaliacoes/index', { avaliacoes });
    } catch (err) {
        res.status(500).json({ erro: err.message });
    }
};