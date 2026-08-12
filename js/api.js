// api.js

/**
 * Realiza a busca completa da previsão do tempo de uma cidade, integrando
 * a API de Geocoding para obter as coordenadas e a API de Forecast para os dados climáticos.
 *
 * @async
 * @function buscarPrevisaoDaCidade
 * @param {string} nomeCidade - O nome da cidade a ser pesquisada (ex: "São Paulo").
 * @returns {Promise<Object>} Promessa que resolve com um objeto contendo os dados meteorológicos.
 * @returns {string} returns.cidade - Nome oficial da cidade encontrada.
 * @returns {string} returns.pais - Nome do país retornado pela geolocalização.
 * @returns {number} returns.temperatura - Temperatura atual em graus Celsius.
 * @returns {number} returns.weathercode - Código numérico da condição climática (padrão WMO).
 * @returns {boolean} returns.ehNoite - `true` se for período noturno no local, `false` se for dia.
 *
 * @throws {Error} Lança um erro com a mensagem "Digite o nome de uma cidade para buscar." se a entrada estiver vazia.
 * @throws {Error} Lança um erro com a mensagem "Cidade não encontrada." se a API de geocoding não retornar resultados.
 * @throws {Error} Lança um erro com a mensagem "Excesso de requisições. Tente novamente mais tarde." se o limite de taxa (status 429) for atingido.
 * @throws {Error} Lança um erro com a mensagem "Conexão lenta: requisição excedeu o tempo limite (timeout)" em caso de timeout de rede.
 * @throws {Error} Lança um erro se o formato da resposta JSON for inválido ou se houver falha de rede (status 500).
 *
 * @example
 * // Exemplo de uso assíncrono básico:
 * try {
 *   const dadosClima = await buscarPrevisaoDaCidade('São Paulo');
 *   console.log(dadosClima);
 *   // Output: { cidade: 'São Paulo', pais: 'Brasil', temperatura: 22, weathercode: 1, ehNoite: false }
 * } catch (erro) {
 *   console.error('Falha ao buscar clima:', erro.message);
 * }
 */

const searchBox = typeof document !== 'undefined' ? document.getElementById('searchBox') : null;
const resultBox = typeof document !== 'undefined' ? document.getElementById('resultBox') : null;
const searchForm = typeof document !== 'undefined' ? document.getElementById('searchForm') : null;
const cityInput = typeof document !== 'undefined' ? document.getElementById('cityInput') : null;
const errorMessage = typeof document !== 'undefined' ? document.getElementById('errorMessage') : null;

const temperatureEl = typeof document !== 'undefined' ? document.getElementById('temperature') : null;
const locationEl = typeof document !== 'undefined' ? document.getElementById('location') : null;
const descriptionEl = typeof document !== 'undefined' ? document.getElementById('description') : null;
const datetimeEl = typeof document !== 'undefined' ? document.getElementById('datetime') : null;
const weatherIconEl = typeof document !== 'undefined' ? document.getElementById('weatherIcon') : null;
const homeButton = typeof document !== 'undefined' ? document.getElementById('homeButton') : null;
const pageBody = typeof document !== 'undefined' ? document.getElementById('pageBody') : null;

const themeToggleBtn = typeof document !== 'undefined' ? document.getElementById('themeToggleBtn') : null;
const themeToggleIcon = typeof document !== 'undefined' ? document.getElementById('themeToggleIcon') : null;

let temaManualDefinido = false;

