# Rastro do computador Casa — 2026-12-01

- MISSION_ID: CASA_DIAGNOSTICO_HARDWARE_RUNTIME
- Intenção: manter um único PR documental de diagnóstico do computador, separado das missões de produto, instalador, deploy e demais rastros.
- Estado: investigação aberta; ponto de comparação registrado, causa dos reinícios PENDENTE.
- Horários: BRT (UTC-03); valores de RAM/VRAM/armazenamento em GiB ou MiB conforme os contadores binários, ainda que a interface use GB/MB.
- Fonte: leituras remotas efetivamente realizadas no Windows, logs Unity, contadores CIM/PSAPI e memória compartilhada MSI Afterburner. Dados pessoais, caminhos de perfil, credenciais e identificadores de dispositivo omitidos porque o repositório é público.
- BOOT main: 8552647ecbca812b675ea32db1caf4774929e76c; LEIA-ME-IA main: 805929672365128c0c43b87b1025402c6a66538b; RULES: 6901946461c272845031a79c1018d3b0f6b9e69d; Skill Mãe: 6422bf79bf91ad792d0aea9534ba1b08ef3d5a22.

## Ponto fixo de comparação — 21:51:55

| Métrica | Valor |
|---|---:|
| API gráfica comprovada no log | Direct3D 12, nível 12.0 |
| GPU | Radeon RX 580, 8 GiB nominal |
| RAM física disponível total | 23,906 GiB |
| RAM ocupada | 69,97% |
| RAM disponível | 7,18 GiB |
| Compromisso total | 30,00 GiB |
| Limite de compromisso | 43,91 GiB |
| Paginação efetivamente usada | 191 MiB |
| VRAM dedicada ocupada, sistema | 2816,7 MiB |
| Compromisso privado do cliente | 3,16 GiB |
| Cliente | Respondendo |
| Avisos VSync na sessão | 1 |
| Marcadores de falha gráfica fatal pesquisados | 0 |

Última inicialização do Windows observada: 21:03:11. Este é um baseline, não prova de estabilidade definitiva.

## Linha temporal e contraprovas

- 20:34:06 e 21:03:15: eventos Kernel-Power 41, associados a desligamentos não limpos. Os logs anteriores do jogo terminaram às 20:32:40 e 21:02:07; timestamps de botão de energia registrados às 20:32:51 e 21:02:43. Diferenças log/botão: 11 e 36 s; média 23,5 s. Correlação não determina causa nem prova falha espontânea.
- Cliente Unity 2022.3.62f3, qualidade URP Medium, 1920×1080 a 75 Hz; driver AMD 31.0.21925.1001. RO3Emu v1.0.38 mantido; atualização 1.0.39 não aplicada. Fonte upstream: https://github.com/aethai/ro3emu-server/tree/v1.0.38 (commit 530c924fd6d223fd21bd285a620a4c6694bf2384).
- 21:32:52–21:32:58, DirectX 11, seis amostras: GPU média 6,83%, pico 11%; VRAM média 2348,7 MiB, faixa 2203–2475,1 MiB; jogo 842,1 MiB de VRAM em média.
- 21:33:09–21:33:15, DirectX 11, seis amostras após carregar cenário sc_prt_fild08_001: GPU média 42,67%, pico 46%; VRAM média 2555,95 MiB, pico 2570 MiB (31,37% da capacidade nominal); VRAM privada do jogo média 1010,1 MiB. Aviso VSync registrado no log anterior e nesta sessão; 10 avisos GraphicsBuffer em ambas. Sem marcadores DXGI/device hung/out of memory pesquisados.
- 21:37:41, DirectX 11: Afterburner 52 °C, 44,95 W, ventoinha 52%, clocks 606,44/2000 MHz; VRAM 2470,96 MB; FPS 0 (não é benchmark válido, aplicativo sem renderização medida naquele instante). RAM 17,53 GiB ocupados, 6,38 GiB disponíveis; cliente working set 1,27 GiB, privado 2,25 GiB.
- 21:40:34, Vulkan: FALHOU. Log Unity informa explicitamente que Vulkan não foi incluído na compilação; shaders indisponíveis, InitializeEngineGraphics failed. A tentativa encerrou. Rotina upstream foi compilada temporariamente; pasta temporária removida e ausência confirmada, porém o registro pré-descarte não foi feito no GitHub naquele instante. Nenhum arquivo permanente do cliente/launcher foi alterado.
- 21:42:22, DirectX 12: inicializado reutilizando a biblioteca original Ro3Emu.ClientPatching 1.0.38 da instalação, em memória, sem recompilar. Log: d3d12 loaded, Direct3D 12 [level 12.0], RX 580, VRAM reportada 8135 MB, orçamento do aplicativo 7367 MB. A interface do launcher não oferece seletor de API; a opção foi aplicada apenas ao processo atual. Arquivos principais tiveram tamanhos e datas preservados; não houve troca de driver, update ou mudança permanente de configuração.
- 21:43:37, DirectX 12: cenário sc_prt_fild08_001 carregado. 21:43:55–21:44:04, oito amostras: GPU média 27,88%, faixa 27–29%; VRAM média 2777,68 MiB (33,91%), pico 2781,9 MiB; VRAM do jogo média 1407,1 MiB. FPS médio informado 72,45 (71,6–76,3), frametime informado 18,59 ms (16,59–20,69), temperatura 60 °C, potência média 73,86 W (71,65–75,65). Contadores FPS e frametime não foram reconciliados como inversos; não deduzir um do outro. VSync voltou a apresentar o mesmo aviso, e 10 avisos GraphicsBuffer continuam presentes.
- Comparação indicativa: GPU média caiu 14,79 pontos percentuais (34,7% relativos); VRAM média aumentou 221,73 MiB (8,7%). Mesmo identificador de cenário, mas percurso/carga/renderização não controlados e sem FPS DX11 comparável. Não declarar vencedor em FPS ou causa resolvida.

