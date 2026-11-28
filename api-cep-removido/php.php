<?php
// API CEP Removido em PHP com a extensão cURL, sem Composer. Rode com: php php.php

// Ambiente de desenvolvimento, com amostra de 1% dos dados.
// Em produção, use o ENDPOINT e o FID que chegam por e-mail.
$endpoint = getenv('FINDCEP_ENDPOINT') ?: 'https://example.api.findcep.com';
$fid = getenv('FINDCEP_FID') ?: 'E1NHRO71JEONCF'; // vai no header Referer

/** Devolve o endereço do CEP removido, ou null se ele não estiver na base de removidos. */
function buscarCepRemovido(string $endpoint, string $fid, string $cep): ?array
{
    $digitos = preg_replace('/\D/', '', $cep);
    if (strlen($digitos) !== 8) {
        throw new InvalidArgumentException("CEP $cep precisa ter 8 dígitos");
    }

    $curl = curl_init("$endpoint/v1/cep/removido/$digitos.json");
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

foreach (['11680-000', '01234-000'] as $cep) {
    try {
        $endereco = buscarCepRemovido($endpoint, $fid, $cep);
        echo $endereco
            ? json_encode($endereco, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE)
            : "$cep: não está na base de removidos", PHP_EOL;
    } catch (RuntimeException | InvalidArgumentException $erro) {
        echo "$cep: {$erro->getMessage()}", PHP_EOL;
    }
}
