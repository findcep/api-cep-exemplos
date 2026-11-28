// API Endereço no navegador, com fetch e async/await.
// Não defina o header Referer: o navegador envia o endereço do seu site,
// e a consulta funciona quando esse site está cadastrado na sua conta.

// Ambiente de desenvolvimento, com amostra de 1% dos dados.
// Em produção, use o ENDPOINT que chega por e-mail.
const ENDPOINT = 'https://example.api.findcep.com';

/** Devolve { total, enderecos } para o termo de busca (rua, bairro, cidade). */
async function pesquisarEndereco(termo, { from = 0, size = 10 } = {}) {
  const resposta = await fetch(`${ENDPOINT}/v1/endereco/pesquisa`, {
    method: 'POST',
    headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    body: JSON.stringify({ id: 'pesquisa_endereco', params: { from, size, query_string: termo } }),
    signal: AbortSignal.timeout(10000), // 10 segundos
  });

  if (resposta.status === 401) throw new Error('401: cadastre o endereço deste site na sua conta FindCEP');
  if (!resposta.ok) throw new Error(`Erro HTTP ${resposta.status}`);

  const { hits } = await resposta.json();
  return {
    total: hits.total?.value ?? 0,
    enderecos: (hits.hits ?? []).map((hit) => hit._source), // sem resultado, a API não manda hits.hits
  };
}

// Teste no console do navegador:
pesquisarEndereco('avenida pacaembu', { size: 5 })
  .then(({ total, enderecos }) => {
    console.log(`${total} resultados`);
    for (const e of enderecos) console.log(e.cep, e.endereco);
  })
  .catch((erro) => console.error(erro.message));
