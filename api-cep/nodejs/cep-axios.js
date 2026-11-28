// Alternativa com axios. Instale: npm install axios
const axios = require('axios');

const api = axios.create({
  baseURL: process.env.FINDCEP_ENDPOINT ?? 'https://example.api.findcep.com',
  headers: { Referer: process.env.FINDCEP_FID ?? 'E1NHRO71JEONCF' },
  timeout: 10_000,
  validateStatus: (status) => status < 500, // 401 e 404 são tratados abaixo
});

async function buscarCep(cep) {
  const digitos = String(cep).replace(/\D/g, '');
  if (digitos.length !== 8) throw new Error(`CEP ${cep} precisa ter 8 dígitos`);

  for (const rota of [`/v1/cep/${digitos}.json`, `/v1/cep/removido/${digitos}.json`]) {
    const { status, data } = await api.get(rota);
    if (status === 404) continue; // tenta a base de CEPs removidos
    if (status === 401) throw new Error('401: confira o FID enviado no header Referer');
    if (status !== 200) throw new Error(`Erro HTTP ${status}`);
    return data;
  }
  return null;
}

buscarCep('11680-000')
  .then((endereco) => console.log(JSON.stringify(endereco, null, 2)))
  .catch((erro) => console.error(erro.message));
