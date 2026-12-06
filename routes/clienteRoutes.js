const express = require('express');
const router = express.Router();
const clienteController = require('../controllers/clienteController');
const { exigirLogin, apenasPerfil } = require('../middlewares/auth');

// Públicas (auto-cadastro)
router.get('/novo', clienteController.formNovo);
router.post('/', clienteController.criar);

// Daqui para baixo: só agente logado
router.use(exigirLogin, apenasPerfil('agente'));
router.get('/', clienteController.listar);
router.get('/:id', clienteController.buscar);
router.get('/:id/editar', clienteController.formEditar);
router.put('/:id', clienteController.atualizar);
router.post('/:id/editar', clienteController.atualizar);
router.post('/:id/excluir', clienteController.excluir);
router.delete('/:id', clienteController.excluir);

module.exports = router;