// API Localidades no navegador, com fetch e async/await.
// Não defina o header Referer: o navegador envia o endereço do seu site,
// e a consulta funciona quando esse site está cadastrado na sua conta.

// Ambiente de desenvolvimento, com amostra de 1% dos dados.
// Em produção, use o ENDPOINT que chega por e-mail.
const ENDPOINT = 'https://example.api.findcep.com';

/** GET em /v1/localidades/...; devolve o JSON, ou null no 404. */
async function localidades(caminho) {
  const resposta = await fetch(`${ENDPOINT}/v1/localidades${caminho}`, {
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(10000), // 10 segundos
  });

  if (resposta.status === 404) return null;
  if (resposta.status === 401) throw new Error('401: cadastre o endereço deste site na sua conta FindCEP');
  if (!resposta.ok) throw new Error(`Erro HTTP ${resposta.status}`);
  return resposta.json();
}

// Exemplo: preenche um <select> de UF e, ao escolher, o de cidades.
// <select id="uf"></select> <select id="cidade"></select>
async function montarSelects() {
  const uf = document.querySelector('#uf');
  const cidade = document.querySelector('#cidade');

  const estados = await localidades('/estados');
  uf.innerHTML = '<option value="">UF</option>' +
    estados.map((e) => `<option value="${e.sigla}">${e.nome}</option>`).join('');

  uf.addEventListener('change', async () => {
    cidade.innerHTML = '';
    if (!uf.value) return;
    const cidades = (await localidades(`/estado/${uf.value.toLowerCase()}/cidades`)) ?? [];
    cidade.innerHTML = cidades.map((c) => `<option value="${c.url_key}">${c.nome}</option>`).join('');
  });
}

// Na sua página: montarSelects();

// Teste no console do navegador:
localidades('/estado/sp/cidade/bebedouro/ibge')
  .then((cidade) => console.log(JSON.stringify(cidade, null, 2)))
  .catch((erro) => console.error(erro.message));
