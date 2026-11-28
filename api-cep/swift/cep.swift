// Swift 5.7+ com URLSession e async/await (macOS 12+ / iOS 15+). Rode com: swift cep.swift
import Foundation

// Ambiente de desenvolvimento, com amostra de 1% dos dados.
// Em produção, use o ENDPOINT e o FID que chegam por e-mail.
let ambiente = ProcessInfo.processInfo.environment
let endpoint = ambiente["FINDCEP_ENDPOINT"] ?? "https://example.api.findcep.com"
let fid = ambiente["FINDCEP_FID"] ?? "E1NHRO71JEONCF" // vai no header Referer

struct Endereco: Codable {
    let cep: String
    let logradouro: String?
    let complemento: String?
    let bairro: String?
    let cidade: String
    let uf: String
    let codigoIbge: String?
    let status: String?
    let tipo: String?
    let nome: String?
}

enum ErroCep: Error {
    case formatoInvalido(String)
    case naoAutorizado // 401: confira o FID enviado no header Referer
    case http(Int)
}

/// Devolve o endereço do CEP, ou nil se ele não existir nem entre os removidos.
func buscarCep(_ cep: String) async throws -> Endereco? {
    let digitos = cep.filter { $0.isASCII && $0.isNumber }
    guard digitos.count == 8 else { throw ErroCep.formatoInvalido(cep) }

    for rota in ["/v1/cep/\(digitos).json", "/v1/cep/removido/\(digitos).json"] {
        var requisicao = URLRequest(url: URL(string: endpoint + rota)!, timeoutInterval: 10)
        requisicao.setValue(fid, forHTTPHeaderField: "Referer")
        requisicao.setValue("application/json", forHTTPHeaderField: "Accept")

        let (dados, resposta) = try await URLSession.shared.data(for: requisicao)
        let status = (resposta as? HTTPURLResponse)?.statusCode ?? 0

        switch status {
        case 200:
            let decoder = JSONDecoder()
            decoder.keyDecodingStrategy = .convertFromSnakeCase // codigo_ibge -> codigoIbge
            return try decoder.decode(Endereco.self, from: dados)
        case 404:
            continue // tenta a base de CEPs removidos
        case 401:
            throw ErroCep.naoAutorizado
        default:
            throw ErroCep.http(status)
        }
    }
    return nil
}

let encoder = JSONEncoder()
encoder.keyEncodingStrategy = .convertToSnakeCase
encoder.outputFormatting = [.prettyPrinted, .sortedKeys]

for cep in ["01234-000", "11680-000", "00000-000"] {
    do {
        if let endereco = try await buscarCep(cep) {
            print(String(decoding: try encoder.encode(endereco), as: UTF8.self))
        } else {
            print("\(cep): não encontrado")
        }
    } catch {
        print("\(cep): \(error)")
    }
}
