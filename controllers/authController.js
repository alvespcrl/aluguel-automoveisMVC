const bcrypt = require('bcryptjs');
const Usuario = require('../models/Usuario');
const Cliente = require('../models/Cliente');
const Agente = require('../models/Agente');

exports.formLogin = (req, res) => res.render('auth/login', { erro: null });

exports.login = async (req, res) => {
    try {
        const { email, senha } = req.body;
        const u = await Usuario.findOne({ email: String(email || '').toLowerCase().trim() }).populate('cliente').populate('agente');
        // compare() refaz o hash da senha digitada e compara com o hash salvo
        const ok = u && await bcrypt.compare(String(senha || ''), u.senha);
        if (!ok) return res.status(401).render('auth/login', { erro: 'E-mail ou senha inválidos.' });   // mensagem igual p/ os dois casos

        // o que fica na sessão: só o necessário (ids como texto, nunca a senha)
        req.session.usuario = {
            id: String(u._id),
            perfil: u.perfil,
            nome: (u.cliente || u.agente).nome,
            cliente: u.cliente ? String(u.cliente._id) : null,
            agente: u.agente ? String(u.agente._id) : null,
            tipoAgente: u.agente ? u.agente.tipo : null          // 'banco' ou 'empresa' (usaremos no contrato)
        };
        res.redirect('/pedidos');
    } catch (err) {
        res.status(500).render('auth/login', { erro: err.message });
    }
};

exports.logout = (req, res) => {
    req.session.destroy(() => res.redirect('/auth/login'));
};

async function listasCadastro() {
    const [clientes, agentes] = await Promise.all([Cliente.find(), Agente.find()]);
    return { clientes, agentes };
}

exports.formCadastro = async (req, res) => {
    try {
        res.render('auth/cadastro', { ...(await listasCadastro()), erro: null });
    } catch (err) {
        res.status(500).json({ erro: err.message });
    }
};

exports.cadastrar = async (req, res) => {
    try {
        const { email, senha, vinculo } = req.body;           // vinculo vem como "cliente:ID" ou "agente:ID"
        const [perfil, id] = String(vinculo || '').split(':');
        if (!senha || senha.length < 6) throw new Error('A senha precisa ter pelo menos 6 caracteres.');
        const hash = await bcrypt.hash(senha, 10);             // 10 = custo do hash
        await Usuario.create({ email, senha: hash, perfil: perfil || undefined, [perfil]: id || undefined });
        res.redirect('/auth/login');
    } catch (err) {
        let msg = err.message;
        if (err.name === 'ValidationError') msg = Object.values(err.errors).map(e => e.message).join(' | ');
        if (err.code === 11000) msg = 'Esse e-mail já está em uso, ou essa pessoa já tem usuário.';
        res.status(400).render('auth/cadastro', { ...(await listasCadastro()), erro: msg });
    }
};