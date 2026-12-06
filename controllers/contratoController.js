const Pedido = require('../models/PedidoAluguel');
const Agente = require('../models/Agente');
const Contrato = require('../models/ContratoCredito');

// Devolve null se pode conceder crédito, ou { status, msg } se não pode
async function bloqueio(pedido, req) {
    // só agente do tipo BANCO (confere no banco de dados, não só na sessão)
    const agente = await Agente.findById(req.session.usuario.agente);
    if (!agente || agente.tipo !== 'banco') {
        return { status: 403, msg: 'Somente agentes do tipo banco podem conceder contrato de crédito.' };
    }
    if (!['Aprovado', 'Contrato em execução'].includes(pedido.status)) {
        return { status: 400, msg: 'O pedido precisa estar Aprovado (ou com contrato em execução). Status atual: ' + pedido.status + '.' };
    }
    if (await Contrato.exists({ pedido: pedido._id })) {
        return { status: 400, msg: 'Este pedido já tem contrato de crédito.' };
    }
    return null;
}

exports.listar = async (req, res) => {
    try {
        const u = req.session.usuario;
        let filtro = {};
        if (u.perfil === 'cliente') {   // cliente só vê contratos dos próprios pedidos
            const ids = await Pedido.distinct('_id', { cliente: u.cliente });
            filtro = { pedido: { $in: ids } };
        }
        const contratos = await Contrato.find(filtro)
            .populate('agente')
            .populate({ path: 'pedido', populate: [{ path: 'cliente' }, { path: 'automovel' }] })   // populate aninhado
            .sort({ dataContrato: -1 });
        res.render('contratos/index', { contratos });
    } catch (err) {
        res.status(500).json({ erro: err.message });
    }
};

exports.formNovo = async (req, res) => {
    try {
        const pedido = await Pedido.findById(req.params.pedidoId).populate('cliente').populate('automovel');
        if (!pedido) return res.status(404).json({ erro: 'Pedido nao encontrado' });
        const b = await bloqueio(pedido, req);
        if (b) return res.status(b.status).json({ erro: b.msg });
        res.render('contratos/novo', { pedido, contrato: {}, erro: null });
    } catch (err) {
        res.status(500).json({ erro: err.message });
    }
};

exports.criar = async (req, res) => {
    try {
        const pedido = await Pedido.findById(req.params.pedidoId).populate('cliente').populate('automovel');
        if (!pedido) return res.status(404).json({ erro: 'Pedido nao encontrado' });
        const b = await bloqueio(pedido, req);
        if (b) return res.status(b.status).json({ erro: b.msg });
        try {
            await Contrato.create({
                pedido: pedido._id,
                agente: req.session.usuario.agente,      // o banco é quem está logado
                valorFinanciado: req.body.valorFinanciado,
                prazoMeses: req.body.prazoMeses
            });
            res.redirect('/contratos');
        } catch (err) {
            const msg = err.name === 'ValidationError' ? Object.values(err.errors).map(e => e.message).join(' | ') : err.message;
            res.status(400).render('contratos/novo', { pedido, contrato: req.body, erro: msg });
        }
    } catch (err) {
        res.status(500).json({ erro: err.message });
    }
};