## Armazenamento e memória virtual

| Unidade | Meio físico | Espaço livre medido |
|---|---|---:|
| C | SSD NVMe | 41,73 GiB (8,77%) |
| D | SSD SATA | 380,80 GiB (85,17%) |
| E | HD mecânico 1 TB (partição) | 383,7 GiB |
| F | Mesmo HD mecânico (partição) | 367,1 GiB |

21:44:52–21:44:56: cinco amostras de C/D com fila zero e atividade arredondada a 0%; C leitura/escrita média 0,206/0,077 MiB/s, D 0/0,006 MiB/s. Dados locais do cliente em C: cerca de 0,79 MiB na leitura pontual; temporários do Windows continuam em C. Não extrapolar para a inicialização anterior. Paginação C: 20 GiB alocados; D sem arquivo de paginação observado. HD mecânico pode piorar latência se houver paginação intensa. Alternativa discutida, NÃO aplicada: C 5 GiB + D 15 GiB, preservando limite total aproximadamente 43,9 GiB; ganho estimado de 15 GiB livres em C após reinicialização. Não reduzir o total a 5 GiB: o limite seria aproximadamente 28,9 GiB, inferior ao pico já medido.

21:48:33: GetPerformanceInfo confirmou compromisso 30,040 GiB, pico desde o boot 30,671 GiB, limite 43,906 GiB; RAM disponível 7,112 GiB; pagefile 192 MiB, pico 193 MiB. Não há contagem histórica de ocorrências: não foram encontrados coletores PerfMon ou logs de performance nos locais consultados, nem eventos de esgotamento de recursos 2004 no dia. Amostras próximas de 30 GiB não são episódios independentes.

## Reconciliação de memória e suspeitos

21:50:14–21:50:25, dez amostras: compromisso 30,080–30,132 GiB; RAM disponível mínima 7162 MiB; paginação constante 191 MiB; máximo 11 leituras de página/s. Este último contador também pode incluir arquivos mapeados, não apenas pagefile.

21:50:25: compromisso 30,117 GiB; soma de memória privada dos processos 22,624 GiB; pool paginado 1,788 GiB; pool não paginado 0,674 GiB; residual aritmético 5,032 GiB. Residual não é vazamento nem atribuição exclusiva; requer instrumentação própria para decompor memória compartilhada/kernel/outros componentes e evitar dupla contagem.

Principais grupos privados: WSL 3,576 GiB, Ragnarok 3,154 GiB, Screenpipe 2,634 GiB, WebView2 1,420 GiB, OpenBot 1,327 GiB, ChatGPT 1,167 GiB. Três primeiros somam 9,364 GiB, cerca de 31% do compromisso. WSL e Ragnarok ficaram estáveis nessa janela; Screenpipe +17,48 MiB; PowerShell da própria coleta +29,45 MiB; Defender -7,76 MiB. Compromisso total +31,2 MiB; soma privada +34,6 MiB. Não atribuir causa histórica nem vazamento com base em dez amostras. Não foram encerrados aplicativos para testar memória.

## Continuidade — somente este rastro do computador

- APROVADO: baseline medido, DirectX 12 inicializado, Vulkan rejeitado pela compilação, memória/paginação/discos inventariados.
- PENDENTE: causa dos reinícios, estabilidade prolongada, correlação temporal antes de novo incidente, benchmark controlado entre APIs.
- NEXT_CURSOR: caso haja falha, anexar ao mesmo PR hora do incidente, último boot, Kernel-Power/EventLog e WHEA/Display/DXGI/LiveKernelEvent pertinentes, último log do Unity, cenário, RAM/commit/pico/pagefile, VRAM/FPS/temperatura/potência, fila de disco e deltas dos grupos privados. Comparar com o baseline e registrar o que foi medido, inferido ou não disponível. Não editar retroativamente os valores originais.
- Captura contínua persistente ainda NÃO instalada; as leituras realizadas são pontuais. Antes de habilitar, reutilizar coletor existente se disponível, limitar duração/espaço e preservar logs no SSD D, sem duplicar sistema nem publicar logs pessoais.
- PR documental em rascunho: não fazer merge, deploy, alterações de configuração ou reinício por causa deste registro. Outros rastros e PRs ficam fora do escopo.
