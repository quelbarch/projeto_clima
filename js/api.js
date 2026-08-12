// api.js

/**
 * Realiza a busca completa da previsão do tempo de uma cidade, integrando
 * a API de Geocoding para obter as coordenadas e a API de Forecast para os dados climáticos.
 *
 * @async
 * @function buscarPrevisaoDaCidade
 * @param {string} nomeCidade - O nome da cidade a ser pesquisada (ex: "São Paulo").
 * @returns {Promise<Object>} Promessa que resolve com um objeto contendo os dados meteorológicos.
 */

const searchBox = typeof document !== 'undefined' ? document.getElementById('searchBox') : null;
const resultBox = typeof document !== 'undefined' ? document.getElementById('resultBox') : null;
const searchForm = typeof document !== 'undefined' ? document.getElementById('searchForm') : null;
const cityInput = typeof document !== 'undefined' ? document.getElementById('cityInput') : null;
const errorMessage = typeof document !== 'undefined' ? document.getElementById('errorMessage') : null;

const temperatureEl = typeof document !== 'undefined' ? document.getElementById('temperature') : null;
const tempMaxMinInlineEl = typeof document !== 'undefined' ? document.getElementById('tempMaxMinInline') : null;
const locationEl = typeof document !== 'undefined' ? document.getElementById('location') : null;
const descriptionEl = typeof document !== 'undefined' ? document.getElementById('description') : null;
const datetimeEl = typeof document !== 'undefined' ? document.getElementById('datetime') : null;
const weatherIconEl = typeof document !== 'undefined' ? document.getElementById('weatherIcon') : null;

const todayMaxEl = typeof document !== 'undefined' ? document.getElementById('todayMax') : null;
const todayMinEl = typeof document !== 'undefined' ? document.getElementById('todayMin') : null;

const humidityEl = typeof document !== 'undefined' ? document.getElementById('humidity') : null;
const windSpeedEl = typeof document !== 'undefined' ? document.getElementById('windSpeed') : null;
const precipitationEl = typeof document !== 'undefined' ? document.getElementById('precipitation') : null;

const forecastListEl = typeof document !== 'undefined' ? document.getElementById('forecastList') : null;
const homeButton = typeof document !== 'undefined' ? document.getElementById('homeButton') : null;
const pageBody = typeof document !== 'undefined' ? document.getElementById('pageBody') : null;

const themeToggleBtn = typeof document !== 'undefined' ? document.getElementById('themeToggleBtn') : null;
const themeToggleIcon = typeof document !== 'undefined' ? document.getElementById('themeToggleIcon') : null;

let temaManualDefinido = false;

const CODIGOS_CLIMA = {
  0:  { descricao: 'Céu limpo',                icone: 'wi-day-sunny',          iconeNoite: 'wi-night-clear' },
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
  99: { descricao: 'Tempestade com granizo',    icone: 'wi-storm-showers',      iconeNoite: 'wi-night-alt-storm-showers' }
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
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
  return texto;
}

function formatarDataItemPrevisao(stringData) {
  const [ano, mes, dia] = stringData.split('-');
  const data = new Date(ano, mes - 1, dia);

  let nomeDia = data.toLocaleDateString('pt-BR', { weekday: 'long' });
  nomeDia = nomeDia.charAt(0).toUpperCase() + nomeDia.slice(1);

  let nomeMes = data.toLocaleDateString('pt-BR', { month: 'long' });

  return {
    diaNome: nomeDia,
    dataFormatada: `${parseInt(dia, 10)} de ${nomeMes}`
  };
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

  if (!dados || typeof dados !== 'object') {
    throw new Error('A API retornou um formato de dados inválido.');
  }

  // Se 'results' não existir ou for uma lista vazia, significa que a cidade não existe
  if (!dados.results || !Array.isArray(dados.results) || dados.results.length === 0) {
    throw new Error('Cidade não encontrada.');
  }

  const { latitude, longitude, name, country } = dados.results[0];
  return { latitude, longitude, name, country };
}

