<?php
// API GeoDistance em PHP com a extensão cURL, sem Composer. Rode com: php php.php

// Ambiente de desenvolvimento, com amostra de 1% dos dados.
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
        return null; // um dos CEPs não existe
    }
    if ($status === 401) {
        throw new RuntimeException('401: confira o FID enviado no header Referer');
    }
    if ($status !== 200) {
        throw new RuntimeException("Erro HTTP $status");
    }
    return json_decode($corpo, true, 512, JSON_THROW_ON_ERROR);
}

$base = "$endpoint/v1/geolocation/distance";
$casos = [
    'CEP até CEP' => "$base/from/cep/01234000/to/cep/05632020",
    'CEP até coordenada' => "$base/from/cep/01234000/to/latlon/-22.9068,-43.1729",
    'coordenada até coordenada' => "$base/from/latlon/-23.5502909,-46.6341887/to/latlon/-22.9068,-43.1729",
    // /approximate/{percentual}: acrescenta 35% à distância para simular uma rota
    'CEP até CEP, +35% para simular rota' => "$base/from/cep/01234000/to/cep/05632020/approximate/35",
];

foreach ($casos as $nome => $url) {
    try {
        $d = consultar($url, $fid);
        echo "$nome: ", $d ? json_encode($d) : 'CEP não encontrado', PHP_EOL;
    } catch (RuntimeException $erro) {
        echo "$nome: {$erro->getMessage()}", PHP_EOL;
    }
}
