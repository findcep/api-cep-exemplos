// API Geolocalização em Node.js 18+ com fetch nativo: nenhuma dependência.
// Rode com: node nodejs.js

// Ambiente de desenvolvimento, com amostra de 1% dos dados.
// Em produção, use o ENDPOINT e o FID que chegam por e-mail.
const ENDPOINT = process.env.FINDCEP_ENDPOINT ?? 'https://example.api.findcep.com';
const FID = process.env.FINDCEP_FID ?? 'E1NHRO71JEONCF'; // vai no header Referer

/** Devolve { lat, lon } do CEP, ou null se o CEP não existir ou não tiver coordenadas. */
async function geolocalizarCep(cep) {
  const digitos = String(cep).replace(/\D/g, '');
  if (digitos.length !== 8) throw new Error(`CEP ${cep} precisa ter 8 dígitos`);

  const resposta = await fetch(`${ENDPOINT}/v1/geolocation/cep/${digitos}`, {
    headers: { Referer: FID, Accept: 'application/json' },
    signal: AbortSignal.timeout(10_000), // 10 segundos
  });

  if (resposta.status === 404) return null;
  if (resposta.status === 401) throw new Error('401: confira o FID enviado no header Referer');
  if (!resposta.ok) throw new Error(`Erro HTTP ${resposta.status}`);

  const geo = await resposta.json();
  return geo.status ? geo.location : null; // status false: CEP sem coordenadas
}

async function main() {
  for (const cep of ['01234-000', '00000-000']) {
    try {
      const local = await geolocalizarCep(cep);
      console.log(local ? `${cep}: ${local.lat}, ${local.lon}` : `${cep}: não encontrado`);
    } catch (erro) {
      console.error(`${cep}: ${erro.message}`);
    }
  }
}

main();
