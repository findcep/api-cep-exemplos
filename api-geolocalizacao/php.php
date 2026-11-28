<?php
// API Geolocalização em PHP com a extensão cURL, sem Composer. Rode com: php php.php

// Ambiente de desenvolvimento, com amostra de 1% dos dados.
// Em produção, use o ENDPOINT e o FID que chegam por e-mail.
$endpoint = getenv('FINDCEP_ENDPOINT') ?: 'https://example.api.findcep.com';
$fid = getenv('FINDCEP_FID') ?: 'E1NHRO71JEONCF'; // vai no header Referer

/** Devolve ['lat' => ..., 'lon' => ...], ou null se o CEP não existir ou não tiver coordenadas. */
function geolocalizarCep(string $endpoint, string $fid, string $cep): ?array
{
    $digitos = preg_replace('/\D/', '', $cep);
    if (strlen($digitos) !== 8) {
        throw new InvalidArgumentException("CEP $cep precisa ter 8 dígitos");
    }

    $curl = curl_init("$endpoint/v1/geolocation/cep/$digitos");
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

    $geo = json_decode($corpo, true, 512, JSON_THROW_ON_ERROR);
    return $geo['status'] ? $geo['location'] : null; // status false: CEP sem coordenadas
}

foreach (['01234-000', '00000-000'] as $cep) {
    try {
        $local = geolocalizarCep($endpoint, $fid, $cep);
        echo $local ? "$cep: {$local['lat']}, {$local['lon']}" : "$cep: não encontrado", PHP_EOL;
    } catch (RuntimeException | InvalidArgumentException $erro) {
        echo "$cep: {$erro->getMessage()}", PHP_EOL;
    }
}
