// api.js
// Previsão do Tempo — versão sem backend.
// JavaScript puro, rodando 100% no navegador, consultando a Open-Meteo diretamente via fetch.

const searchBox = document.getElementById('searchBox');
const resultBox = document.getElementById('resultBox');
const searchForm = document.getElementById('searchForm');
const cityInput = document.getElementById('cityInput');
const errorMessage = document.getElementById('errorMessage');

const temperatureEl = document.getElementById('temperature');
const locationEl = document.getElementById('location');
const homeButton = document.getElementById('homeButton');

function mostrarErro(mensagem) {
  errorMessage.textContent = mensagem;
  errorMessage.hidden = false;
}

function limparErro() {
  errorMessage.hidden = true;
  errorMessage.textContent = '';
}

function mostrarResultado({ cidade, pais, temperatura }) {
  temperatureEl.textContent = `${Math.round(temperatura)}°`;
  locationEl.textContent = `${cidade}, ${pais}`;

  searchBox.hidden = true;
  resultBox.hidden = false;
}

function voltarParaBusca() {
  resultBox.hidden = true;
  searchBox.hidden = false;
  cityInput.value = '';
  cityInput.focus();
}

/**
 * A Open-Meteo (endpoint de previsão) só aceita latitude/longitude,
 * então primeiro convertemos o nome da cidade em coordenadas
 * usando a Geocoding API da própria Open-Meteo (também gratuita e sem autenticação).
 */
async function buscarCoordenadas(nomeCidade) {
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
    nomeCidade
  )}&count=1&language=pt&format=json`;

  const resposta = await fetch(url);
  const dados = await resposta.json();

  if (!dados.results || dados.results.length === 0) {
    return null;
  }

  const { latitude, longitude, name, country } = dados.results[0];
  return { latitude, longitude, name, country };
}

/**
 * Consulta o clima atual na Open-Meteo, conforme o endpoint do enunciado:
 * https://api.open-meteo.com/v1/forecast?latitude=...&longitude=...&current_weather=true
 */
async function buscarClimaAtual(latitude, longitude) {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true`;
  const resposta = await fetch(url);
  const dados = await resposta.json();
  return dados.current_weather;
}

async function buscarPrevisaoDaCidade(nomeCidade) {
  const local = await buscarCoordenadas(nomeCidade);

  if (!local) {
    throw new Error('Cidade não encontrada. Tente novamente.');
  }

  const climaAtual = await buscarClimaAtual(local.latitude, local.longitude);

  return {
    cidade: local.name,
    pais: local.country,
    temperatura: climaAtual.temperature
  };
}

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