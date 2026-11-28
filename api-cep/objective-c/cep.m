// Objective-C com NSURLSession (Foundation).
// Compile: clang -fobjc-arc -framework Foundation cep.m -o cep
#import <Foundation/Foundation.h>

// Ambiente de desenvolvimento, com amostra de 1% dos dados.
// Em produção, use o ENDPOINT e o FID que chegam por e-mail.
static NSString *const kEndpointPadrao = @"https://example.api.findcep.com";
static NSString *const kFidPadrao = @"E1NHRO71JEONCF"; // vai no header Referer

// GET síncrono com timeout de 10 s, só para linha de comando.
// Num app, use o completionHandler direto, sem o semáforo.
static NSInteger consultar(NSString *url, NSString *fid, NSData **corpo, NSError **erro) {
    NSMutableURLRequest *requisicao = [NSMutableURLRequest requestWithURL:[NSURL URLWithString:url]
                                                              cachePolicy:NSURLRequestUseProtocolCachePolicy
                                                          timeoutInterval:10.0];
    [requisicao setValue:fid forHTTPHeaderField:@"Referer"];
    [requisicao setValue:@"application/json" forHTTPHeaderField:@"Accept"];

    __block NSInteger status = 0;
    __block NSData *dados = nil;
    __block NSError *falha = nil;
    dispatch_semaphore_t semaforo = dispatch_semaphore_create(0);

    [[[NSURLSession sharedSession] dataTaskWithRequest:requisicao
                                     completionHandler:^(NSData *data, NSURLResponse *response, NSError *error) {
        dados = data;
        falha = error;
        status = [(NSHTTPURLResponse *)response statusCode];
        dispatch_semaphore_signal(semaforo);
    }] resume];
    dispatch_semaphore_wait(semaforo, DISPATCH_TIME_FOREVER);

    if (corpo) *corpo = dados;
    if (erro) *erro = falha;
    return status;
}

int main(int argc, const char *argv[]) {
    @autoreleasepool {
        NSDictionary *ambiente = [[NSProcessInfo processInfo] environment];
        NSString *endpoint = ambiente[@"FINDCEP_ENDPOINT"] ?: kEndpointPadrao;
        NSString *fid = ambiente[@"FINDCEP_FID"] ?: kFidPadrao;

        for (NSString *cep in @[@"01234000", @"11680000", @"00000000"]) {
            NSArray *rotas = @[[NSString stringWithFormat:@"/v1/cep/%@.json", cep],
                               [NSString stringWithFormat:@"/v1/cep/removido/%@.json", cep]];
            NSString *resultado = [NSString stringWithFormat:@"%@: não encontrado", cep];

            for (NSString *rota in rotas) {
                NSData *corpo = nil;
                NSError *erro = nil;
                NSInteger status = consultar([endpoint stringByAppendingString:rota], fid, &corpo, &erro);

                if (erro) {
                    resultado = [NSString stringWithFormat:@"%@: %@", cep, erro.localizedDescription];
                    break;
                }
                if (status == 404) continue; // tenta a base de CEPs removidos
                if (status == 401) {
                    resultado = [NSString stringWithFormat:@"%@: 401, confira o FID enviado no header Referer", cep];
                    break;
                }
                if (status != 200) {
                    resultado = [NSString stringWithFormat:@"%@: erro HTTP %ld", cep, (long)status];
                    break;
                }

                id json = [NSJSONSerialization JSONObjectWithData:corpo options:0 error:nil];
                NSData *formatado = [NSJSONSerialization dataWithJSONObject:json
                                                                    options:NSJSONWritingPrettyPrinted
                                                                      error:nil];
                resultado = [[NSString alloc] initWithData:formatado encoding:NSUTF8StringEncoding];
                break;
            }
            printf("%s\n", resultado.UTF8String);
        }
    }
    return 0;
}
