const express = require('express');
const cors = require('cors');
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const app = express();
const prisma = new PrismaClient();

app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());

async function inicializarBancoDeDados() {
  try {
    const emailRef = 'natalia@teste.com';
    const usuarioExiste = await prisma.user.findUnique({ where: { email: emailRef } });
    if (!usuarioExiste) {
      const salt = await bcrypt.genSalt(10);
      const senhaCriptografada = await bcrypt.hash('123456', salt);
      await prisma.user.create({
        data: { email: emailRef, password: senhaCriptografada, name: 'Natália' }
      });
      console.log('Usuário padrão criado: natalia@teste.com');
    }

    const totalCategorias = await prisma.category.count();
    if (totalCategorias === 0) {
      await prisma.category.createMany({
        data: [
          { name: 'Rações' },
          { name: 'Acessórios' },
          { name: 'Brinquedos' }
        ]
      });
      console.log('Categorias injetadas com sucesso!');
    } else {
      console.log(` O banco já possui ${totalCategorias} categorias registradas.`);
    }
  } catch (err) {
    console.error('Erro na inicialização automática do banco:', err);
  }
}
inicializarBancoDeDados();

function verificarToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) return res.status(401).json({ erro: 'Acesso negado.' });

  jwt.verify(token, 'minha_chave_secreta_123', (err, user) => {
    if (err) return res.status(403).json({ erro: 'Token inválido.' });
    req.user = user; 
    next(); 
  });
}

// ROTAS DE USUÁRIOS
app.post('/usuarios/registro', async (req, res) => {
  try {
    const { email, password, name } = req.body;
    const usuarioExiste = await prisma.user.findUnique({ where: { email } });
    if (usuarioExiste) return res.status(400).json({ erro: 'Email em uso.' });

    const salt = await bcrypt.genSalt(10);
    const senhaCriptografada = await bcrypt.hash(password, salt);

    const novoUsuario = await prisma.user.create({
      data: { email, password: senhaCriptografada, name }
    });
    res.status(201).json({ usuarioId: novoUsuario.id });
  } catch (erro) {
    res.status(500).json({ erro: 'Erro no servidor.' });
  }
});

app.post('/usuarios/login', async (req, res) => {
  try {
    const { email, password, senha } = req.body;
    const senhaFornecida = password || senha; 

    const usuario = await prisma.user.findUnique({ where: { email } });
    if (!usuario) return res.status(401).json({ erro: 'Invalido.' });

    const senhaValida = await bcrypt.compare(senhaFornecida, usuario.password);
    if (!senhaValida) return res.status(401).json({ erro: 'Invalido.' });

    const token = jwt.sign({ userId: usuario.id }, 'minha_chave_secreta_123', { expiresIn: '2h' });
    res.json({ token });
  } catch (erro) {
    res.status(500).json({ erro: 'Erro no servidor.' });
  }
});

// ROTAS DE CATEGORIAS
app.get('/categorias', verificarToken, async (req, res) => {
  try {
    const categories = await prisma.category.findMany();
    res.json(categories);
  } catch (erro) {
    res.status(500).json({ erro: 'Erro ao buscar categorias.' });
  }
});

app.get('/categorias/:id/produtos', verificarToken, async (req, res) => {
  try {
    const { id } = req.params;
    const produtosDaCategoria = await prisma.product.findMany({
      where: { categoryId: parseInt(id, 10) }
    });
    res.json(produtosDaCategoria);
  } catch (erro) {
    res.status(500).json({ erro: 'Erro ao buscar produtos desta categoria.' });
  }
});

// ROTAS DE PRODUTOS
app.get('/produtos', verificarToken, async (req, res) => {
  try {
    const produtos = await prisma.product.findMany({
      include: { category: true }
    });
    res.json(produtos);
  } catch (erro) {
    res.status(500).json({ erro: 'Erro ao buscar produtos.' });
  }
});

app.post('/produtos', verificarToken, async (req, res) => {
  try {
    const { name, description, price, categoryId } = req.body;
    const novoProduto = await prisma.product.create({
      data: { 
        name, 
        description, 
        price: parseFloat(price), 
        categoryId: parseInt(categoryId, 10) 
      },
      include: { category: true }
    });
    res.status(201).json(novoProduto);
  } catch (erro) {
    res.status(500).json({ erro: 'Erro ao criar produto.' });
  }
});

app.put('/produtos/:id', verificarToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, price, categoryId } = req.body;

    const produtoAtualizado = await prisma.product.update({
      where: { id: parseInt(id, 10) },
      data: { 
        name, 
        description, 
        price: parseFloat(price), 
        categoryId: parseInt(categoryId, 10) 
      },
      include: { category: true }
    });
    res.json(produtoAtualizado);
  } catch (erro) {
    res.status(500).json({ erro: 'Erro ao atualizar produto.' });
  }
});

app.delete('/produtos/:id', verificarToken, async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.product.delete({ where: { id: parseInt(id, 10) } });
    res.json({ mensagem: 'Sucesso!' });
  } catch (erro) {
    res.status(500).json({ erro: 'Erro ao deletar produto.' });
  }
});

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});