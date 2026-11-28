// Node.js 18+ com fetch nativo: nenhuma dependência. Rode com: node cep.js

// Ambiente de desenvolvimento, com amostra de 1% dos dados.
// Em produção, use o ENDPOINT e o FID que chegam por e-mail.
const ENDPOINT = process.env.FINDCEP_ENDPOINT ?? 'https://example.api.findcep.com';
const FID = process.env.FINDCEP_FID ?? 'E1NHRO71JEONCF'; // vai no header Referer

/** Devolve o endereço do CEP, ou null se ele não existir nem entre os removidos. */
async function buscarCep(cep) {
  const digitos = String(cep).replace(/\D/g, '');
  if (digitos.length !== 8) throw new Error(`CEP ${cep} precisa ter 8 dígitos`);

  const rotas = [`/v1/cep/${digitos}.json`, `/v1/cep/removido/${digitos}.json`];
  for (const rota of rotas) {
    const resposta = await fetch(ENDPOINT + rota, {
      headers: { Referer: FID, Accept: 'application/json' },
      signal: AbortSignal.timeout(10_000), // 10 segundos
    });

    if (resposta.status === 404) continue; // tenta a base de CEPs removidos
    if (resposta.status === 401) throw new Error('401: confira o FID enviado no header Referer');
    if (!resposta.ok) throw new Error(`Erro HTTP ${resposta.status}`);

    const endereco = await resposta.json();
    return { ...endereco, removido: rota.includes('/removido/') }; // removido: campo do exemplo
  }
  return null;
}

async function main() {
  for (const cep of ['01234-000', '11680-000', '00000-000']) {
    try {
      const endereco = await buscarCep(cep);
      console.log(endereco ? JSON.stringify(endereco, null, 2) : `${cep}: não encontrado`);
    } catch (erro) {
      console.error(`${cep}: ${erro.message}`);
    }
  }
}

main();
