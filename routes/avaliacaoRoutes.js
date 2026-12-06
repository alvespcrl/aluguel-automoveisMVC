const express = require('express');
const router = express.Router();
const c = require('../controllers/avaliacaoController');

router.get('/', c.historico);
router.get('/pendentes', c.pendentes);               // rotas fixas antes das com :parametro
router.get('/novo/:pedidoId', c.formAvaliar);
router.post('/:pedidoId', c.avaliar);

module.exports = router;