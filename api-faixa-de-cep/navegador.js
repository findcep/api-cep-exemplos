// API Faixa de CEP (sob consulta) no navegador, com fetch e async/await.
// Não defina o header Referer: o navegador envia o endereço do seu site,
// e a consulta funciona quando esse site está cadastrado na sua conta.
// O ambiente público de desenvolvimento não tem dados desta API e responde 404.

// Em produção, use o ENDPOINT que chega por e-mail.
const ENDPOINT = 'https://example.api.findcep.com';

/** Busca as faixas pelo CEP ({ cep }) ou pelo código IBGE ({ codigoIbge }); null no 404. */
async function faixaDeCep({ cep, codigoIbge }) {
  const rota = cep
    ? `/v1/faixadecep/search/postal_code/${String(cep).replace(/\D/g, '')}`
    : `/v1/faixadecep/search/ibge_code/${codigoIbge}`;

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
faixaDeCep({ cep: '14700-000' })
  .then((faixas) => console.log(faixas ? JSON.stringify(faixas, null, 2) : 'sem dados (404)'))
  .catch((erro) => console.error(erro.message));
