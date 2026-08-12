# 🌤️ Previsão do Tempo

Aplicação web simples de **previsão do tempo**, desenvolvida para estudos durante o curso de programação.

O projeto permite pesquisar uma cidade e visualizar informações meteorológicas atuais, além da previsão dos próximos dias. Os dados são obtidos através da API pública **Open-Meteo**.

> 📚 Projeto desenvolvido com foco em aprendizado e prática de HTML, CSS, JavaScript, consumo de APIs e testes automatizados.

---

## 🌦️ Sobre o projeto

A aplicação foi criada para praticar o desenvolvimento de uma página web que consome dados de uma API externa.

O usuário pode informar o nome de uma cidade e, após a busca, a aplicação apresenta:

* 🌡️ Temperatura atual
* 🔺 Temperatura máxima e mínima
* 💧 Umidade do ar
* 💨 Velocidade do vento
* 🌧️ Precipitação
* ☁️ Condição atual do clima
* 📅 Data e horário
* 🗓️ Previsão dos próximos 5 dias
* 🌙 Tema claro e escuro
* 📱 Interface responsiva

---

## ✨ Funcionalidades

### 🔎 Busca por cidade

O usuário pode pesquisar uma cidade através do campo de busca.

A aplicação utiliza a API de **Geocoding da Open-Meteo** para encontrar as coordenadas da cidade e, em seguida, utiliza essas coordenadas para consultar os dados meteorológicos.

### 🌡️ Informações meteorológicas

Após realizar a busca, são exibidos:

* Temperatura atual
* Temperatura máxima do dia
* Temperatura mínima do dia
* Umidade
* Velocidade do vento
* Precipitação
* Condição climática
* Data e horário da consulta

### 🗓️ Previsão dos próximos dias

A aplicação também apresenta a previsão dos **5 dias seguintes**, mostrando:

* Dia da semana
* Data
* Condição climática
* Temperatura máxima
* Temperatura mínima

### 🌙 Tema claro e escuro

O projeto possui um botão para alternar manualmente entre os temas claro e escuro.

Também existe uma alteração automática do tema de acordo com o horário informado pela API para a cidade pesquisada.

A preferência escolhida manualmente pelo usuário é salva no `localStorage`.

### 📱 Responsividade

A interface foi desenvolvida para se adaptar a diferentes tamanhos de tela, incluindo:

* 💻 Computadores
* 📱 Celulares
* 📟 Tablets

Foram utilizadas regras `@media` no CSS para adaptar os elementos em telas menores.

### ⚠️ Tratamento de erros

O projeto possui tratamento para diferentes situações, como:

* Campo de cidade vazio
* Cidade não encontrada
* Erro na API
* Excesso de requisições
* Dados inválidos retornados pela API
* Conexão lenta ou timeout

---

## 🛠️ Tecnologias utilizadas

### Front-end

* **HTML5** — Estrutura da página
* **CSS3** — Estilização e responsividade
* **JavaScript** — Lógica da aplicação e manipulação do DOM
* **Fetch API** — Consumo das APIs
* **AbortController** — Controle de timeout das requisições
* **LocalStorage** — Armazenamento da preferência de tema
* **Weather Icons** — Ícones relacionados às condições climáticas

### Testes

* **Node.js**
* **Jest** — Testes unitários

---

## 🌐 APIs utilizadas

O projeto utiliza a **Open-Meteo**, uma API pública de dados meteorológicos.

### Geocoding API

Utilizada para transformar o nome da cidade em coordenadas geográficas.

Exemplo:

```text
São Paulo → latitude e longitude
```

### Forecast API

Utilizada para obter os dados meteorológicos da localização encontrada.

São consultados dados como:

* Temperatura
* Umidade
* Vento
* Precipitação
* Código da condição climática
* Temperaturas máxima e mínima
* Previsão dos próximos dias

🔗 [Open-Meteo](https://open-meteo.com/)

---

## 🧪 Testes automatizados

O projeto possui testes unitários utilizando **Jest**.

Foram criados testes para verificar situações como:

* Busca de uma cidade válida
* Cidade inexistente
* Campo de busca vazio
* Erro na API
* Excesso de requisições
* Timeout de conexão
* Retorno de dados em formato inválido

As requisições `fetch` são simuladas durante os testes para que seja possível testar diferentes cenários sem depender diretamente da API.

Para executar os testes:

```bash
npm test
```

---

## 📁 Estrutura do projeto

```text
projeto_clima/
├── assets/
│   └── css/
│       └── weather-icons.min.css
│
├── css/
│   └── styles.css
│
├── js/
│   └── api.js
│
├── tests/
│   └── api.test.js
│
├── index.html
├── package.json
└── README.md
```

### 📄 Principais arquivos

**`index.html`**

Responsável pela estrutura da aplicação e pelos elementos da interface.

**`css/styles.css`**

Contém os estilos da aplicação, incluindo responsividade e os temas claro e escuro.

**`js/api.js`**

Contém a lógica principal da aplicação, como:

* Consumo das APIs
* Busca de cidades
* Consulta da previsão
* Tratamento de erros
* Manipulação da interface
* Alteração de tema
* Renderização da previsão

**`tests/api.test.js`**

Contém os testes unitários realizados com Jest.

---

## 🚀 Como executar o projeto

### 1. Clone o repositório

```bash
git clone URL_DO_SEU_REPOSITORIO
```

### 2. Entre na pasta do projeto

```bash
cd projeto_clima
```

### 3. Instale as dependências

```bash
npm install
```

### 4. Execute os testes

```bash
npm test
```

### 5. Abra a aplicação

Como o projeto é desenvolvido com HTML, CSS e JavaScript puro, basta abrir o arquivo:

```text
index.html
```

no navegador.

---

## 📚 O que foi praticado

Este projeto foi desenvolvido principalmente para colocar em prática conceitos estudados durante o curso, como:

* Estruturação de páginas com HTML
* Estilização com CSS
* Responsividade
* JavaScript moderno
* Manipulação do DOM
* Eventos de formulário
* Funções assíncronas com `async/await`
* Consumo de APIs utilizando `fetch`
* Tratamento de erros com `try/catch`
* Utilização de `AbortController`
* Uso de `localStorage`
* Organização de código
* Testes unitários com Jest
* Simulação de requisições com mocks

---

## 🎯 Objetivo

O principal objetivo do projeto é **praticar os conhecimentos adquiridos no curso**, principalmente no desenvolvimento front-end e no consumo de APIs.

Por ser um projeto de estudos, novas funcionalidades e melhorias podem ser adicionadas futuramente.

---

## 👩‍💻 Autora

**Raquel Barcheta**

Projeto desenvolvido para fins de estudo durante o curso de programação.

---

⭐ Se você gostou do projeto, considere deixar uma estrela no repositório!
