// tests/api.test.js

const { buscarPrevisaoDaCidade } = require('../js/api.js');

describe('Testes Unitários - App de Clima', () => {

  afterEach(() => {
    jest.restoreAllMocks();
  });

  test('1. Nome de cidade válido retorna dados meteorológicos, variáveis adicionais e previsão de 5 dias', async () => {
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
          current: {
            temperature_2m: 22,
            relative_humidity_2m: 81,
            wind_speed_10m: 22,
            precipitation: 0,
            weather_code: 3,
            is_day: 1
          },
          daily: {
            time: ['2025-11-02', '2025-11-03', '2025-11-04', '2025-11-05', '2025-11-06', '2025-11-07'],
            temperature_2m_max: [22, 23, 27, 29, 19, 21],
            temperature_2m_min: [18, 19, 18, 17, 15, 16],
            weather_code: [3, 99, 45, 45, 3, 0]
          }
        })
      });

    const resultado = await buscarPrevisaoDaCidade('São Paulo');

    expect(resultado).toEqual({
      cidade: 'São Paulo',
      pais: 'Brasil',
      temperatura: 22,
      umidade: 81,
      vento: 22,
      precipitacao: 0,
      weathercode: 3,
      tempMaxHoje: 22,
      tempMinHoje: 18,
      ehNoite: false,
      previsao5Dias: [
        { data: '2025-11-03', max: 23, min: 19, weathercode: 99 },
        { data: '2025-11-04', max: 27, min: 18, weathercode: 45 },
        { data: '2025-11-05', max: 29, min: 17, weathercode: 45 },
        { data: '2025-11-06', max: 19, min: 15, weathercode: 3 },
        { data: '2025-11-07', max: 21, min: 16, weathercode: 0 }
      ]
    });
  });

  test('2. Nome de cidade inexistente lança exceção tratada', async () => {
    // Cenário 1: API retorna objeto sem a chave results
    jest.spyOn(global, 'fetch').mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => ({})
    });

    await expect(buscarPrevisaoDaCidade('gnunteori'))
      .rejects.toThrow('Cidade não encontrada.');

    // Cenário 2: API retorna results como array vazio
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

  test('7. API mudou e quebrou o formato (não é um objeto)', async () => {
    jest.spyOn(global, 'fetch').mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => null
    });

    await expect(buscarPrevisaoDaCidade('São Paulo'))
      .rejects.toThrow('A API retornou um formato de dados inválido.');
  });

});