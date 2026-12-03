const Pedido = require('../models/PedidoAluguel');
const Cliente = require('../models/Cliente');
const Automovel = require('../models/Automovel');

async function listas() {
    const [clientes, automoveis] = await Promise.all([Cliente.find(), Automovel.find()]);
    return { clientes, automoveis };
}

function mensagemDeErro(err) {
    if (err.name === 'ValidationError') return Object.values(err.errors).map(e => e.message).join(' | ');
    return err.message;
}

exports.listar = async (req, res) => {
    try {
        const filtro = req.query.cliente ? { cliente: req.query.cliente } : {};
        const [pedidos, clientes] = await Promise.all([
            Pedido.find(filtro).populate('cliente').populate('automovel').populate('agente').sort({ dataCriacao: -1 }),
            Cliente.find()
        ]);
        res.render('pedidos/index', { pedidos, clientes, clienteSelecionado: req.query.cliente || '' });
    } catch (err) {
        res.status(500).json({ erro: err.message });
    }
};

exports.formNovo = async (req, res) => {
    try {
        res.render('pedidos/novo', { ...(await listas()), pedido: {}, erro: null });
    } catch (err) {
        res.status(500).json({ erro: err.message });
    }
};

exports.criar = async (req, res) => {
    try {
        const { cliente, automovel, dataInicio, dataFim } = req.body;
        await Pedido.create({ cliente: cliente || undefined, automovel: automovel || undefined, dataInicio, dataFim });
        res.redirect('/pedidos');
    } catch (err) {
        res.status(400).render('pedidos/novo', { ...(await listas()), pedido: req.body, erro: mensagemDeErro(err) });
    }
};

exports.formEditar = async (req, res) => {
    try {
        const pedido = await Pedido.findById(req.params.id).populate('cliente');
        if (!pedido) return res.status(404).json({ erro: 'Pedido nao encontrado' });
        if (!pedido.podeEditar()) {
            return res.status(400).json({ erro: 'Só é possível editar pedidos em análise.' });
        }
        res.render('pedidos/editar', { ...(await listas()), pedido, erro: null });
    } catch (err) {
        res.status(500).json({ erro: err.message });
    }
};

exports.atualizar = async (req, res) => {
    try {
        const pedido = await Pedido.findById(req.params.id);
        if (!pedido) return res.status(404).json({ erro: 'Pedido nao encontrado' });
        if (!pedido.podeEditar()) {
            return res.status(400).json({ erro: 'Só é possível editar pedidos em análise.' });
        }
        pedido.automovel = req.body.automovel || undefined;
        pedido.dataInicio = req.body.dataInicio;
        pedido.dataFim = req.body.dataFim;
        await pedido.save();
        res.redirect('/pedidos');
    } catch (err) {
        const pedido = await Pedido.findById(req.params.id).populate('cliente');
        res.status(400).render('pedidos/editar', {
            ...(await listas()),
            pedido: { _id: req.params.id, cliente: pedido ? pedido.cliente : null, ...req.body },
            erro: mensagemDeErro(err)
        });
    }
};

exports.cancelar = async (req, res) => {
    try {
        const pedido = await Pedido.findById(req.params.id);
        if (!pedido) return res.status(404).json({ erro: 'Pedido nao encontrado' });
        pedido.cancelar();
        await pedido.save();
        res.redirect('/pedidos');
    } catch (err) {
        res.status(400).json({ erro: err.message });
    }
};