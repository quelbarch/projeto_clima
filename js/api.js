// api.js
// Previsão do Tempo — versão sem backend.
// Consulta a Geocoding API e a Forecast API da Open-Meteo diretamente via fetch.

const searchBox = document.getElementById('searchBox');
const resultBox = document.getElementById('resultBox');
const searchForm = document.getElementById('searchForm');
const cityInput = document.getElementById('cityInput');
const errorMessage = document.getElementById('errorMessage');

const temperatureEl = document.getElementById('temperature');
const locationEl = document.getElementById('location');
const descriptionEl = document.getElementById('description');
const datetimeEl = document.getElementById('datetime');
const weatherIconEl = document.getElementById('weatherIcon');
const homeButton = document.getElementById('homeButton');
const pageBody = document.getElementById('pageBody');

// Elementos do Botão de Alternar Tema
const themeToggleBtn = document.getElementById('themeToggleBtn');
const themeToggleIcon = document.getElementById('themeToggleIcon');

// Guarda se o usuário escolheu um tema manualmente
let temaManualDefinido = false;

/**
 * Tabela de tradução dos "weathercode" da Open-Meteo (padrão WMO).
 */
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

function atualizarIconeTema(ehNoite) {
  themeToggleIcon.textContent = ehNoite ? '☀️' : '🌙';
}

function alternarTemaManual() {
  const ehNoite = pageBody.classList.toggle('tema-noite');
  temaManualDefinido = true;
  atualizarIconeTema(ehNoite);
  localStorage.setItem('temaPreferido', ehNoite ? 'noite' : 'dia');
}

function carregarTemaSalvo() {
  const temaSalvo = localStorage.getItem('temaPreferido');
  if (temaSalvo) {
    const ehNoite = temaSalvo === 'noite';
    pageBody.classList.toggle('tema-noite', ehNoite);
    atualizarIconeTema(ehNoite);
    temaManualDefinido = true;
  }
}

function aplicarTemaPorHorario(ehNoite) {
  // Só altera o tema de forma automática se o usuário ainda NÃO escolheu manualmente
  if (!temaManualDefinido) {
    pageBody.classList.toggle('tema-noite', ehNoite);
    atualizarIconeTema(ehNoite);
  }
}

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

function mostrarErro(mensagem) {
  errorMessage.textContent = mensagem;
  errorMessage.hidden = false;
}

function limparErro() {
  errorMessage.hidden = true;
  errorMessage.textContent = '';
}

function mostrarResultado({ cidade, pais, temperatura, weathercode, ehNoite }) {
  const agora = new Date();
  const { descricao, icone } = obterInfoClima(weathercode, ehNoite);

  temperatureEl.textContent = `${Math.round(temperatura)}°`;
  locationEl.textContent = `${cidade}, ${pais}`;
  descriptionEl.textContent = descricao;
  datetimeEl.textContent = formatarDataHora(agora);

  weatherIconEl.className = `wi ${icone}`;

  aplicarTemaPorHorario(ehNoite);

  searchBox.hidden = true;
  resultBox.hidden = false;
}

function voltarParaBusca() {
  resultBox.hidden = true;
  searchBox.hidden = false;
  cityInput.value = '';
  cityInput.focus();
}

async function buscarCoordenadas(nomeCidade) {
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
    nomeCidade
  )}&count=1&language=pt&format=json`;

  let resposta;
  try {
    resposta = await fetch(url);
  } catch (erro) {
    throw new Error('Não foi possível conectar à internet. Verifique sua conexão.');
  }

  if (!resposta.ok) {
    throw new Error('Erro ao buscar a cidade. Tente novamente mais tarde.');
  }

  const dados = await resposta.json();

  if (!dados.results || dados.results.length === 0) {
    throw new Error('Cidade não encontrada. Tente novamente.');
  }

  const { latitude, longitude, name, country } = dados.results[0];
  return { latitude, longitude, name, country };
}

async function buscarClimaAtual(latitude, longitude) {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true`;

  let resposta;
  try {
    resposta = await fetch(url);
  } catch (erro) {
    throw new Error('Não foi possível conectar à internet. Verifique sua conexão.');
  }

  if (!resposta.ok) {
    throw new Error('Erro ao consultar a previsão do tempo. Tente novamente mais tarde.');
  }

  const dados = await resposta.json();

  if (!dados.current_weather) {
    throw new Error('Não foi possível obter os dados do clima para essa localização.');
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

// Event Listeners
searchForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  limparErro();

  const cidade = cityInput.value.trim();
  if (!cidade) {
    mostrarErro('Digite o nome de uma cidade.');
    return;
  }

  try {
    const resultado = await buscarPrevisaoDaCidade(cidade);
    mostrarResultado(resultado);
  } catch (err) {
    mostrarErro(err.message || 'Erro ao consultar a previsão do tempo.');
  }
});

homeButton.addEventListener('click', voltarParaBusca);
themeToggleBtn.addEventListener('click', alternarTemaManual);

// Inicializa checando se há tema salvo no navegador
carregarTemaSalvo();