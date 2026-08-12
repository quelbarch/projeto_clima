// tests/api.test.js

const { buscarPrevisaoDaCidade } = require('../js/api.js');

describe('Testes Unitários - App de Clima', () => {

  afterEach(() => {
    jest.restoreAllMocks();
  });

  test('1. Nome de cidade válido retorna dados meteorológicos', async () => {
    jest.spyOn(global, 'fetch')
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({
          results: [{ latitude: -23.55, longitude: -46.63, name: 'São Paulo', country: 'Brasil' }]
        })
      })
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({
          current_weather: { temperature: 20, weathercode: 1, is_day: 1 }
        })
      });

    const resultado = await buscarPrevisaoDaCidade('São Paulo');

    expect(resultado).toEqual({
      cidade: 'São Paulo',
      pais: 'Brasil',
      temperatura: 20,
      weathercode: 1,
      ehNoite: false
    });
  });

  test('2. Nome de cidade inexistente lança exceção tratada', async () => {
    jest.spyOn(global, 'fetch').mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => ({ results: [] })
    });

    await expect(buscarPrevisaoDaCidade('CidadeQueNaoExiste12345'))
      .rejects.toThrow('Cidade não encontrada.');
  });

  test('3. Entrada vazia retorna erro de validação', async () => {
    await expect(buscarPrevisaoDaCidade(''))
      .rejects.toThrow('Digite o nome de uma cidade para buscar.');
  });

  test('4. Falha da API gera resposta adequada (timeout ou erro)', async () => {
    jest.spyOn(global, 'fetch').mockResolvedValueOnce({
      ok: false,
      status: 500
    });

    await expect(buscarPrevisaoDaCidade('São Paulo'))
      .rejects.toThrow('Erro na requisição da API de Geocoding.');
  });

  test('5. Excesso de requisições deve ser bloqueado', async () => {
    jest.spyOn(global, 'fetch').mockResolvedValueOnce({
      ok: false,
      status: 429
    });

    await expect(buscarPrevisaoDaCidade('São Paulo'))
      .rejects.toThrow('Excesso de requisições. Tente novamente mais tarde.');
  });

  test('6. Conexão lenta deve dar timeout', async () => {
    jest.spyOn(global, 'fetch').mockImplementationOnce(() => {
      return new Promise((_, reject) => {
        setTimeout(() => {
          const error = new Error('Conexão lenta: requisição excedeu o tempo limite (timeout)');
          error.name = 'AbortError';
          reject(error);
        }, 1000);
      });
    });

    await expect(buscarPrevisaoDaCidade('São Paulo'))
      .rejects.toThrow('Conexão lenta: requisição excedeu o tempo limite (timeout)');
  }, 3000);

  test('7. API mudou e quebrou o formato', async () => {
    jest.spyOn(global, 'fetch').mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => ({ dados_com_formato_errado: true })
    });

    await expect(buscarPrevisaoDaCidade('São Paulo'))
      .rejects.toThrow('A API retornou um formato de dados inválido.');
  });

});