async function buscarClimaAtual(latitude, longitude) {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,is_day,precipitation,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min&forecast_days=6&timezone=auto`;

  const resposta = await fetchComTimeout(url, 1000);

  if (resposta.status === 429) {
    throw new Error('Excesso de requisições. Tente novamente mais tarde.');
  }

  if (!resposta.ok) {
    throw new Error('Erro ao consultar os dados meteorológicos.');
  }

  const dados = await resposta.json();

  if (
    !dados ||
    (!dados.current && !dados.current_weather) ||
    !dados.daily ||
    !dados.daily.time
  ) {
    throw new Error('Formato de dados de clima inválido retornado pela API.');
  }

  const atual = dados.current || {
    temperature_2m: dados.current_weather.temperature,
    relative_humidity_2m: 0,
    wind_speed_10m: dados.current_weather.windspeed,
    precipitation: 0,
    weather_code: dados.current_weather.weathercode,
    is_day: dados.current_weather.is_day
  };

  const previsao5Dias = [];
  const totalDias = Math.min(dados.daily.time.length, 6);

  for (let i = 1; i < totalDias; i++) {
    previsao5Dias.push({
      data: dados.daily.time[i],
      max: Math.round(dados.daily.temperature_2m_max[i]),
      min: Math.round(dados.daily.temperature_2m_min[i]),
      weathercode: dados.daily.weather_code[i]
    });
  }

  return {
    temperatura: atual.temperature_2m ?? dados.current_weather.temperature,
    umidade: atual.relative_humidity_2m ?? 0,
    vento: atual.wind_speed_10m ?? dados.current_weather.windspeed ?? 0,
    precipitacao: atual.precipitation ?? 0,
    weathercode: atual.weather_code ?? dados.current_weather.weathercode,
    is_day: atual.is_day ?? dados.current_weather.is_day,
    tempMaxHoje: Math.round(dados.daily.temperature_2m_max[0]),
    tempMinHoje: Math.round(dados.daily.temperature_2m_min[0]),
    previsao5Dias
  };
}

async function buscarPrevisaoDaCidade(nomeCidade) {
  const local = await buscarCoordenadas(nomeCidade);
  const clima = await buscarClimaAtual(local.latitude, local.longitude);

  const ehNoite = clima.is_day === 0;

  return {
    cidade: local.name,
    pais: local.country,
    temperatura: clima.temperatura,
    umidade: clima.umidade,
    vento: clima.vento,
    precipitacao: clima.precipitacao,
    weathercode: clima.weathercode,
    tempMaxHoje: clima.tempMaxHoje,
    tempMinHoje: clima.tempMinHoje,
    previsao5Dias: clima.previsao5Dias,
    ehNoite
  };
}

// Interface gráfica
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

function renderizarPrevisao5Dias(dias) {
  if (!forecastListEl) return;
  forecastListEl.innerHTML = '';

  dias.forEach((dia) => {
    const { diaNome, dataFormatada } = formatarDataItemPrevisao(dia.data);
    const { descricao, icone } = obterInfoClima(dia.weathercode, false);

    const itemHtml = `
      <div class="forecast-item">
        <div class="forecast-date-box">
          <span class="forecast-day-name">${diaNome}</span>
          <span class="forecast-sub-date">${dataFormatada}</span>
        </div>
        <div class="forecast-condition-box">
          <i class="wi ${icone}"></i>
          <span class="forecast-desc">${descricao}</span>
        </div>
        <div class="forecast-temps">
          <div class="temp-max-row"><span>▲</span>${dia.max}°</div>
          <div class="temp-min-row"><span>▼</span>${dia.min}°</div>
        </div>
      </div>
    `;
    forecastListEl.insertAdjacentHTML('beforeend', itemHtml);
  });
}

function mostrarResultado(dados) {
  const {
    cidade,
    pais,
    temperatura,
    umidade,
    vento,
    precipitacao,
    weathercode,
    tempMaxHoje,
    tempMinHoje,
    previsao5Dias,
    ehNoite
  } = dados;

  const agora = new Date();
  const { descricao, icone } = obterInfoClima(weathercode, ehNoite);

  if (temperatureEl) temperatureEl.textContent = `${Math.round(temperatura)}`;
  if (tempMaxMinInlineEl) tempMaxMinInlineEl.textContent = `/ ${tempMinHoje}°`;
  if (locationEl) locationEl.textContent = `${cidade}, ${pais}`;
  if (descriptionEl) descriptionEl.textContent = descricao;
  if (datetimeEl) datetimeEl.textContent = formatarDataHora(agora);
  if (weatherIconEl) weatherIconEl.className = `wi ${icone}`;

  if (todayMaxEl) todayMaxEl.textContent = `${tempMaxHoje}°`;
  if (todayMinEl) todayMinEl.textContent = `${tempMinHoje}°`;

  if (humidityEl) humidityEl.textContent = `${Math.round(umidade)}%`;
  if (windSpeedEl) windSpeedEl.textContent = `${Math.round(vento)} km/h`;
  if (precipitationEl) precipitationEl.textContent = `${precipitacao} mm`;

  if (previsao5Dias && previsao5Dias.length > 0) {
    renderizarPrevisao5Dias(previsao5Dias);
  }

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
    formatarDataItemPrevisao,
    buscarCoordenadas,
    buscarClimaAtual,
    buscarPrevisaoDaCidade
  };
}