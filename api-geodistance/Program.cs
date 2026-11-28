// API GeoDistance em C# (.NET 6+) com HttpClient: nenhum pacote extra.
// Crie com "dotnet new console" e cole no Program.cs.
using System.Net;

// Ambiente de desenvolvimento, com amostra de 1% dos dados.
// Em produção, use o ENDPOINT e o FID que chegam por e-mail.
var endpoint = Environment.GetEnvironmentVariable("FINDCEP_ENDPOINT") ?? "https://example.api.findcep.com";
var fid = Environment.GetEnvironmentVariable("FINDCEP_FID") ?? "E1NHRO71JEONCF"; // vai no header Referer

using var http = new HttpClient { BaseAddress = new Uri(endpoint), Timeout = TimeSpan.FromSeconds(10) };
http.DefaultRequestHeaders.TryAddWithoutValidation("Referer", fid);
http.DefaultRequestHeaders.TryAddWithoutValidation("Accept", "application/json");

const string Base = "/v1/geolocation/distance";
var casos = new (string Nome, string Rota)[]
{
    ("CEP até CEP", $"{Base}/from/cep/01234000/to/cep/05632020"),
    ("CEP até coordenada", $"{Base}/from/cep/01234000/to/latlon/-22.9068,-43.1729"),
    ("coordenada até coordenada", $"{Base}/from/latlon/-23.5502909,-46.6341887/to/latlon/-22.9068,-43.1729"),
    // /approximate/{percentual}: acrescenta 35% à distância para simular uma rota
    ("CEP até CEP, +35% para simular rota", $"{Base}/from/cep/01234000/to/cep/05632020/approximate/35"),
};

foreach (var (nome, rota) in casos)
{
    using var resposta = await http.GetAsync(rota);
    if (resposta.StatusCode == HttpStatusCode.NotFound)
    {
        Console.WriteLine($"{nome}: CEP não encontrado");
        continue;
    }
    if (resposta.StatusCode == HttpStatusCode.Unauthorized)
        throw new UnauthorizedAccessException("401: confira o FID enviado no header Referer");
    resposta.EnsureSuccessStatusCode();
    Console.WriteLine($"{nome}: {await resposta.Content.ReadAsStringAsync()}");
}
