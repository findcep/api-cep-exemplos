// API GeoDistance em Node.js 18+ com fetch nativo: nenhuma dependência.
// Rode com: node nodejs.js

// Ambiente de desenvolvimento, com amostra de 1% dos dados.
// Em produção, use o ENDPOINT e o FID que chegam por e-mail.
const ENDPOINT = process.env.FINDCEP_ENDPOINT ?? 'https://example.api.findcep.com';
const FID = process.env.FINDCEP_FID ?? 'E1NHRO71JEONCF'; // vai no header Referer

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
    headers: { Referer: FID, Accept: 'application/json' },
    signal: AbortSignal.timeout(10_000), // 10 segundos
  });

  if (resposta.status === 404) return null;
  if (resposta.status === 401) throw new Error('401: confira o FID enviado no header Referer');
  if (!resposta.ok) throw new Error(`Erro HTTP ${resposta.status}`);
  return resposta.json();
}

async function main() {
  const rio = { lat: -22.9068, lon: -43.1729 };
  const casos = [
    ['CEP até CEP', '01234-000', '05632-020'],
    ['CEP até coordenada', '01234-000', rio],
    ['coordenada até coordenada', { lat: -23.5502909, lon: -46.6341887 }, rio],
    ['CEP até CEP, +35% para simular rota', '01234-000', '05632-020', 35],
  ];
  for (const [nome, origem, destino, acrescimo] of casos) {
    try {
      const d = await distancia(origem, destino, acrescimo);
      console.log(`${nome}: ${d ? JSON.stringify(d) : 'CEP não encontrado'}`);
    } catch (erro) {
      console.error(`${nome}: ${erro.message}`);
    }
  }
}

main();
