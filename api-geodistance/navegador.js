// API GeoDistance no navegador, com fetch e async/await.
// Não defina o header Referer: o navegador envia o endereço do seu site,
// e a consulta funciona quando esse site está cadastrado na sua conta.

// Ambiente de desenvolvimento, com amostra de 1% dos dados.
// Em produção, use o ENDPOINT que chega por e-mail.
const ENDPOINT = 'https://example.api.findcep.com';

// Um ponto é um CEP ('01234-000') ou uma coordenada ({ lat: -22.9068, lon: -43.1729 }).
function trecho(ponto) {
  if (typeof ponto === 'object') return `latlon/${ponto.lat},${ponto.lon}`;
  const digitos = String(ponto).replace(/\D/g, '');
  if (digitos.length !== 8) throw new Error(`CEP ${ponto} precisa ter 8 dígitos`);
  return `cep/${digitos}`;
}

/**
 * Devolve { distance, unit, distance_in_meters, formula } entre origem e destino,
 * com approximate_distance_to_route quando `acrescimo` (percentual) é informado.
 * Devolve null quando um dos CEPs não existe.
 */
async function distancia(origem, destino, acrescimo) {
  // A API tem cep→cep, cep→latlon e latlon→latlon. A distância é a mesma nos
  // dois sentidos, então coordenada→CEP vira CEP→coordenada.
  if (typeof origem === 'object' && typeof destino !== 'object') [origem, destino] = [destino, origem];

  let rota = `/v1/geolocation/distance/from/${trecho(origem)}/to/${trecho(destino)}`;
  if (acrescimo !== undefined) rota += `/approximate/${acrescimo}`;

  const resposta = await fetch(ENDPOINT + rota, {
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(10000), // 10 segundos
  });

  if (resposta.status === 404) return null;
  if (resposta.status === 401) throw new Error('401: cadastre o endereço deste site na sua conta FindCEP');
  if (!resposta.ok) throw new Error(`Erro HTTP ${resposta.status}`);
  return resposta.json();
}

// Teste no console do navegador:
distancia('01234-000', '05632-020', 35)
  .then((d) => console.log(d ? `${d.distance} ${d.unit} (rota estimada: ${d.approximate_distance_to_route} ${d.unit})` : 'CEP não encontrado'))
  .catch((erro) => console.error(erro.message));
