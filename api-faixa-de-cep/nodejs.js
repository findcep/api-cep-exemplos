// API Faixa de CEP (sob consulta) em Node.js 18+ com fetch nativo: nenhuma dependência.
// O ambiente público de desenvolvimento não tem dados desta API e responde 404.
// Rode com: node nodejs.js

// Em produção, use o ENDPOINT e o FID que chegam por e-mail.
const ENDPOINT = process.env.FINDCEP_ENDPOINT ?? 'https://example.api.findcep.com';
const FID = process.env.FINDCEP_FID ?? 'E1NHRO71JEONCF'; // vai no header Referer

/** Busca as faixas pelo CEP ({ cep }) ou pelo código IBGE ({ codigoIbge }); null no 404. */
async function faixaDeCep({ cep, codigoIbge }) {
  const rota = cep
    ? `/v1/faixadecep/search/postal_code/${String(cep).replace(/\D/g, '')}`
    : `/v1/faixadecep/search/ibge_code/${codigoIbge}`;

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
  for (const busca of [{ cep: '14700-000' }, { codigoIbge: '3506102' }]) {
    try {
      const faixas = await faixaDeCep(busca);
      console.log(`${JSON.stringify(busca)}: ${faixas ? JSON.stringify(faixas, null, 2) : 'sem dados (404)'}`);
    } catch (erro) {
      console.error(`${JSON.stringify(busca)}: ${erro.message}`);
    }
  }
}

main();
