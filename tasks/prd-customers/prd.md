# Product Requirements Document (PRD): Customers

## Overview

O módulo de Customers permitirá que os times comercial e backoffice cadastrem, consultem e mantenham informações básicas de clientes em um único lugar. O objetivo do MVP é começar simples, com dados essenciais para operação, e deixar espaço para evolução gradual conforme novas necessidades do CRM forem validadas.

Customers devem possuir dados obrigatórios mínimos, campos opcionais de enriquecimento, múltiplos endereços e campos de auditoria comuns a cadastros. A exclusão no MVP deve ser lógica, mantendo histórico operacional básico por meio da propriedade `isActive`.

## Objectives

- Permitir que comercial e backoffice criem e mantenham cadastros confiáveis de customers.
- Garantir que todo customer tenha identificação mínima: `name`, `email` e `owner`.
- Suportar consulta rápida por listagem, visualização e busca.
- Evitar perda de dados por exclusão física usando desativação lógica com `isActive`.
- Padronizar auditoria mínima em cadastros com `createdAt` e `updatedAt`.
- Medir adoção do MVP pelo volume de novos customers registrados.

## User Stories

- Como pessoa do time comercial, quero criar um customer com nome, email e owner para registrar uma oportunidade ou relacionamento comercial.
- Como pessoa do backoffice, quero editar dados de um customer para manter o cadastro atualizado.
- Como pessoa do time comercial, quero listar e buscar customers para encontrar rapidamente um cadastro existente.
- Como pessoa do backoffice, quero visualizar os detalhes de um customer para conferir dados de contato, endereço e responsável interno.
- Como usuário interno, quero desativar um customer em vez de apagá-lo definitivamente para preservar rastreabilidade operacional.

## Core Features

1. O sistema deve permitir criar customers com os campos obrigatórios `name`, `email` e `owner`.
2. O sistema deve permitir editar customers existentes, respeitando os mesmos campos obrigatórios.
3. O sistema deve permitir visualizar os detalhes de um customer.
4. O sistema deve permitir listar customers.
5. O sistema deve permitir buscar customers por nome, email e phone.
6. O sistema deve permitir exclusão lógica por meio da propriedade `isActive`, sem remover o registro fisicamente.
7. O cadastro deve suportar campos opcionais: `avatarUrl`, redes sociais como LinkedIn e Instagram, website, phone e contact.
8. O campo `contact` deve ser livre no MVP.
9. O campo `owner` deve representar o usuário interno responsável pelo customer, ser obrigatório e ser selecionado a partir de uma lista de usuários existentes.
10. O cadastro deve suportar múltiplos endereços por customer.
11. Cada endereço deve suportar rua, número, cidade, estado, país, CEP e complemento.
12. Em cada endereço, apenas cidade e estado devem ser obrigatórios no MVP.
13. Todo customer deve conter campos de auditoria `createdAt` e `updatedAt`.
14. Customers inativos devem aparecer somente quando o usuário aplicar filtro específico para esse status.

## User Experience

O fluxo principal deve permitir que usuários comerciais e de backoffice encontrem rapidamente customers existentes, criem novos cadastros com poucos campos obrigatórios e acessem uma tela de detalhes para manutenção dos dados. Campos opcionais devem ser organizados de forma clara para não tornar o cadastro inicial pesado.

A busca e a listagem devem favorecer leitura rápida, com identificação do customer, email, owner e status ativo/inativo. Por padrão, a listagem deve exibir customers ativos; customers inativos devem aparecer apenas por filtro. A desativação deve comunicar que o registro será mantido, mas não tratado como ativo.

A interface deve seguir boas práticas de acessibilidade: labels claros, estados de erro associados aos campos, navegação por teclado e contraste adequado.

## High-Level Technical Constraints

- O MVP deve integrar o campo `owner` ao conceito de usuário interno existente ou planejado no CRM.
- A seleção de owner deve usar uma lista de usuários internos existentes.
- Dados de contato, endereço e redes sociais devem ser tratados como dados sensíveis de cadastro e exibidos apenas para usuários autorizados do produto.
- A exclusão deve ser lógica via `isActive`.
- `createdAt` e `updatedAt` devem existir em todos os registros de customer.
- O PRD não define estrutura de API, banco de dados ou componentes de UI; esses detalhes pertencem à especificação técnica.

## Out of Scope

- Importação CSV.
- Deduplicação automática de customers.
- Histórico detalhado de alterações.
- Integração com redes sociais.
- Permissões avançadas.
- Qualquer funcionalidade não descrita explicitamente neste PRD.

## Open Questions

- Nenhuma questão aberta no momento.
