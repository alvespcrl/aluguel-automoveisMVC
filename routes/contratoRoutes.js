const express = require('express');
const router = express.Router();
const c = require('../controllers/contratoController');
const { apenasPerfil } = require('../middlewares/auth');

router.get('/', c.listar);                                               // qualquer logado (o controller filtra)
router.get('/novo/:pedidoId', apenasPerfil('agente'), c.formNovo);
router.post('/:pedidoId', apenasPerfil('agente'), c.criar);

module.exports = router;