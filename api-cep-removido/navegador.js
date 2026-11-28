// API CEP Removido no navegador, com fetch e async/await.
// Não defina o header Referer: o navegador envia o endereço do seu site,
// e a consulta funciona quando esse site está cadastrado na sua conta.

// Ambiente de desenvolvimento, com amostra de 1% dos dados.
// Em produção, use o ENDPOINT que chega por e-mail.
const ENDPOINT = 'https://example.api.findcep.com';

/** Devolve o endereço do CEP removido, ou null se ele não estiver na base de removidos. */
async function buscarCepRemovido(cep) {
  const digitos = String(cep).replace(/\D/g, '');
  if (digitos.length !== 8) throw new Error(`CEP ${cep} precisa ter 8 dígitos`);

  const resposta = await fetch(`${ENDPOINT}/v1/cep/removido/${digitos}.json`, {
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(10000), // 10 segundos
  });

  if (resposta.status === 404) return null;
  if (resposta.status === 401) throw new Error('401: cadastre o endereço deste site na sua conta FindCEP');
  if (!resposta.ok) throw new Error(`Erro HTTP ${resposta.status}`);
  return resposta.json();
}

// Teste no console do navegador:
buscarCepRemovido('11680-000')
  .then((endereco) => console.log(endereco ? JSON.stringify(endereco, null, 2) : 'não encontrado'))
  .catch((erro) => console.error(erro.message));