const CODIGOS_CLIMA = {
  0:  { descricao: 'Céu limpo',                 icone: 'wi-day-sunny',          iconeNoite: 'wi-night-clear' },
  1:  { descricao: 'Predominantemente limpo',   icone: 'wi-day-sunny-overcast', iconeNoite: 'wi-night-alt-partly-cloudy' },
  2:  { descricao: 'Parcialmente nublado',      icone: 'wi-day-cloudy',         iconeNoite: 'wi-night-alt-cloudy' },
  3:  { descricao: 'Nublado',                   icone: 'wi-cloudy',             iconeNoite: 'wi-cloudy' },
  45: { descricao: 'Neblina',                   icone: 'wi-fog',                iconeNoite: 'wi-fog' },
  48: { descricao: 'Neblina com geada',         icone: 'wi-fog',                iconeNoite: 'wi-fog' },
  51: { descricao: 'Garoa fraca',               icone: 'wi-sprinkle',           iconeNoite: 'wi-night-alt-sprinkle' },
  53: { descricao: 'Garoa moderada',            icone: 'wi-sprinkle',           iconeNoite: 'wi-night-alt-sprinkle' },
  55: { descricao: 'Garoa intensa',             icone: 'wi-sprinkle',           iconeNoite: 'wi-night-alt-sprinkle' },
  61: { descricao: 'Chuva fraca',               icone: 'wi-rain',               iconeNoite: 'wi-night-alt-rain' },
  63: { descricao: 'Chuva moderada',            icone: 'wi-rain',               iconeNoite: 'wi-night-alt-rain' },
  65: { descricao: 'Chuva forte',               icone: 'wi-rain-wind',          iconeNoite: 'wi-night-alt-rain-wind' },
  71: { descricao: 'Neve fraca',                icone: 'wi-snow',               iconeNoite: 'wi-night-alt-snow' },
  73: { descricao: 'Neve moderada',             icone: 'wi-snow',               iconeNoite: 'wi-night-alt-snow' },
  75: { descricao: 'Neve forte',                icone: 'wi-snow',               iconeNoite: 'wi-night-alt-snow' },
  80: { descricao: 'Pancadas de chuva fracas',  icone: 'wi-showers',            iconeNoite: 'wi-night-alt-showers' },
  81: { descricao: 'Pancadas de chuva moderadas', icone: 'wi-showers',          iconeNoite: 'wi-night-alt-showers' },
  82: { descricao: 'Pancadas de chuva fortes',  icone: 'wi-storm-showers',      iconeNoite: 'wi-night-alt-storm-showers' },
  95: { descricao: 'Trovoada',                  icone: 'wi-thunderstorm',       iconeNoite: 'wi-night-alt-thunderstorm' },
  96: { descricao: 'Trovoada com granizo fraco', icone: 'wi-storm-showers',     iconeNoite: 'wi-night-alt-storm-showers' },
  99: { descricao: 'Trovoada com granizo forte', icone: 'wi-storm-showers',     iconeNoite: 'wi-night-alt-storm-showers' }
};

function obterInfoClima(weathercode, ehNoite) {
  const info = CODIGOS_CLIMA[weathercode];
  if (!info) {
    return { descricao: 'Condição desconhecida', icone: 'wi-na' };
  }
  return {
    descricao: info.descricao,
    icone: ehNoite ? info.iconeNoite : info.icone
  };
}

function formatarDataHora(data) {
  const texto = data.toLocaleDateString('pt-BR', {
    weekday: 'long',
    day: '2-digit',
    month: 'long',
    year: 'numeric'
  });
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

async function fetchComTimeout(url, ms = 1000) {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), ms);
  try {
    const resposta = await fetch(url, { signal: controller.signal });
    clearTimeout(id);
    return resposta;
  } catch (erro) {
    clearTimeout(id);
    if (erro.name === 'AbortError') {
      throw new Error('Conexão lenta: requisição excedeu o tempo limite (timeout)');
    }
    throw erro;
  }
}
async function buscarCoordenadas(nomeCidade) {
  if (!nomeCidade || !nomeCidade.trim()) {
    throw new Error('Digite o nome de uma cidade para buscar.');
  }

  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
    nomeCidade
  )}&count=1&language=pt&format=json`;

  const resposta = await fetchComTimeout(url, 1000);

  if (resposta.status === 429) {
    throw new Error('Excesso de requisições. Tente novamente mais tarde.');
  }

  if (!resposta.ok) {
    throw new Error('Erro na requisição da API de Geocoding.');
  }

  const dados = await resposta.json();

  
  if (!dados || typeof dados !== 'object' || !('results' in dados)) {
    throw new Error('A API retornou um formato de dados inválido.');
  }


  if (!Array.isArray(dados.results) || dados.results.length === 0) {
    throw new Error('Cidade não encontrada.');
  }

  const { latitude, longitude, name, country } = dados.results[0];
  return { latitude, longitude, name, country };
}

async function buscarClimaAtual(latitude, longitude) {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true`;

  const resposta = await fetchComTimeout(url, 1000);

  if (resposta.status === 429) {
    throw new Error('Excesso de requisições. Tente novamente mais tarde.');
  }

  if (!resposta.ok) {
    throw new Error('Erro ao consultar os dados meteorológicos.');
  }

  const dados = await resposta.json();

  if (!dados || !dados.current_weather || typeof dados.current_weather.temperature === 'undefined') {
    throw new Error('Formato de dados de clima inválido retornado pela API.');
  }

  return dados.current_weather;
}

