# Sprint 1 — Modelagem

Entregas desta sprint (versão inicial, antes de qualquer feedback):

| Entrega | Arquivo |
|---|---|
| Diagrama de Casos de Uso | [`diagrama-de-casos-de-uso.png`](diagrama-de-casos-de-uso.png) |
| Histórias de Usuário | [`historias-de-usuario.md`](historias-de-usuario.md) |
| Diagrama de Classes | [`diagrama-de-classes.png`](diagrama-de-classes.png) · [`diagrama-de-classes.md`](diagrama-de-classes.md) (Mermaid) |
| Diagrama de Pacotes | [`diagrama-de-pacotes.png`](diagrama-de-pacotes.png) |

Os arquivos `.dot` são o código-fonte dos diagramas de classes e de pacotes (Graphviz).

## Decisões de modelagem

- **Herança de usuário:** `Cliente` e `Agente` herdam de `Usuario` (e-mail, senha e perfil), pois ambos precisam fazer login e o perfil define as permissões.
- **Proprietário do automóvel:** modelado como interface `Proprietario`, implementada por `Cliente` e `Agente` (empresa ou banco).
- **Vínculos empregatícios:** composição `Cliente 1 ◆— 0..3 VinculoEmpregaticio`; o vínculo não existe sem o cliente.
- **Status:** os cinco status mínimos do enunciado, sem status adicionais.
- **Contrato de crédito:** opcional (0..1) por pedido e concedido por agente do tipo banco.