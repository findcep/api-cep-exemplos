<?php
// Sem Composer: extensão cURL, que já vem na maioria das instalações do PHP.
$endpoint = getenv('FINDCEP_ENDPOINT') ?: 'https://example.api.findcep.com';
$fid = getenv('FINDCEP_FID') ?: 'E1NHRO71JEONCF';

function consultar(string $url, string $fid): array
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
    return [$status, $corpo];
}

$cep = preg_replace('/\D/', '', '11680-000');
$resultado = null;
foreach (["/v1/cep/$cep.json", "/v1/cep/removido/$cep.json"] as $rota) {
    [$status, $corpo] = consultar($endpoint . $rota, $fid);
    if ($status === 404) {
        continue; // tenta a base de CEPs removidos
    }
    if ($status === 401) {
        exit("401: confira o FID enviado no header Referer" . PHP_EOL);
    }
    $resultado = json_decode($corpo, true);
    break;
}

var_dump($resultado); // null quando o CEP não existe
