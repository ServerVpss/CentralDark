# Host audit — infraestrutura

Auditoria local somente leitura, sem instalar, reiniciar ou alterar serviços.

| Owner existente | Responsabilidade |
| --- | --- |
| [linux-readonly-audit.sh](linux-readonly-audit.sh) | Sistema, listeners, firewall, SSH e Docker |
| [windows-readonly-audit.ps1](windows-readonly-audit.ps1) | Firewall, Defender, listeners, BitLocker e administradores |

Consultar a [política de segurança existente](../../docs/SEGURANCA/PADRAO-SEGURANCA-END-TO-END.md) quando pertinente.

Estado: scripts versionados; nenhum host foi auditado nesta atualização documental. Os scripts toleram falhas de sondas; saída ausente não comprova estado saudável. Sanitizar dados sensíveis antes de publicar recibos.

Após alteração material, registrar destino, comando, cobertura medida, limites, evidência e próximo cursor aqui.

[Índice de infraestrutura](../README.md).
