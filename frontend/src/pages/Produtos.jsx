import React, { useState, useEffect } from 'react';
import { Container, Table, Button, Modal, Form } from 'react-bootstrap';

function Produtos() {
  const [produtos, setProdutos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [mostrarModal, setMostrarModal] = useState(false);
  
  const [idEdicao, setIdEdicao] = useState(null);
  const [nome, setNome] = useState('');
  const [descricao, setDescricao] = useState('');
  const [preco, setPreco] = useState('');
  const [categoriaSelecionada, setCategoriaSelecionada] = useState('');

  const carregarCategorias = async () => {
    try {
      const token = localStorage.getItem('token');
      const resposta = await fetch('http://localhost:3000/categorias', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (resposta.ok) {
        const dados = await resposta.json();
        setCategorias(dados);
        if (dados.length > 0) {
          setCategoriaSelecionada(dados[0].id);
        }
      }
    } catch (erro) {
      console.error("Erro ao carregar categorias:", erro);
    }
  };

  const carregarProdutos = async () => {
    try {
      const token = localStorage.getItem('token');
      const resposta = await fetch('http://localhost:3000/produtos', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (resposta.ok) {
        const dados = await resposta.json();
        setProdutos(dados);
      }
    } catch (erro) {
      console.error("Erro ao carregar produtos:", erro);
    }
  };

  useEffect(() => {
    carregarCategorias();
    carregarProdutos();
  }, []);

  const handleExcluir = async (id) => {
    if (!window.confirm("Deseja mesmo excluir este produto?")) return;
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:3000/produtos/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        carregarProdutos();
      }
    } catch (error) {
      console.error(error);
    }
  };

  const abrirModalEditar = (produto) => {
    setIdEdicao(produto.id);
    setNome(produto.name);
    setDescricao(produto.description);
    setPreco(produto.price);
    setCategoriaSelecionada(produto.categoryId);
    setMostrarModal(true);
  };

  const abrirModalNovo = () => {
    setIdEdicao(null);
    setNome('');
    setDescricao('');
    setPreco('');
    if (categorias.length > 0) {
      setCategoriaSelecionada(categorias[0].id);
    }
    setMostrarModal(true);
  };

  const salvarProduto = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    
    const url = idEdicao 
      ? `http://localhost:3000/produtos/${idEdicao}` 
      : 'http://localhost:3000/produtos';
    const metodo = idEdicao ? 'PUT' : 'POST';

    try {
      const resposta = await fetch(url, {
        method: metodo,
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          name: nome,
          description: descricao,
          price: parseFloat(preco),
          categoryId: parseInt(categoriaSelecionada, 10)
        })
      });

      if (resposta.ok) {
        setMostrarModal(false);
        carregarProdutos();
      }
    } catch (erro) {
      console.error(erro);
    }
  };

  return (
    <Container className="mt-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Gerenciamento de Produtos 🔒</h2>
        <Button variant="success" onClick={abrirModalNovo}>
          + Novo Produto
        </Button>
      </div>
      
      <Table striped bordered hover variant="dark" className="shadow-sm rounded">
        <thead>
          <tr>
            <th>ID</th>
            <th>Nome</th>
            <th>Descrição</th>
            <th>Categoria</th>
            <th>Preço</th>
            <th>Ações</th>
          </tr>
        </thead>
        <tbody>
          {produtos.length > 0 ? (
            produtos.map((produto) => (
              <tr key={produto.id}>
                <td>{produto.id}</td>
                <td>{produto.name}</td>
                <td>{produto.description}</td>
                <td>{produto.category?.name || 'Sem categoria'}</td>
                <td>R$ {produto.price.toFixed(2)}</td>
                <td>
                  <Button variant="warning" size="sm" className="me-2" onClick={() => abrirModalEditar(produto)}>
                    Editar
                  </Button>
                  <Button variant="danger" size="sm" onClick={() => handleExcluir(produto.id)}>
                    Excluir
                  </Button>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="6" className="text-center text-muted py-3">
                Nenhum produto cadastrado no banco ainda.
              </td>
            </tr>
          )}
        </tbody>
      </Table>

      <Modal show={mostrarModal} onHide={() => setMostrarModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>{idEdicao ? 'Editar Produto' : 'Cadastrar Novo Produto'}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={salvarProduto}>
            <Form.Group className="mb-3">
              <Form.Label>Nome do Produto</Form.Label>
              <Form.Control type="text" value={nome} onChange={(e) => setNome(e.target.value)} required />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Descrição</Form.Label>
              <Form.Control type="text" value={descricao} onChange={(e) => setDescricao(e.target.value)} required />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Categoria</Form.Label>
              <Form.Select value={categoriaSelecionada} onChange={(e) => setCategoriaSelecionada(e.target.value)} required>
                {categorias.map(cat => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
              </Form.Select>
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Preço (R$)</Form.Label>
              <Form.Control type="number" step="0.01" value={preco} onChange={(e) => setPreco(e.target.value)} required />
            </Form.Group>
            <div className="d-flex justify-content-end gap-2">
              <Button variant="secondary" onClick={() => setMostrarModal(false)}>Cancelar</Button>
              <Button variant="primary" type="submit">Salvar</Button>
            </div>
          </Form>
        </Modal.Body>
      </Modal>
    </Container>
  );
}

export default Produtos;