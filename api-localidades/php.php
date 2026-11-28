<?php
// API Localidades em PHP com a extensão cURL, sem Composer. Rode com: php php.php

// Ambiente de desenvolvimento, com amostra de 1% dos dados.
// Em produção, use o ENDPOINT e o FID que chegam por e-mail.
$endpoint = getenv('FINDCEP_ENDPOINT') ?: 'https://example.api.findcep.com';
$fid = getenv('FINDCEP_FID') ?: 'E1NHRO71JEONCF'; // vai no header Referer

/** GET em /v1/localidades/...; devolve o JSON decodificado, ou null no 404. */
function localidades(string $endpoint, string $fid, string $caminho): ?array
{
    $curl = curl_init("$endpoint/v1/localidades$caminho");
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

$json = fn ($dado) => json_encode($dado, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);

$estados = localidades($endpoint, $fid, '/estados');
echo count($estados), ' estados; o primeiro: ', $json($estados[0]), PHP_EOL;

$cidades = localidades($endpoint, $fid, '/estado/sp/cidades');
echo 'SP: ', count($cidades), ' cidades na amostra; a primeira: ', $json($cidades[0]), PHP_EOL;

// A cidade pode ser indicada pela url_key (UF + nome normalizado) ou pelo hash_key.
$bebedouro = localidades($endpoint, $fid, '/estado/sp/cidade/bebedouro/ibge');
echo 'código IBGE: ', $json($bebedouro), PHP_EOL;

$bairros = localidades($endpoint, $fid, "/cidade/{$bebedouro['hash_key']}/bairros")['bairros'];
echo count($bairros), ' bairros; os primeiros: ', implode(', ', array_slice($bairros, 0, 5)), PHP_EOL;

echo 'município: ', $json(localidades($endpoint, $fid, "/codigo/{$bebedouro['codigo_ibge']}/municipio")), PHP_EOL;
echo 'distritos: ', $json(localidades($endpoint, $fid, "/codigo/{$bebedouro['codigo_ibge']}/distritos")), PHP_EOL;
