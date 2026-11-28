// API CEP Removido em Node.js 18+ com fetch nativo: nenhuma dependência.
// Rode com: node nodejs.js

// Ambiente de desenvolvimento, com amostra de 1% dos dados.
// Em produção, use o ENDPOINT e o FID que chegam por e-mail.
const ENDPOINT = process.env.FINDCEP_ENDPOINT ?? 'https://example.api.findcep.com';
const FID = process.env.FINDCEP_FID ?? 'E1NHRO71JEONCF'; // vai no header Referer

/** Devolve o endereço do CEP removido, ou null se ele não estiver na base de removidos. */
async function buscarCepRemovido(cep) {
  const digitos = String(cep).replace(/\D/g, '');
  if (digitos.length !== 8) throw new Error(`CEP ${cep} precisa ter 8 dígitos`);

  const resposta = await fetch(`${ENDPOINT}/v1/cep/removido/${digitos}.json`, {
    headers: { Referer: FID, Accept: 'application/json' },
    signal: AbortSignal.timeout(10_000), // 10 segundos
  });

  if (resposta.status === 404) return null;
  if (resposta.status === 401) throw new Error('401: confira o FID enviado no header Referer');
  if (!resposta.ok) throw new Error(`Erro HTTP ${resposta.status}`);
  return resposta.json();
}

async function main() {
  // 11680-000 é um CEP removido; 01234-000 ainda existe, então não está entre os removidos.
  for (const cep of ['11680-000', '01234-000']) {
    try {
      const endereco = await buscarCepRemovido(cep);
      console.log(endereco ? JSON.stringify(endereco, null, 2) : `${cep}: não está na base de removidos`);
    } catch (erro) {
      console.error(`${cep}: ${erro.message}`);
    }
  }
}

main();
