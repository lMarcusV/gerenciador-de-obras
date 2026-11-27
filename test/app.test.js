const fs = require('fs');
const http = require('http');
const { expect } = require('chai');
const request = require('supertest');
const { chromium, expect: playwrightExpect } = require('@playwright/test');

const app = require('../src/app');
const config = require('../src/config');
const { conectar, desconectar, Obra, Requisicao } = require('../src/db');
const seed = require('../src/seed');

describe('Testes automatizados - Gerenciador de Obras', function () {
  let servidor;
  let baseUrl;
  let browser;
  let token;
  let obras;

  before(async function () {
    fs.rmSync(config.STORAGE_DIR, { recursive: true, force: true });
    fs.mkdirSync(config.FOTOS_DIR, { recursive: true });
    fs.mkdirSync(config.PDF_DIR, { recursive: true });

    await conectar();
    await seed();

    servidor = http.createServer(app);
    await new Promise((resolve) => servidor.listen(0, '127.0.0.1', resolve));
    baseUrl = `http://127.0.0.1:${servidor.address().port}`;

    browser = await chromium.launch({ headless: true });

    const login = await request(app).post('/api/auth/login').send({
      email: 'carlos@obras.com',
      senha: 'senha123',
    });
    token = login.body.token;
  });

  after(async function () {
    if (browser) await browser.close();
    if (servidor) await new Promise((resolve) => servidor.close(resolve));
    await desconectar();
  });

  async function paginaNova() {
    const context = await browser.newContext();
    const page = await context.newPage();
    return { context, page };
  }

  async function loginWeb(page) {
    await page.goto(baseUrl);
    await page.goto(`${baseUrl}/#/login`);
    await page.fill('[name=email]', 'carlos@obras.com');
    await page.fill('[name=senha]', 'senha123');
    await page.click('button[type=submit]');
    await page.waitForURL(/#\/obras$/);
  }

  describe('API - 10 testes', function () {
    it('CT-API-001 - login válido retorna token sem senha', async function () {
      const res = await request(app).post('/api/auth/login').send({
        email: 'carlos@obras.com',
        senha: 'senha123',
      });

      expect(res.status).to.equal(200);
      expect(res.body.token).to.be.a('string').and.not.empty;
      expect(res.body.usuario).to.have.property('email', 'carlos@obras.com');
      expect(res.body.usuario).not.to.have.property('senhaHash');
    });

    it('CT-API-002 - login inválido retorna 401 sem token', async function () {
      const res = await request(app).post('/api/auth/login').send({
        email: 'carlos@obras.com',
        senha: 'senha-incorreta',
      });

      expect(res.status).to.equal(401);
      expect(res.body).to.have.property('mensagem');
      expect(res.body).not.to.have.property('token');
    });

    it('CT-API-003 - cadastro válido cria usuário', async function () {
      const email = `usuario-${Date.now()}@obras.com`;
      const res = await request(app).post('/api/auth/cadastro').send({
        nome: 'Usuário Automatizado',
        email,
        senha: 'senha123',
      });

      expect(res.status).to.equal(201);
      expect(res.body.token).to.be.a('string');
      expect(res.body.usuario.email).to.equal(email);
    });

    it('CT-API-004 - cadastro duplicado retorna 409', async function () {
      const res = await request(app).post('/api/auth/cadastro').send({
        nome: 'Carlos Duplicado',
        email: 'carlos@obras.com',
        senha: 'senha123',
      });

      expect(res.status).to.equal(409);
    });

    it('CT-API-005 - rota protegida sem token retorna 401', async function () {
      const res = await request(app).get('/api/obras');
      expect(res.status).to.equal(401);
    });

    it('CT-API-009 - filtra obras pelo status Planejada', async function () {
      const res = await request(app)
        .get('/api/obras')
        .query({ status: 'Planejada' })
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).to.equal(200);
      expect(res.body.length).to.be.greaterThan(0);
      expect(res.body.every((obra) => obra.status === 'Planejada')).to.equal(true);
    });

    it('CT-API-010 - cria obra válida com status Planejada', async function () {
      const res = await request(app)
        .post('/api/obras')
        .set('Authorization', `Bearer ${token}`)
        .send({
          titulo: `Obra automatizada ${Date.now()}`,
          descricao: 'Descrição criada pelo teste',
          endereco: 'Rua Automatizada, 100',
          dataInicioPrevista: '2026-12-15',
        });

      expect(res.status).to.equal(201);
      expect(res.body.status).to.equal('Planejada');
      expect(res.body.criadoPor.email).to.equal('carlos@obras.com');
      obras = res.body;
    });

    it('CT-API-012 - PATCH altera somente o status informado', async function () {
      const antes = await request(app)
        .get(`/api/obras/${obras.id}`)
        .set('Authorization', `Bearer ${token}`);

      const res = await request(app)
        .patch(`/api/obras/${obras.id}`)
        .set('Authorization', `Bearer ${token}`)
        .send({ status: 'Em andamento' });

      expect(res.status).to.equal(200);
      expect(res.body.status).to.equal('Em andamento');
      expect(res.body.titulo).to.equal(antes.body.titulo);
      expect(res.body.dataInicioPrevista).to.equal(antes.body.dataInicioPrevista);
    });

    it('CT-API-021 - exclui foto existente sem alterar PDF', async function () {
      const obrasRes = await request(app).get('/api/obras').set('Authorization', `Bearer ${token}`);
      const obraExistente = obrasRes.body.find((obra) => obra.totalFotos > 0);
      const fotosRes = await request(app)
        .get(`/api/obras/${obraExistente.id}/fotos`)
        .set('Authorization', `Bearer ${token}`);

      const requisicoesAntes = await request(app)
        .get(`/api/obras/${obraExistente.id}/requisicoes`)
        .set('Authorization', `Bearer ${token}`);

      const res = await request(app)
        .delete(`/api/obras/${obraExistente.id}/fotos/${fotosRes.body[0].id}`)
        .set('Authorization', `Bearer ${token}`);

      const requisicoesDepois = await request(app)
        .get(`/api/obras/${obraExistente.id}/requisicoes`)
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).to.equal(204);
      expect(requisicoesDepois.body.map((r) => r.id)).to.deep.equal(
        requisicoesAntes.body.map((r) => r.id)
      );
    });

    it('CT-API-024 - cria requisição válida e gera PDF', async function () {
      const obraRes = await request(app)
        .post('/api/obras')
        .set('Authorization', `Bearer ${token}`)
        .send({ titulo: `Obra requisição ${Date.now()}`, dataInicioPrevista: '2026-12-20' });

      const res = await request(app)
        .post(`/api/obras/${obraRes.body.id}/requisicoes`)
        .set('Authorization', `Bearer ${token}`)
        .send({
          data: '2026-12-21',
          observacoes: 'Entrega automatizada',
          itens: [{ descricao: 'Cimento', quantidade: 10, unidade: 'sc' }],
        });

      expect(res.status).to.equal(201);
      expect(res.body.codigo).to.match(/^REQ-\d{4}$/);
      expect(res.body.status).to.equal('Solicitada');
      expect(res.body.pdfUrl).to.include('/pdf');
      expect(res.body.solicitante.email).to.equal('carlos@obras.com');

      const pdf = await request(app)
        .get(`/api/requisicoes/${res.body.id}/pdf`)
        .set('Authorization', `Bearer ${token}`);
      expect(pdf.status).to.equal(200);
      expect(pdf.headers['content-type']).to.include('application/pdf');
    });
  });

  describe('Web - 12 testes', function () {
    it('CT-WEB-001 - login válido leva à lista de obras', async function () {
      const { context, page } = await paginaNova();
      await loginWeb(page);
      await playwrightExpect(page.getByRole('heading', { name: 'Obras' })).toBeVisible();
      await context.close();
    });

    it('CT-WEB-002 - login inválido mantém erro na tela', async function () {
      const { context, page } = await paginaNova();
      await page.goto(`${baseUrl}/#/login`);
      await page.fill('[name=email]', 'carlos@obras.com');
      await page.fill('[name=senha]', 'senhaerrada');
      await page.click('button[type=submit]');
      await playwrightExpect(page.locator('.erro-form')).toBeVisible();
      await context.close();
    });

    it('CT-WEB-003 - sessão permanece após atualizar', async function () {
      const { context, page } = await paginaNova();
      await loginWeb(page);
      await page.reload();
      await playwrightExpect(page.getByRole('heading', { name: 'Obras' })).toBeVisible();
      await context.close();
    });

    it('CT-WEB-004 - sair encerra a sessão e retorna ao login', async function () {
      const { context, page } = await paginaNova();
      await loginWeb(page);
      await page.click('#sair');
      await page.waitForURL(/#\/login$/);
      await playwrightExpect(page.getByRole('heading', { name: 'Entrar' })).toBeVisible();
      await context.close();
    });

    it('CT-WEB-005 - lista exibe título, status e responsável', async function () {
      const { context, page } = await paginaNova();
      await loginWeb(page);
      await playwrightExpect(page.locator('.obra').first()).toContainText('Responsável');
      await playwrightExpect(page.locator('.obra').first()).toContainText('Fotos e requisições');
      await context.close();
    });

    it('CT-WEB-006 - filtro atualiza lista por status', async function () {
      const { context, page } = await paginaNova();
      await loginWeb(page);
      await page.selectOption('#filtro', 'Planejada');
      await playwrightExpect(page.locator('.obra')).not.toHaveCount(0);
      await playwrightExpect(page.locator('.selo-planejada').first()).toBeVisible();
      await context.close();
    });

    it('CT-WEB-007 - abre detalhes de uma obra', async function () {
      const { context, page } = await paginaNova();
      await loginWeb(page);
      await page.locator('.obra').first().click();
      await playwrightExpect(page.locator('.cab-obra')).toBeVisible();
      await playwrightExpect(page.locator('.ficha')).toBeVisible();
      await context.close();
    });

    it('CT-WEB-008 - formulário cria obra válida', async function () {
      const { context, page } = await paginaNova();
      await loginWeb(page);
      await page.goto(`${baseUrl}/#/obras/nova`);
      const titulo = `Obra Web ${Date.now()}`;
      await page.fill('[name=titulo]', titulo);
      await page.fill('[name=dataInicioPrevista]', '2026-12-30');
      await page.click('button[type=submit]');
      await page.waitForURL(/#\/obras\/[a-f0-9]+$/);
      await playwrightExpect(page.getByRole('heading', { name: titulo })).toBeVisible();
      await context.close();
    });

    it('CT-WEB-010 - valida obra sem título', async function () {
      const { context, page } = await paginaNova();
      await loginWeb(page);
      await page.goto(`${baseUrl}/#/obras/nova`);
      await page.fill('[name=dataInicioPrevista]', '2026-12-30');
      await page.click('button[type=submit]');
      await playwrightExpect(page.locator('[name=titulo]')).toBeFocused();
      await context.close();
    });

    it('CT-WEB-015 - cancelamento informa consulta somente', async function () {
      const { context, page } = await paginaNova();
      await loginWeb(page);
      await page.goto(`${baseUrl}/#/obras/nova`);
      const titulo = `Obra Cancelada Web ${Date.now()}`;
      await page.fill('[name=titulo]', titulo);
      await page.fill('[name=dataInicioPrevista]', '2026-12-30');
      await page.selectOption('[name=status]', 'Cancelada');
      await page.click('button[type=submit]');
      await page.waitForURL(/#\/obras\/[a-f0-9]+$/);
      await playwrightExpect(page.locator('.aviso')).toContainText('apenas para consulta');
      await playwrightExpect(page.locator('#arquivos')).toHaveCount(0);
      await playwrightExpect(page.getByRole('link', { name: 'Nova requisição' })).toHaveCount(0);
      await context.close();
    });

    it('CT-WEB-017 - galeria lista fotos da obra', async function () {
      const { context, page } = await paginaNova();
      await loginWeb(page);
      const obrasRes = await request(app).get('/api/obras').set('Authorization', `Bearer ${token}`);
      const obra = obrasRes.body.find((item) => item.totalFotos > 0);
      await page.goto(`${baseUrl}/#/obras/${obra.id}`);
      await playwrightExpect(page.locator('.galeria')).toBeVisible();
      await playwrightExpect(page.locator('[data-foto]').first()).toBeVisible();
      await context.close();
    });

    it('CT-WEB-023 - formulário cria requisição válida', async function () {
      const { context, page } = await paginaNova();
      await loginWeb(page);

      const obraRes = await request(app)
        .post('/api/obras')
        .set('Authorization', `Bearer ${token}`)
        .send({ titulo: `Obra Requisicao Web ${Date.now()}`, dataInicioPrevista: '2026-12-31' });

      await page.goto(`${baseUrl}/#/obras/${obraRes.body.id}/requisicoes/nova`);
      await page.fill('[name=descricao]', 'Cimento');
      await page.fill('[name=quantidade]', '10');
      await page.fill('[name=unidade]', 'sc');
      await page.click('button[type=submit]');
      await page.waitForURL(/#\/requisicoes\/[a-f0-9]+$/);
      await playwrightExpect(page.getByRole('heading', { name: /^Requisição REQ-/ })).toBeVisible();
      await playwrightExpect(page.locator('.selo-solicitada')).toBeVisible();
      await context.close();
    });
  });
});