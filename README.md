# Achei! — Plataforma de Achados e Perdidos

Projeto front-end em **HTML, CSS e JavaScript puro**, organizado como uma aplicação de página única (SPA) com rotas por hash. Não precisa de Node.js nem de servidor para funcionar localmente.

## Como executar

1. Extraia o ZIP mantendo as pastas `css`, `js` e `assets`.
2. Abra `index.html` em um navegador moderno.
3. Para testar como administrador, clique em **Entrar** e depois em **Acessar demonstração do administrador**.

Para uma experiência mais consistente, também é possível abrir a pasta com a extensão Live Server do VS Code.

## Telas implementadas

- Página inicial com busca, categoria, filtros de perdidos/encontrados e cards recentes.
- Detalhes do objeto.
- Entrar (modo demonstrativo).
- Cadastro de objeto perdido ou encontrado, incluindo imagem opcional.
- Solicitação de recuperação, com protocolo e tela de confirmação.
- Registro enviado e confirmação.
- Painel administrativo com estatísticas, alteração de status, consulta e exclusão de registros, além da consulta de solicitações.
- Página “Como funciona”.
- Layout responsivo para celular e desktop.

## Persistência e limites

Os registros, solicitações e sessão demonstrativa são salvos no `localStorage` do navegador. Isso significa que os dados ficam disponíveis somente no mesmo navegador e dispositivo. Limpar os dados do site apaga esses registros. A autenticação é simulada e **não é adequada para produção**: não há servidor, banco de dados compartilhado, proteção de credenciais ou controle real de acesso. Para disponibilizar o sistema a vários usuários, será necessário criar uma API e um banco de dados, além de autenticação segura.

As imagens são redimensionadas e comprimidas antes de serem guardadas no armazenamento local. Como o `localStorage` possui limite de espaço, evite adicionar muitas imagens grandes.

## Estrutura

```text
achei-plataforma/
├── index.html
├── README.md
├── assets/
│   └── favicon.svg
├── css/
│   └── styles.css
└── js/
    └── app.js
```

## Sobre a fidelidade ao Figma

A implementação segue as 11 telas e os nomes de componentes identificados na inspeção estrutural do arquivo Figma. A consulta técnica de cores, tipografia e dimensões exatas não pôde ser concluída porque o Figma bloqueou novas chamadas do plano Starter durante esta etapa. Por isso, os tokens visuais desta versão são uma interpretação coerente, e não uma extração confirmada do arquivo original.
