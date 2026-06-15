# 🐾 PetShop Admin - Sistema Fullstack

Sistema completo de gerenciamento de produtos e categorias para PetShops desenvolvido como projeto acadêmico Fullstack. O projeto demonstra a integração entre um front-end moderno em React e uma API RESTful robusta em Node.js com controle de autenticação de usuários, rotas protegidas e testes automatizados.

---

## 🛠️ Tecnologias Utilizadas

### **Back-end (API)**
* **Ambiente:** Node.js com Express
* **Banco de Dados:** SQLite (leve e embarcado)
* **ORM:** Prisma ORM (para modelagem e consultas)
* **Segurança:** JWT (JSON Web Tokens) e Criptografia com Bcrypt
* **Testes:** Jest e Supertest

### **Front-end**
* **Framework:** React.js
* **Estilização & Componentes:** React-Bootstrap (biblioteca de terceiros integrada)
* **Comunicação:** Fetch API com armazenamento de Token via `localStorage`

---

## 🗹 Atendimento aos Requisitos do Checklist

1. **Três Recursos Distintos:** Usuários (`User`), Produtos (`Product`) e Categorias (`Category`).
2. **Relacionamento Funcional:** Rota `/categorias/:id/produtos` que lista dinamicamente todos os produtos vinculados a uma categoria específica.
3. **Autenticação JWT Completa:** Rotas de login e registro funcionais, com controle de acesso por middleware que bloqueia requisições sem o token adequado (erros `401` e `403`).
4. **Layout Consistente & Componente de Terceiro:** Interface estruturada de forma padrão e profissional utilizando componentes estilizados e responsivos do **React-Bootstrap**.
5. **Testes Automatizados:** Cobertura de testes de integração via Jest cobrindo a segurança do sistema e o relacionamento entre tabelas.

---

## 🚀 Como Executar o Projeto

Certifique-se de ter o [Node.js](https://nodejs.org/) instalado em sua máquina.

### **1. Configurando e Rodando o Back-end (API)**
Abra o terminal na pasta raiz do projeto (`meu-projeto-fullstack`) e execute:

```bash
# Instalar as dependências do servidor
npm install

# Sincronizar o banco de dados com o Prisma ORM
npx prisma db push

# Iniciar o servidor
node server.js