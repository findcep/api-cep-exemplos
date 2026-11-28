<?php
// Laravel 9+: rota que consulta a FindCEP pelo seu back-end (routes/api.php).
// O cliente HTTP já vem com o framework. No .env:
//   FINDCEP_ENDPOINT=https://example.api.findcep.com
//   FINDCEP_FID=E1NHRO71JEONCF
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Route;

Route::get('/cep/{cep}', function (string $cep) {
    $digitos = preg_replace('/\D/', '', $cep);
    abort_if(strlen($digitos) !== 8, 400, 'O CEP precisa ter 8 dígitos.');

    $findcep = Http::baseUrl(env('FINDCEP_ENDPOINT', 'https://example.api.findcep.com'))
        ->withHeaders(['Referer' => env('FINDCEP_FID', 'E1NHRO71JEONCF')])
        ->acceptJson()
        ->connectTimeout(3)
        ->timeout(10);

    foreach (["/v1/cep/{$digitos}.json", "/v1/cep/removido/{$digitos}.json"] as $rota) {
        $resposta = $findcep->get($rota);
        if ($resposta->notFound()) {
            continue; // tenta a base de CEPs removidos
        }
        abort_if($resposta->status() === 401, 502, 'FID inválido no header Referer.');
        $resposta->throw(); // outros erros viram exceção

        return $resposta->json() + ['removido' => str_contains($rota, '/removido/')];
    }

    abort(404, 'CEP não encontrado.');
});
