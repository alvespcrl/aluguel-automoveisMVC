# Sprint 3 — Protótipo funcional

Entregas desta sprint:

| Entrega | Arquivo |
|---|---|
| Diagrama de Classes final | [`diagrama-de-classes.png`](diagrama-de-classes.png) |
| Diagrama de Componentes final | [`diagrama-de-componentes.png`](diagrama-de-componentes.png) |
| Protótipo funcional | código na raiz do repositório |

## O que mudou em relação às sprints anteriores

- **Usuário de login:** deixou de ser superclasse de Cliente e Agente; virou a coleção `Usuario` (e-mail, senha com hash, perfil) que aponta para um Cliente ou um Agente. A decisão evita misturar credenciais com dados cadastrais.
- **Novas classes:** `AvaliacaoFinanceira` (parecer, observação e agente que avaliou) e `ContratoCredito` (valor, prazo, situação; só concedido por banco).
- **PedidoAluguel:** ganhou métodos (`aprovar`, `reprovar`, `cancelar`, `iniciarContrato`) que concentram as regras de transição de status.
- **Componentes:** incluídos sessão e middlewares de autenticação entre o `app.js` e as rotas.

## Pendências

Registradas na seção "Funcionalidades implementadas e pendências conhecidas" do README da raiz.
