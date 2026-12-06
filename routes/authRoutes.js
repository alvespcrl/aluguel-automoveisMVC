const express = require('express');
const router = express.Router();
const c = require('../controllers/authController');

router.get('/login', c.formLogin);
router.post('/login', c.login);
router.post('/logout', c.logout);
router.get('/cadastro', c.formCadastro);
router.post('/cadastro', c.cadastrar);

module.exports = router;