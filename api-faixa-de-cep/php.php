<?php
// API Faixa de CEP (sob consulta) em PHP com a extensão cURL, sem Composer.
// O ambiente público de desenvolvimento não tem dados desta API e responde 404.
// Rode com: php php.php

// Em produção, use o ENDPOINT e o FID que chegam por e-mail.
$endpoint = getenv('FINDCEP_ENDPOINT') ?: 'https://example.api.findcep.com';
$fid = getenv('FINDCEP_FID') ?: 'E1NHRO71JEONCF'; // vai no header Referer

/** Faz o GET e devolve o JSON decodificado, ou null no 404. */
function consultar(string $url, string $fid): ?array
{
    $curl = curl_init($url);
    curl_setopt_array($curl, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_CONNECTTIMEOUT => 3,
        CURLOPT_TIMEOUT => 10,
        CURLOPT_HTTPHEADER => ["Referer: $fid", 'Accept: application/json'],
    ]);
    $corpo = curl_exec($curl);
    if ($corpo === false) {
        throw new RuntimeException('Erro de rede: ' . curl_error($curl));
    }
    $status = curl_getinfo($curl, CURLINFO_RESPONSE_CODE);
    curl_close($curl);

    if ($status === 404) {
        return null;
    }
    if ($status === 401) {
        throw new RuntimeException('401: confira o FID enviado no header Referer');
    }
    if ($status !== 200) {
        throw new RuntimeException("Erro HTTP $status");
    }
    return json_decode($corpo, true, 512, JSON_THROW_ON_ERROR);
}

$buscas = [
    'pelo CEP 14700-000' => "$endpoint/v1/faixadecep/search/postal_code/14700000",
    'pelo código IBGE 3506102' => "$endpoint/v1/faixadecep/search/ibge_code/3506102",
];
foreach ($buscas as $nome => $url) {
    try {
        $faixas = consultar($url, $fid);
        echo "$nome: ", $faixas ? json_encode($faixas, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE) : 'sem dados (404)', PHP_EOL;
    } catch (RuntimeException $erro) {
        echo "$nome: {$erro->getMessage()}", PHP_EOL;
    }
}
