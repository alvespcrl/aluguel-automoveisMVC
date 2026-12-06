# Sprint 2 — Revisão e primeiro incremento

| Entrega | Onde |
|---|---|
| Diagrama de Componentes | [`diagrama-de-componentes.png`](diagrama-de-componentes.png) |
| CRUD de clientes | `controllers/clienteController.js`, `routes/clienteRoutes.js`, `views/clientes/` |
| Persistência no MongoDB | `models/Cliente.js` (Mongoose + Atlas) |
| Estrutura inicial em MVC | pastas `models/`, `views/`, `controllers/`, `routes/` |

## Mudanças em relação à Sprint 1

- **Vínculos empregatícios:** o cliente passou a guardar até 3 vínculos (empregador e rendimento) como subdocumento, com validação no model.
- **Módulos adicionais iniciados:** automóveis, agentes e pedidos de aluguel (CRUD com views EJS).
- **Diagrama de componentes:** criado para mostrar a divisão em rotas, controllers, models e views sobre o MongoDB.

## Pendências ao fim da sprint

Login e perfis, avaliação financeira e contrato de crédito (entregues na Sprint 3).