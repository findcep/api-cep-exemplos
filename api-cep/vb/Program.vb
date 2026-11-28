' VB.NET no .NET 6+, com HttpClient: nenhum pacote extra.
' Crie com "dotnet new console -lang VB" e cole no Program.vb.
Imports System.Net
Imports System.Net.Http
Imports System.Text.RegularExpressions

Module Program
    ' Ambiente de desenvolvimento, com amostra de 1% dos dados.
    ' Em produção, use o ENDPOINT e o FID que chegam por e-mail.
    ReadOnly Endpoint As String = If(Environment.GetEnvironmentVariable("FINDCEP_ENDPOINT"), "https://example.api.findcep.com")
    ReadOnly Fid As String = If(Environment.GetEnvironmentVariable("FINDCEP_FID"), "E1NHRO71JEONCF") ' vai no header Referer

    ' Um HttpClient só para a aplicação inteira: reaproveita as conexões.
    ReadOnly Cliente As New HttpClient With {
        .BaseAddress = New Uri(Endpoint),
        .Timeout = TimeSpan.FromSeconds(10)
    }

    Sub Main()
        Cliente.DefaultRequestHeaders.TryAddWithoutValidation("Referer", Fid)
        Cliente.DefaultRequestHeaders.TryAddWithoutValidation("Accept", "application/json")

        For Each cep In {"01234-000", "11680-000", "00000-000"}
            Try
                Dim json = BuscarCepAsync(cep).GetAwaiter().GetResult()
                Console.WriteLine(If(json, $"{cep}: não encontrado"))
            Catch erro As Exception When TypeOf erro Is HttpRequestException OrElse
                                         TypeOf erro Is TaskCanceledException OrElse
                                         TypeOf erro Is ArgumentException OrElse
                                         TypeOf erro Is UnauthorizedAccessException
                Console.WriteLine($"{cep}: {erro.Message}")
            End Try
        Next
    End Sub

    ' Devolve o JSON do CEP, ou Nothing se ele não existir nem entre os removidos.
    Async Function BuscarCepAsync(cep As String) As Task(Of String)
        Dim digitos = Regex.Replace(cep, "\D", "")
        If digitos.Length <> 8 Then Throw New ArgumentException($"CEP {cep} precisa ter 8 dígitos")

        For Each rota In {$"/v1/cep/{digitos}.json", $"/v1/cep/removido/{digitos}.json"}
            Using resposta = Await Cliente.GetAsync(rota)
                If resposta.StatusCode = HttpStatusCode.NotFound Then Continue For ' tenta a base de CEPs removidos
                If resposta.StatusCode = HttpStatusCode.Unauthorized Then
                    Throw New UnauthorizedAccessException("401: confira o FID enviado no header Referer")
                End If
                resposta.EnsureSuccessStatusCode()
                Return Await resposta.Content.ReadAsStringAsync()
            End Using
        Next
        Return Nothing
    End Function
End Module
