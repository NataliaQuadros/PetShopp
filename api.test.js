const request = require('supertest');
const API_URL = 'http://127.0.0.1:3000';

describe('🧪 Testes de Integração da API - PetShop Admin', () => {
  let token;

  it('GET /produtos -> Deve barrar o acesso se não enviar o Token', async () => {
    const resposta = await request(API_URL).get('/produtos');
    expect(resposta.statusCode).toBe(401);
  });

  it('POST /usuarios/login -> Deve logar com o usuário padrão e retornar o token JWT', async () => {
    const resposta = await request(API_URL)
      .post('/usuarios/login')
      .send({
        email: 'natalia@teste.com',
        password: '123456'
      });

    expect(resposta.statusCode).toBe(200);
    expect(resposta.body).toHaveProperty('token');
    
    token = resposta.body.token; 
  });

  it('GET /produtos -> Deve permitir o acesso informando Token no cabeçalho', async () => {
    const resposta = await request(API_URL)
      .get('/produtos')
      .set('Authorization', `Bearer ${token}`);

    expect(resposta.statusCode).toBe(200);
    expect(Array.isArray(resposta.body)).toBe(true);
  });

  
  it('GET /categorias/:id/produtos -> Deve buscar produtos de uma categoria com Token', async () => {
    const resposta = await request(API_URL)
      .get('/categorias/1/produtos')
      .set('Authorization', `Bearer ${token}`);

    expect(resposta.statusCode).toBe(200);
    expect(Array.isArray(resposta.body)).toBe(true);
  });
});