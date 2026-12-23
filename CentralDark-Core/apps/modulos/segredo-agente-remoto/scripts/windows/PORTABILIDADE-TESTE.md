# Recibos de portabilidade do Segredo Agente Remoto

## Notificação privada, 08/12/2026

Prova no pacote DEV já instalado: publicação 14:11:03.847 UTC, recebimento 14:11:04.909 UTC e entrada na Central de Notificações até 14:11:06.300 UTC. Somente um dispositivo de teste, sem atendimento. Banner flutuante e entrega offline não comprovados. O build independente posterior não repetiu esse aviso.

## Pacote independente Windows x64, 08/12/2026

Base de reconciliação: 2a99c1aae98b0661ff46fbdb909d8a0725a99cbb. Quatro assets de frontend entre o candidato reconciliado e a bancada aprovada foram iguais por SHA-256. TypeScript, Vite, Cargo MSVC, NSIS e wrapper Tauri passaram. Cursor nativo e o identificador persistente com.centraldark.halo preservados. O instalador padrão do Hermes não foi alterado.

A análise PE com dumpbin comprovou VCRUNTIME140.dll e VCRUNTIME140_1.dll no EXE. A captura do Windows limpo identificou a falta da segunda DLL. Corrigido instalando apenas as duas DLLs oficiais x64 assinadas, versão 14.51.36247.0, ao lado do EXE. SHA-256 de vcruntime140.dll: d1f4225df2cd877dbf130d5668a021dce3f94118455ff5ec952061c30afc9ce7. SHA-256 de vcruntime140_1.dll: a7146c08f89fe5b04541ab507cdb59ff7b44534d4ba3c668a426c6450a03434e. Nenhuma instalação global do runtime.

- Setup único de teste: SHA-256 3739b0bac6336c2258eb06598d4fd24ff47af772ec39974b63fe6ebd704349b1, 20.022.272 bytes.
- Binário bruto: SHA-256 7f00edbaf58c6fd944869fd20210c7c632537f1e1ceb03136a1a0650beb558c7. EXE instalado após marcação NSIS: SHA-256 08c37a622fc552e4fdb41335cc66c1c701e5681c71887d8488bb2a654569d4fa.
- Contraprova em Windows Sandbox sem rota de rede e sem Hermes, com WebView2: instalação limpa, carregamento das duas DLLs do diretório do produto, abertura sem login, atualização no mesmo produto preservando dado sintético e remoção final verificadas. Sem substituir a instância funcional da Casa, sem teste com clientes e sem publicar o executável.
- O resultado de bancada acima não é declaração de release oficial, assinatura de distribuição ou implantação da MAIN.
