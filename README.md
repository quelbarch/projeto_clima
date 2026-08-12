# 🌤️ Aplicação de Previsão do Tempo (projeto_clima)

Uma aplicação web simples, responsiva e moderna desenvolvida em **JavaScript Puro (Vanilla JS)** para consulta de dados meteorológicos em tempo real, consumindo a API pública **Open-Meteo**.

---

## 📌 Funcionalidades

- **Busca por Cidade:** Consulta coordenadas geográficas e dados meteorológicos de qualquer cidade do mundo.
- **Visualização do Clima:** Exibe temperatura atual arredondada, nome do local, país, condição climática e data/hora formatadas em português.
- **Alternância de Tema (Claro/Escuro):** Suporte a modo noturno manual (botão flutuante) e alternância automática baseada no horário do local pesquisado.
- **Design Responsivo:** Adaptado para telas mobile, tablets e desktops utilizando Flexbox e CSS moderno sem bibliotecas externas.
- **Tratamento Robusto de Erros:** Exibição de mensagens de validação para entradas vazias, cidades não encontradas, excesso de requisições (rate limit) e timeouts de rede.

---

## 🛠️ Tecnologias Utilizadas

- **HTML5:** Estrutura semântica e acessível.
- **CSS3:** Estilização responsiva, suporte a variáveis e temas claro/escuro.
- **JavaScript (ES6+):** Manipulação de DOM, Fetch API assíncrona com suporte a `AbortController` (timeout).
- **Weather Icons:** Biblioteca de ícones vetoriais de clima.
- **Jest:** Framework para execução de testes unitários automatizados.

---

## 📁 Estrutura do Projeto

```text
projeto_clima/
├── assets/
│   └── css/
│       └── weather-icons.min.css # Estilos dos ícones de clima
├── css/
│   └── styles.css                # Estilos globais e regras de responsividade
├── js/
│   └── api.js                    # Lógica de integração com a API e manipulação do DOM
├── tests/
│   └── api.test.js               # Suíte de testes unitários com Jest
├── index.html                    # Interface principal da aplicação
├── package.json                  # Dependências e scripts do Node/Jest
└── README.md                     # Documentação do projeto