// API Endereço em Node.js 18+ com fetch nativo: nenhuma dependência.
// Rode com: node nodejs.js ["termo de busca"]

// Ambiente de desenvolvimento, com amostra de 1% dos dados.
// Em produção, use o ENDPOINT e o FID que chegam por e-mail.
const ENDPOINT = process.env.FINDCEP_ENDPOINT ?? 'https://example.api.findcep.com';
const FID = process.env.FINDCEP_FID ?? 'E1NHRO71JEONCF'; // vai no header Referer

/** Devolve { total, enderecos } para o termo de busca (rua, bairro, cidade). */
async function pesquisarEndereco(termo, { from = 0, size = 10 } = {}) {
  const resposta = await fetch(`${ENDPOINT}/v1/endereco/pesquisa`, {
    method: 'POST',
    headers: { Referer: FID, Accept: 'application/json', 'Content-Type': 'application/json' },
    body: JSON.stringify({ id: 'pesquisa_endereco', params: { from, size, query_string: termo } }),
    signal: AbortSignal.timeout(10_000), // 10 segundos
  });

  if (resposta.status === 401) throw new Error('401: confira o FID enviado no header Referer');
  if (!resposta.ok) throw new Error(`Erro HTTP ${resposta.status}`);

  const { hits } = await resposta.json();
  return {
    total: hits.total?.value ?? 0,
    enderecos: (hits.hits ?? []).map((hit) => hit._source), // sem resultado, a API não manda hits.hits
  };
}

async function main() {
  const termo = process.argv[2] ?? 'avenida pacaembu';
  try {
    const { total, enderecos } = await pesquisarEndereco(termo, { size: 5 });
    console.log(`${termo}: ${total} resultados`);
    for (const e of enderecos) console.log(`${e.cep}  ${e.endereco}`);
  } catch (erro) {
    console.error(`${termo}: ${erro.message}`);
  }
}

main();
