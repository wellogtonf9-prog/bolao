// netlify/functions/football-proxy.js
// Proxy servidor para contornar o bloqueio de CORS do football-data.org
// Este arquivo deve ficar em: netlify/functions/football-proxy.js

exports.handler = async (event) => {
  // Pega os parâmetros da query string
  const { stage, status } = event.queryStringParameters || {};

  // Pega a API key do header enviado pelo frontend
  const apiKey = event.headers['x-auth-token'] || event.headers['X-Auth-Token'];

  if (!apiKey) {
    return {
      statusCode: 400,
      body: JSON.stringify({ error: 'API Key não fornecida.' }),
    };
  }

  // Monta a URL da API
  let url = `https://api.football-data.org/v4/competitions/WC/matches`;
  const params = new URLSearchParams();
  if (stage)  params.append('stage', stage);
  if (status) params.append('status', status);
  if ([...params].length > 0) url += `?${params.toString()}`;

  try {
    const response = await fetch(url, {
      headers: {
        'X-Auth-Token': apiKey,
        'Content-Type': 'application/json',
      },
    });

    const data = await response.json();

    return {
      statusCode: response.status,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*', // Permite o Netlify responder ao browser
      },
      body: JSON.stringify(data),
    };
  } catch (err) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: `Erro no proxy: ${err.message}` }),
    };
  }
};