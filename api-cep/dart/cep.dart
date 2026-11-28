// Dart 3 (e Flutter) com package:http. Instale: dart pub add http
import 'dart:convert';
import 'dart:io' show Platform;

import 'package:http/http.dart' as http;

// Ambiente de desenvolvimento, com amostra de 1% dos dados.
// Em produção, use o ENDPOINT e o FID que chegam por e-mail.
// No Flutter, troque Platform.environment por constantes da sua configuração.
final endpoint = Platform.environment['FINDCEP_ENDPOINT'] ?? 'https://example.api.findcep.com';
final fid = Platform.environment['FINDCEP_FID'] ?? 'E1NHRO71JEONCF'; // vai no header Referer
const timeout = Duration(seconds: 10);

/// Devolve o endereço do CEP, ou null se ele não existir nem entre os removidos.
Future<Map<String, dynamic>?> buscarCep(http.Client cliente, String cep) async {
  final digitos = cep.replaceAll(RegExp(r'\D'), '');
  if (digitos.length != 8) throw ArgumentError('CEP $cep precisa ter 8 dígitos');

  for (final rota in ['/v1/cep/$digitos.json', '/v1/cep/removido/$digitos.json']) {
    final resposta = await cliente
        .get(Uri.parse('$endpoint$rota'), headers: {'Referer': fid, 'Accept': 'application/json'})
        .timeout(timeout);

    if (resposta.statusCode == 404) continue; // tenta a base de CEPs removidos
    if (resposta.statusCode == 401) throw Exception('401: confira o FID enviado no header Referer');
    if (resposta.statusCode != 200) throw Exception('Erro HTTP ${resposta.statusCode}');

    final endereco = jsonDecode(utf8.decode(resposta.bodyBytes)) as Map<String, dynamic>;
    return {...endereco, 'removido': rota.contains('/removido/')}; // removido: campo do exemplo
  }
  return null;
}

Future<void> main() async {
  final cliente = http.Client();
  try {
    for (final cep in ['01234-000', '11680-000', '00000-000']) {
      try {
        final endereco = await buscarCep(cliente, cep);
        print(endereco == null
            ? '$cep: não encontrado'
            : const JsonEncoder.withIndent('  ').convert(endereco));
      } catch (erro) {
        print('$cep: $erro');
      }
    }
  } finally {
    cliente.close();
  }
}
