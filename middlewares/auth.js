// RN01: sem login, volta para a tela de login
function exigirLogin(req, res, next) {
    if (!req.session.usuario) return res.redirect('/auth/login');
    next();
}

// RN02 e RN04: só deixa passar os perfis listados (use DEPOIS de exigirLogin)
function apenasPerfil(...perfis) {
    return (req, res, next) => {
        if (!req.session.usuario) return res.redirect('/auth/login');             // 401 na prática
        if (!perfis.includes(req.session.usuario.perfil)) {
            return res.status(403).render('erro', { titulo: 'Acesso negado', mensagem: 'Seu perfil não tem permissão para esta ação.' });        }
        next();
    };
}

module.exports = { exigirLogin, apenasPerfil };