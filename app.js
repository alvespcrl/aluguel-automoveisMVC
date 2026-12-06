require('dotenv').config();
const mongoose = require('mongoose');
const session = require('express-session');
const { exigirLogin, apenasPerfil } = require('./middlewares/auth');
const authRoutes = require('./routes/authRoutes');
const clienteRoutes = require('./routes/clienteRoutes');
const automovelRoutes = require('./routes/automovelRoutes');
const agenteRoutes = require('./routes/agenteRoutes');
const pedidoRoutes = require('./routes/pedidoRoutes');
const avaliacaoRoutes = require('./routes/avaliacaoRoutes');
const contratoRoutes = require('./routes/contratoRoutes');
const path = require('path');

const express = require('express');
const app = express();
app.set('view engine', 'ejs');
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));  

app.use(session({
    secret: process.env.SESSION_SECRET || 'segredo-de-desenvolvimento',
    resave: false,
    saveUninitialized: false
}));
// Deixa "usuario" disponível em TODAS as views (o menu usa)
app.use((req, res, next) => { res.locals.usuario = req.session.usuario || null; next(); });

// Layout: toda página renderizada é embrulhada por views/layout.ejs (topo, menu, CSS e rodapé)
app.use((req, res, next) => {
    const renderOriginal = res.render.bind(res);
    res.render = (view, options, callback) => {
        renderOriginal(view, options, (err, html) => {
            if (err) return next(err);
            app.render('layout', { body: html, usuario: res.locals.usuario }, (err2, pagina) => {
                if (err2) return next(err2);
                res.send(pagina);
            });
        });
    };
    next();
});

app.get('/', (req, res) => res.redirect('/pedidos'));
app.use('/auth', authRoutes);                       // pública
app.use('/clientes', clienteRoutes);                // cada arquivo de rotas decide o que é público
app.use('/automoveis', automovelRoutes);
app.use('/agentes', agenteRoutes);
app.use('/pedidos', exigirLogin, pedidoRoutes);     // RN01: só logado
app.use('/avaliacoes', exigirLogin, apenasPerfil('agente'), avaliacaoRoutes);   // RN04: só agente
app.use('/contratos', exigirLogin, contratoRoutes);

mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log('Mongo conectado'))
    .catch(err => console.log('Erro:', err.message));

app.listen(3000, () => {
    console.log('Servidor rodando na porta 3000');
});