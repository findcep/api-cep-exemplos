// API Geolocalização em C# (.NET 6+) com HttpClient e System.Text.Json: nenhum pacote extra.
// Crie com "dotnet new console" e cole no Program.cs.
using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using System.Text.RegularExpressions;

// Ambiente de desenvolvimento, com amostra de 1% dos dados.
// Em produção, use o ENDPOINT e o FID que chegam por e-mail.
var endpoint = Environment.GetEnvironmentVariable("FINDCEP_ENDPOINT") ?? "https://example.api.findcep.com";
var fid = Environment.GetEnvironmentVariable("FINDCEP_FID") ?? "E1NHRO71JEONCF"; // vai no header Referer

using var http = new HttpClient { BaseAddress = new Uri(endpoint), Timeout = TimeSpan.FromSeconds(10) };
http.DefaultRequestHeaders.TryAddWithoutValidation("Referer", fid);
http.DefaultRequestHeaders.TryAddWithoutValidation("Accept", "application/json");

foreach (var cep in new[] { "01234-000", "00000-000" })
{
    var local = await GeolocalizarCep(http, cep);
    Console.WriteLine(local is { } l ? $"{cep}: {l.Lat}, {l.Lon}" : $"{cep}: não encontrado");
}

// Devolve (Lat, Lon) do CEP, ou null se ele não existir ou não tiver coordenadas.
static async Task<(double Lat, double Lon)?> GeolocalizarCep(HttpClient http, string cep)
{
    var digitos = Regex.Replace(cep, @"\D", "");
    if (digitos.Length != 8) throw new ArgumentException($"CEP {cep} precisa ter 8 dígitos");

    using var resposta = await http.GetAsync($"/v1/geolocation/cep/{digitos}");
    if (resposta.StatusCode == HttpStatusCode.NotFound) return null;
    if (resposta.StatusCode == HttpStatusCode.Unauthorized)
        throw new UnauthorizedAccessException("401: confira o FID enviado no header Referer");
    resposta.EnsureSuccessStatusCode();

    var geo = await resposta.Content.ReadFromJsonAsync<JsonElement>();
    if (!geo.GetProperty("status").GetBoolean()) return null; // CEP sem coordenadas
    var location = geo.GetProperty("location");
    return (location.GetProperty("lat").GetDouble(), location.GetProperty("lon").GetDouble());
}
