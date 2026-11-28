// AJAX com XMLHttpRequest puro, sem bibliotecas.
// Não defina o header Referer: o navegador envia o endereço do seu site,
// e a consulta funciona quando esse site está cadastrado na sua conta.

// Ambiente de desenvolvimento, com amostra de 1% dos dados.
// Em produção, use o ENDPOINT que chega por e-mail.
const ENDPOINT = 'https://example.api.findcep.com';

function consultar(rota, callback) {
  const xhr = new XMLHttpRequest();
  xhr.open('GET', ENDPOINT + rota);
  xhr.responseType = 'json';
  xhr.timeout = 10000; // 10 segundos
  xhr.onload = () => callback(xhr.status, xhr.response);
  xhr.onerror = xhr.ontimeout = () => callback(0, null);
  xhr.send();
}

function tratar(status, corpo, callback) {
  if (status === 200) return callback(null, corpo);
  if (status === 404) return callback(new Error('CEP não encontrado'));
  if (status === 401) return callback(new Error('401: cadastre o endereço deste site na sua conta FindCEP'));
  if (status === 0) return callback(new Error('Sem resposta da API. Verifique a conexão.'));
  callback(new Error(`Erro HTTP ${status}`));
}

function buscarCep(cep, callback) {
  const digitos = String(cep).replace(/\D/g, '');
  if (digitos.length !== 8) return callback(new Error('O CEP precisa ter 8 dígitos'));

  consultar(`/v1/cep/${digitos}.json`, (status, endereco) => {
    if (status !== 404) return tratar(status, endereco, callback);
    // 404 na base atual: tenta a base de CEPs removidos
    consultar(`/v1/cep/removido/${digitos}.json`, (statusRemovido, removido) =>
      tratar(statusRemovido, removido, callback)
    );
  });
}

// Teste no console do navegador:
buscarCep('11680-000', (erro, endereco) => {
  if (erro) return console.error(erro.message);
  console.log(JSON.stringify(endereco, null, 2));
});
