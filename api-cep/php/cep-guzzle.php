<?php
// PHP 8 com Guzzle 7. Instale: composer require guzzlehttp/guzzle
require __DIR__ . '/vendor/autoload.php';

use GuzzleHttp\Client;
use GuzzleHttp\Exception\GuzzleException;

// Ambiente de desenvolvimento, com amostra de 1% dos dados.
// Em produção, use o ENDPOINT e o FID que chegam por e-mail.
$endpoint = getenv('FINDCEP_ENDPOINT') ?: 'https://example.api.findcep.com';
$fid = getenv('FINDCEP_FID') ?: 'E1NHRO71JEONCF'; // vai no header Referer

$client = new Client([
    'base_uri' => $endpoint,
    'connect_timeout' => 3,
    'timeout' => 10,
    'http_errors' => false, // o status é tratado em buscarCep()
    'headers' => ['Referer' => $fid, 'Accept' => 'application/json'],
]);

/** Devolve o endereço do CEP, ou null se ele não existir nem entre os removidos. */
function buscarCep(Client $client, string $cep): ?array
{
    $digitos = preg_replace('/\D/', '', $cep);
    if (strlen($digitos) !== 8) {
        throw new InvalidArgumentException("CEP $cep precisa ter 8 dígitos");
    }

    foreach (["/v1/cep/$digitos.json", "/v1/cep/removido/$digitos.json"] as $rota) {
        $resposta = $client->get($rota);
        $status = $resposta->getStatusCode();

        if ($status === 404) {
            continue; // tenta a base de CEPs removidos
        }
        if ($status === 401) {
            throw new RuntimeException('401: confira o FID enviado no header Referer');
        }
        if ($status !== 200) {
            throw new RuntimeException("Erro HTTP $status");
        }

        $endereco = json_decode((string) $resposta->getBody(), true, 512, JSON_THROW_ON_ERROR);
        $endereco['removido'] = str_contains($rota, '/removido/'); // campo do exemplo
        return $endereco;
    }
    return null;
}

foreach (['01234-000', '11680-000', '00000-000'] as $cep) {
    try {
        $endereco = buscarCep($client, $cep);
        echo $endereco
            ? json_encode($endereco, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE)
            : "$cep: não encontrado", PHP_EOL;
    } catch (GuzzleException | RuntimeException | InvalidArgumentException $erro) {
        echo "$cep: {$erro->getMessage()}", PHP_EOL;
    }
}
