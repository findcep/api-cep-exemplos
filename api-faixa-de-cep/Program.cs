// API Faixa de CEP (sob consulta) em C# (.NET 6+) com HttpClient: nenhum pacote extra.
// O ambiente público de desenvolvimento não tem dados desta API e responde 404.
// Crie com "dotnet new console" e cole no Program.cs.
using System.Net;

// Em produção, use o ENDPOINT e o FID que chegam por e-mail.
var endpoint = Environment.GetEnvironmentVariable("FINDCEP_ENDPOINT") ?? "https://example.api.findcep.com";
var fid = Environment.GetEnvironmentVariable("FINDCEP_FID") ?? "E1NHRO71JEONCF"; // vai no header Referer

using var http = new HttpClient { BaseAddress = new Uri(endpoint), Timeout = TimeSpan.FromSeconds(10) };
http.DefaultRequestHeaders.TryAddWithoutValidation("Referer", fid);
http.DefaultRequestHeaders.TryAddWithoutValidation("Accept", "application/json");

var rotas = new[]
{
    "/v1/faixadecep/search/postal_code/14700000", // pelo CEP
    "/v1/faixadecep/search/ibge_code/3506102",    // pelo código IBGE
};

foreach (var rota in rotas)
{
    using var resposta = await http.GetAsync(rota);
    if (resposta.StatusCode == HttpStatusCode.NotFound)
    {
        Console.WriteLine($"{rota}: sem dados (404)");
        continue;
    }
    if (resposta.StatusCode == HttpStatusCode.Unauthorized)
        throw new UnauthorizedAccessException("401: confira o FID enviado no header Referer");
    resposta.EnsureSuccessStatusCode();
    Console.WriteLine($"{rota}: {await resposta.Content.ReadAsStringAsync()}");
}
