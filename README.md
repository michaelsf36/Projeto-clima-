# Projeto de Clima — Open‑Meteo

## Visão Geral do Projeto

Aplicação simples escrita em **HTML, CSS e JavaScript** que exibe o clima atual e a previsão diária para uma cidade usando as APIs do Open‑Meteo. O app permite buscar por cidade, usar geolocalização do navegador e mostra ícones/textos amigáveis em português.

---

## Instruções de Instalação

1. Clone ou baixe este repositório.
2. (Opcional) Rode um servidor estático para evitar restrições do navegador ao usar `fetch`:
   - Com Node.js: `npx http-server` ou `npx serve`
   - Ou abra `index.html` diretamente no navegador para testes rápidos.
3. (Para testes automatizados) Instale dependências de desenvolvimento com:

```bash
npm install
```

Execute os testes com:

```bash
npm test
```

---

## Guia de Uso

- Abra `index.html` no navegador.
- Use a caixa de busca para digitar o nome da cidade (ex.: **São Paulo**) e pressione Enter ou clique em **Buscar**.
- Clique no botão 📍 para usar sua localização atual.
- A seção inferior exibirá o clima atual (temperatura, condição e vento) e a previsão diária.

---

## Exemplo de Resultado

Ao buscar por uma cidade, você verá:

- Nome da cidade e país
- Temperatura atual e descrição (ex.: "Céu limpo ☀️")
- Cartões de previsão diária com temperatura mínima/máxima e ícone

(Capturas de tela podem ser adicionadas aqui conforme disponíveis.)

---

## Funcionalidades

- Busca por cidade via Geocoding (Open‑Meteo)
- Previsão e clima atual via Forecast API (Open‑Meteo)
- Geolocalização do navegador
- Fundo animado com nuvens e chuva (apenas CSS)
- Interface em Português
- Testes unitários básicos (configuração com Vitest)

---

## Tratamento de Erros

- Mensagens informativas são exibidas quando a cidade não é encontrada, quando a API falha ou quando o usuário nega permissão de geolocalização.
- Em casos de erro de rede, o app mostra uma mensagem de falha e registra o erro no console para depuração.

---

## Informações da API

- Geocoding: `https://geocoding-api.open-meteo.com/v1/search`
- Forecast: `https://api.open-meteo.com/v1/forecast`

Observações: não é necessária chave de API para estas chamadas.

---

## Melhorias Futuras

- Adicionar salvamento de cidades favoritas (localStorage)
- Melhorar cobertura de testes e mocks das APIs
- Adicionar mais mapas de weathercode e ícones gráficos
- Transições e animações mais ricas na UI

---

## Execução em Desenvolvimento

1. Abra um terminal na raiz do projeto.
2. Rode `npx http-server` (ou similar).
3. Acesse `http://localhost:8080` (ou porta apresentada) no navegador.

---

## Licença / Observações

Projeto de exemplo para fins de aprendizagem. APIs e respostas estão sujeitas a alterações pelo provedor externo (Open‑Meteo).
