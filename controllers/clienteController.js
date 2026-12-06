const Cliente = require('../models/Cliente');

function lerVinculos(body) {
    const bruto = body.vinculos ? Object.values(body.vinculos) : [];
    return bruto.filter(v => v && v.entidadeEmpregadora && v.entidadeEmpregadora.trim() !== '');
}

function dadosDoCliente(body) {
    return {
        nome: body.nome,
        cpf: body.cpf,
        rg: body.rg,
        endereco: body.endereco,
        profissao: body.profissao,
        vinculos: lerVinculos(body)
    };
}

function mensagemDeErro(err) {
    if (err.code === 11000) return 'Já existe um cliente cadastrado com esse CPF.';
    if (err.name === 'ValidationError') return Object.values(err.errors).map(e => e.message).join(' | ');
    return err.message;
}

exports.listar = async (req, res) => {
    try {
        const clientes = await Cliente.find();
        res.render('clientes/index', { clientes });
    } catch (err) {
        res.status(500).json({ erro: err.message });
    }
};

exports.formNovo = (req, res) => {
    res.render('clientes/novo', { cliente: {}, erro: null });
};

exports.criar = async (req, res) => {
    try {
        await Cliente.create(dadosDoCliente(req.body));
        res.redirect(req.session.usuario && req.session.usuario.perfil === 'agente' ? '/clientes' : '/auth/cadastro');
    } catch (err) {
        res.status(400).render('clientes/novo', { cliente: dadosDoCliente(req.body), erro: mensagemDeErro(err) });
    }
};

exports.buscar = async (req, res) => {
    try {
        const cliente = await Cliente.findById(req.params.id);
        if (!cliente) {
            return res.status(404).json({ erro: 'Cliente nao encontrado' });
        }
        res.json(cliente);
    } catch (err) {
        res.status(400).json({ erro: err.message });
    }
};

exports.formEditar = async (req, res) => {
    try {
        const cliente = await Cliente.findById(req.params.id);
        if (!cliente) {
            return res.status(404).json({ erro: 'Cliente nao encontrado' });
        }
        res.render('clientes/editar', { cliente, erro: null });
    } catch (err) {
        res.status(500).json({ erro: err.message });
    }
};

exports.atualizar = async (req, res) => {
    try {
        const dados = dadosDoCliente(req.body);
        const cliente = await Cliente.findByIdAndUpdate(req.params.id, dados, { new: true, runValidators: true });
        if (!cliente) {
            return res.status(404).json({ erro: 'Cliente nao encontrado' });
        }
        res.redirect('/clientes');
    } catch (err) {
        res.status(400).render('clientes/editar', {
            cliente: { _id: req.params.id, ...dadosDoCliente(req.body) },
            erro: mensagemDeErro(err)
        });
    }
};

exports.excluir = async (req, res) => {
    try {
        const cliente = await Cliente.findByIdAndDelete(req.params.id);
        if (!cliente) {
            return res.status(404).json({ erro: 'Cliente nao encontrado' });
        }
        res.redirect('/clientes');
    } catch (err) {
        res.status(400).json({ erro: err.message });
    }
};