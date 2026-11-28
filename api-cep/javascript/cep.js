// JavaScript no navegador, com fetch e async/await.
// Não defina o header Referer: o navegador envia o endereço do seu site,
// e a consulta funciona quando esse site está cadastrado na sua conta.

// Ambiente de desenvolvimento, com amostra de 1% dos dados.
// Em produção, use o ENDPOINT que chega por e-mail.
const ENDPOINT = 'https://example.api.findcep.com';

/** Devolve o endereço do CEP, ou null se ele não existir nem entre os removidos. */
async function buscarCep(cep) {
  const digitos = String(cep).replace(/\D/g, '');
  if (digitos.length !== 8) throw new Error(`CEP ${cep} precisa ter 8 dígitos`);

  const rotas = [`/v1/cep/${digitos}.json`, `/v1/cep/removido/${digitos}.json`];
  for (const rota of rotas) {
    const resposta = await fetch(ENDPOINT + rota, {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(10000), // 10 segundos
    });

    if (resposta.status === 404) continue; // tenta a base de CEPs removidos
    if (resposta.status === 401) throw new Error('401: cadastre o endereço deste site na sua conta FindCEP');
    if (!resposta.ok) throw new Error(`Erro HTTP ${resposta.status}`);

    const endereco = await resposta.json();
    return { ...endereco, removido: rota.includes('/removido/') }; // removido: campo do exemplo
  }
  return null;
}

// Teste no console do navegador:
buscarCep('01234-000')
  .then((endereco) => console.log(JSON.stringify(endereco, null, 2)))
  .catch((erro) => console.error(erro.message));
