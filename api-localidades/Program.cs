// API Localidades em C# (.NET 6+) com HttpClient e System.Text.Json: nenhum pacote extra.
// Crie com "dotnet new console" e cole no Program.cs.
using System.Net;
using System.Net.Http.Json;
using System.Text.Json;

// Ambiente de desenvolvimento, com amostra de 1% dos dados.
// Em produção, use o ENDPOINT e o FID que chegam por e-mail.
var endpoint = Environment.GetEnvironmentVariable("FINDCEP_ENDPOINT") ?? "https://example.api.findcep.com";
var fid = Environment.GetEnvironmentVariable("FINDCEP_FID") ?? "E1NHRO71JEONCF"; // vai no header Referer

using var http = new HttpClient { BaseAddress = new Uri(endpoint), Timeout = TimeSpan.FromSeconds(10) };
http.DefaultRequestHeaders.TryAddWithoutValidation("Referer", fid);
http.DefaultRequestHeaders.TryAddWithoutValidation("Accept", "application/json");

var estados = await Localidades(http, "/estados");
Console.WriteLine($"{estados?.GetArrayLength()} estados");

// A cidade pode ser indicada pela url_key (UF + nome normalizado) ou pelo hash_key.
var bebedouro = (await Localidades(http, "/estado/sp/cidade/bebedouro/ibge"))!.Value;
var codigoIbge = bebedouro.GetProperty("codigo_ibge").GetString();
Console.WriteLine($"Bebedouro/SP: código IBGE {codigoIbge}");

var bairros = (await Localidades(http, $"/cidade/{bebedouro.GetProperty("hash_key").GetString()}/bairros"))!.Value;
Console.WriteLine($"{bairros.GetProperty("bairros").GetArrayLength()} bairros");

var distritos = await Localidades(http, $"/codigo/{codigoIbge}/distritos");
foreach (var d in distritos!.Value.EnumerateArray())
    Console.WriteLine($"distrito {d.GetProperty("codigo_distrito").GetString()}: {d.GetProperty("nome").GetString()}");

// GET em /v1/localidades/...; devolve o JSON, ou null no 404.
static async Task<JsonElement?> Localidades(HttpClient http, string caminho)
{
    using var resposta = await http.GetAsync($"/v1/localidades{caminho}");
    if (resposta.StatusCode == HttpStatusCode.NotFound) return null;
    if (resposta.StatusCode == HttpStatusCode.Unauthorized)
        throw new UnauthorizedAccessException("401: confira o FID enviado no header Referer");
    resposta.EnsureSuccessStatusCode();
    return await resposta.Content.ReadFromJsonAsync<JsonElement>();
}
