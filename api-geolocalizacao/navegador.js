// API Geolocalização no navegador, com fetch e async/await.
// Não defina o header Referer: o navegador envia o endereço do seu site,
// e a consulta funciona quando esse site está cadastrado na sua conta.

// Ambiente de desenvolvimento, com amostra de 1% dos dados.
// Em produção, use o ENDPOINT que chega por e-mail.
const ENDPOINT = 'https://example.api.findcep.com';

/** Devolve { lat, lon } do CEP, ou null se o CEP não existir ou não tiver coordenadas. */
async function geolocalizarCep(cep) {
  const digitos = String(cep).replace(/\D/g, '');
  if (digitos.length !== 8) throw new Error(`CEP ${cep} precisa ter 8 dígitos`);

  const resposta = await fetch(`${ENDPOINT}/v1/geolocation/cep/${digitos}`, {
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(10000), // 10 segundos
  });

  if (resposta.status === 404) return null;
  if (resposta.status === 401) throw new Error('401: cadastre o endereço deste site na sua conta FindCEP');
  if (!resposta.ok) throw new Error(`Erro HTTP ${resposta.status}`);

  const geo = await resposta.json();
  return geo.status ? geo.location : null; // status false: CEP sem coordenadas
}

// Teste no console do navegador:
geolocalizarCep('01234-000')
  .then((local) => console.log(local ? `${local.lat}, ${local.lon}` : 'sem coordenadas'))
  .catch((erro) => console.error(erro.message));
