// API Localidades em Node.js 18+ com fetch nativo: nenhuma dependência.
// Rode com: node nodejs.js

// Ambiente de desenvolvimento, com amostra de 1% dos dados.
// Em produção, use o ENDPOINT e o FID que chegam por e-mail.
const ENDPOINT = process.env.FINDCEP_ENDPOINT ?? 'https://example.api.findcep.com';
const FID = process.env.FINDCEP_FID ?? 'E1NHRO71JEONCF'; // vai no header Referer

/** GET em /v1/localidades/...; devolve o JSON, ou null no 404. */
async function localidades(caminho) {
  const resposta = await fetch(`${ENDPOINT}/v1/localidades${caminho}`, {
    headers: { Referer: FID, Accept: 'application/json' },
    signal: AbortSignal.timeout(10_000), // 10 segundos
  });

  if (resposta.status === 404) return null;
  if (resposta.status === 401) throw new Error('401: confira o FID enviado no header Referer');
  if (!resposta.ok) throw new Error(`Erro HTTP ${resposta.status}`);
  return resposta.json();
}

async function main() {
  const estados = await localidades('/estados');
  console.log(`${estados.length} estados; o primeiro: ${JSON.stringify(estados[0])}`);

  const cidades = await localidades('/estado/sp/cidades');
  console.log(`SP: ${cidades.length} cidades na amostra; a primeira: ${JSON.stringify(cidades[0])}`);

  // A cidade pode ser indicada pela url_key (UF + nome normalizado) ou pelo hash_key.
  const bebedouro = await localidades('/estado/sp/cidade/bebedouro/ibge');
  console.log('código IBGE:', JSON.stringify(bebedouro));

  const { bairros } = await localidades(`/cidade/${bebedouro.hash_key}/bairros`);
  console.log(`${bairros.length} bairros; os primeiros: ${bairros.slice(0, 5).join(', ')}`);

  console.log('município:', JSON.stringify(await localidades(`/codigo/${bebedouro.codigo_ibge}/municipio`)));
  console.log('distritos:', JSON.stringify(await localidades(`/codigo/${bebedouro.codigo_ibge}/distritos`)));
}

main().catch((erro) => console.error(erro.message));
