<?php
// API Endereço em PHP com a extensão cURL, sem Composer. Rode com: php php.php ["termo de busca"]

// Ambiente de desenvolvimento, com amostra de 1% dos dados.
// Em produção, use o ENDPOINT e o FID que chegam por e-mail.
$endpoint = getenv('FINDCEP_ENDPOINT') ?: 'https://example.api.findcep.com';
$fid = getenv('FINDCEP_FID') ?: 'E1NHRO71JEONCF'; // vai no header Referer

/** Devolve [total, enderecos] para o termo de busca. */
function pesquisarEndereco(string $endpoint, string $fid, string $termo, int $from = 0, int $size = 10): array
{
    $corpoRequisicao = json_encode([
        'id' => 'pesquisa_endereco',
        'params' => ['from' => $from, 'size' => $size, 'query_string' => $termo],
    ]);

    $curl = curl_init("$endpoint/v1/endereco/pesquisa");
    curl_setopt_array($curl, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_POST => true,
        CURLOPT_POSTFIELDS => $corpoRequisicao,
        CURLOPT_CONNECTTIMEOUT => 3,
        CURLOPT_TIMEOUT => 10,
        CURLOPT_HTTPHEADER => ["Referer: $fid", 'Accept: application/json', 'Content-Type: application/json'],
    ]);
    $corpo = curl_exec($curl);
    if ($corpo === false) {
        throw new RuntimeException('Erro de rede: ' . curl_error($curl));
    }
    $status = curl_getinfo($curl, CURLINFO_RESPONSE_CODE);
    curl_close($curl);

    if ($status === 401) {
        throw new RuntimeException('401: confira o FID enviado no header Referer');
    }
    if ($status !== 200) {
        throw new RuntimeException("Erro HTTP $status");
    }

    $hits = json_decode($corpo, true, 512, JSON_THROW_ON_ERROR)['hits'];
    $total = $hits['total']['value'] ?? 0;
    // sem resultado, a API não manda hits.hits
    return [$total, array_column($hits['hits'] ?? [], '_source')];
}

$termo = $argv[1] ?? 'avenida pacaembu';
try {
    [$total, $enderecos] = pesquisarEndereco($endpoint, $fid, $termo, 0, 5);
    echo "$termo: $total resultados", PHP_EOL;
    foreach ($enderecos as $e) {
        echo "{$e['cep']}  {$e['endereco']}", PHP_EOL;
    }
} catch (RuntimeException $erro) {
    echo "$termo: {$erro->getMessage()}", PHP_EOL;
}
