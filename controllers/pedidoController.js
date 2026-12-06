const Pedido = require('../models/PedidoAluguel');
const Cliente = require('../models/Cliente');
const Automovel = require('../models/Automovel');
const Contrato = require('../models/ContratoCredito');

async function listas() {
    const [clientes, automoveis] = await Promise.all([Cliente.find(), Automovel.find()]);
    return { clientes, automoveis };
}

function mensagemDeErro(err) {
    if (err.name === 'ValidationError') return Object.values(err.errors).map(e => e.message).join(' | ');
    return err.message;
}

// RN02: o pedido pertence ao cliente logado? (compara como texto)
function ehDono(pedido, req) {
    const dono = pedido.cliente && pedido.cliente._id ? pedido.cliente._id : pedido.cliente;
    return String(dono) === req.session.usuario.cliente;
}
const negar = (res) => res.status(403).json({ erro: 'Você só pode mexer nos seus próprios pedidos.' });

exports.listar = async (req, res) => {
    try {
        const u = req.session.usuario;
        // cliente: SEMPRE só os seus; agente: todos, com filtro opcional ?cliente=
        const filtro = u.perfil === 'cliente' ? { cliente: u.cliente } : (req.query.cliente ? { cliente: req.query.cliente } : {});
        const [pedidos, clientes] = await Promise.all([
            Pedido.find(filtro).populate('cliente').populate('automovel').populate('agente').sort({ dataCriacao: -1 }),
            Cliente.find()
        ]);
        const contratos = await Contrato.find({ pedido: { $in: pedidos.map(p => p._id) } }).select('pedido');
        const comContrato = contratos.map(c => String(c.pedido));
        res.render('pedidos/index', { pedidos, clientes, clienteSelecionado: req.query.cliente || '', comContrato });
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
        const { automovel, dataInicio, dataFim } = req.body;
        // cliente = quem está logado (ignora qualquer "cliente" que venha no corpo da requisição)
        await Pedido.create({ cliente: req.session.usuario.cliente, automovel: automovel || undefined, dataInicio, dataFim });
        res.redirect('/pedidos');
    } catch (err) {
        res.status(400).render('pedidos/novo', { ...(await listas()), pedido: req.body, erro: mensagemDeErro(err) });
    }
};

exports.formEditar = async (req, res) => {
    try {
        const pedido = await Pedido.findById(req.params.id).populate('cliente');
        if (!pedido) return res.status(404).json({ erro: 'Pedido nao encontrado' });
        if (!ehDono(pedido, req)) return negar(res);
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
        if (!ehDono(pedido, req)) return negar(res);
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
        if (!ehDono(pedido, req)) return negar(res);
        pedido.cancelar();
        await pedido.save();
        res.redirect('/pedidos');
    } catch (err) {
        res.status(400).json({ erro: err.message });
    }
};

exports.iniciarContrato = async (req, res) => {
    try {
        const pedido = await Pedido.findById(req.params.id);
        if (!pedido) return res.status(404).json({ erro: 'Pedido nao encontrado' });
        pedido.iniciarContrato();
        await pedido.save();
        res.redirect('/pedidos');
    } catch (err) {
        res.status(400).json({ erro: err.message });
    }
};