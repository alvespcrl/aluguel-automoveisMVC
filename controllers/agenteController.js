const Agente = require('../models/Agente');

function dadosDoAgente(body) {
    return { nome: body.nome, cnpj: body.cnpj, endereco: body.endereco, tipo: body.tipo };
}

function mensagemDeErro(err) {
    if (err.code === 11000) return 'Já existe um agente cadastrado com esse CNPJ.';
    if (err.name === 'ValidationError') return Object.values(err.errors).map(e => e.message).join(' | ');
    return err.message;
}

exports.listar = async (req, res) => {
    try {
        const agentes = await Agente.find();
        res.render('agentes/index', { agentes });
    } catch (err) {
        res.status(500).json({ erro: err.message });
    }
};

exports.formNovo = (req, res) => {
    res.render('agentes/novo', { agente: {}, erro: null });
};

exports.criar = async (req, res) => {
    try {
        await Agente.create(dadosDoAgente(req.body));
                res.redirect(req.session.usuario && req.session.usuario.perfil === 'agente' ? '/agentes' : '/auth/cadastro');
    } catch (err) {
        res.status(400).render('agentes/novo', { agente: dadosDoAgente(req.body), erro: mensagemDeErro(err) });
    }
};

exports.formEditar = async (req, res) => {
    try {
        const agente = await Agente.findById(req.params.id);
        if (!agente) {
            return res.status(404).json({ erro: 'Agente nao encontrado' });
        }
        res.render('agentes/editar', { agente, erro: null });
    } catch (err) {
        res.status(500).json({ erro: err.message });
    }
};

exports.atualizar = async (req, res) => {
    try {
        const agente = await Agente.findByIdAndUpdate(req.params.id, dadosDoAgente(req.body), { new: true, runValidators: true });
        if (!agente) {
            return res.status(404).json({ erro: 'Agente nao encontrado' });
        }
        res.redirect('/agentes');
    } catch (err) {
        res.status(400).render('agentes/editar', {
            agente: { _id: req.params.id, ...dadosDoAgente(req.body) },
            erro: mensagemDeErro(err)
        });
    }
};

exports.excluir = async (req, res) => {
    try {
        const agente = await Agente.findByIdAndDelete(req.params.id);
        if (!agente) {
            return res.status(404).json({ erro: 'Agente nao encontrado' });
        }
        res.redirect('/agentes');
    } catch (err) {
        res.status(400).json({ erro: err.message });
    }
};