async function buscarPrevisaoDaCidade(nomeCidade) {
  const local = await buscarCoordenadas(nomeCidade);
  const climaAtual = await buscarClimaAtual(local.latitude, local.longitude);

  const ehNoite = climaAtual.is_day === 0;

  return {
    cidade: local.name,
    pais: local.country,
    temperatura: climaAtual.temperature,
    weathercode: climaAtual.weathercode,
    ehNoite
  };
}

// Interface gráfica e inicialização
function atualizarIconeTema(ehNoite) {
  if (themeToggleIcon) themeToggleIcon.textContent = ehNoite ? '☀️' : '🌙';
}

function alternarTemaManual() {
  if (!pageBody) return;
  const ehNoite = pageBody.classList.toggle('tema-noite');
  temaManualDefinido = true;
  atualizarIconeTema(ehNoite);
  if (typeof localStorage !== 'undefined') {
    localStorage.setItem('temaPreferido', ehNoite ? 'noite' : 'dia');
  }
}

function carregarTemaSalvo() {
  if (typeof localStorage === 'undefined' || !pageBody) return;
  const temaSalvo = localStorage.getItem('temaPreferido');
  if (temaSalvo) {
    const ehNoite = temaSalvo === 'noite';
    pageBody.classList.toggle('tema-noite', ehNoite);
    atualizarIconeTema(ehNoite);
    temaManualDefinido = true;
  }
}

function aplicarTemaPorHorario(ehNoite) {
  if (!temaManualDefinido && pageBody) {
    pageBody.classList.toggle('tema-noite', ehNoite);
    atualizarIconeTema(ehNoite);
  }
}

function mostrarErro(mensagem) {
  if (errorMessage) {
    errorMessage.textContent = mensagem;
    errorMessage.hidden = false;
  }
}

function limparErro() {
  if (errorMessage) {
    errorMessage.hidden = true;
    errorMessage.textContent = '';
  }
}

function mostrarResultado({ cidade, pais, temperatura, weathercode, ehNoite }) {
  const agora = new Date();
  const { descricao, icone } = obterInfoClima(weathercode, ehNoite);

  if (temperatureEl) temperatureEl.textContent = `${Math.round(temperatura)}°`;
  if (locationEl) locationEl.textContent = `${cidade}, ${pais}`;
  if (descriptionEl) descriptionEl.textContent = descricao;
  if (datetimeEl) datetimeEl.textContent = formatarDataHora(agora);
  if (weatherIconEl) weatherIconEl.className = `wi ${icone}`;

  aplicarTemaPorHorario(ehNoite);

  if (searchBox) searchBox.hidden = true;
  if (resultBox) resultBox.hidden = false;
}

function voltarParaBusca() {
  if (resultBox) resultBox.hidden = true;
  if (searchBox) searchBox.hidden = false;
  if (cityInput) {
    cityInput.value = '';
    cityInput.focus();
  }
}

if (typeof window !== 'undefined') {
  if (searchForm) {
    searchForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      limparErro();

      const cidade = cityInput.value.trim();
      try {
        const resultado = await buscarPrevisaoDaCidade(cidade);
        mostrarResultado(resultado);
      } catch (err) {
        mostrarErro(err.message || 'Erro ao consultar a previsão do tempo.');
      }
    });
  }

  if (homeButton) homeButton.addEventListener('click', voltarParaBusca);
  if (themeToggleBtn) themeToggleBtn.addEventListener('click', alternarTemaManual);

  carregarTemaSalvo();
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    obterInfoClima,
    formatarDataHora,
    buscarCoordenadas,
    buscarClimaAtual,
    buscarPrevisaoDaCidade
  };
}