# Setor Paperclip / Piper — ferramenta local temporária

Owner: **segredo-agente-remoto**. Este diretório concentra a automação visual do Paperclip; não é outra skill, agente, MCP, API ou serviço. O MCP CentralDark permanece o destino da futura integração nativa. As ferramentas já existentes do Piper (projetos, tarefas, agentes, comentários e skills) têm preferência quando cobrem a operação; a interface é a rota para lacunas reais, respeitando permissões e bloqueios.

## Materiais e chamadas

- `catalog.json`: setores e rotas candidatos extraídos do upstream com commit fixado, seletores semânticos, pré-condições, pós-condições e ações de risco apenas inventariáveis. A versão da interface instalada pode divergir.
- `Invoke-Paperclip.ps1`: catálogo local, validação de plano, inventário UIA integral do documento exposto e execução de lote finito. Um Halo nativo e uma sessão Cua própria por lote, sem coordenadas/PIDs persistidos.
- `test_catalog.py`: contraprovas estáticas do contrato do catálogo. Não simula execução Windows.
- `RECEIPT.md`: prova real, limites e cursor de evolução do setor.

## Uso operacional na Casa

Fonte de verdade: [owner canonico na MAIN](https://github.com/ServerVpss/CentralDark/tree/main/CentralDark-Core/apps/modulos/segredo-agente-remoto). Resolver o helper local pela revisao confirmada e pelo ambiente atual; nenhum caminho absoluto da Casa define a fonte. Aplicar a retomada da secao 2 da skill quando o alvo mudar antes do input, preservando readback e bloqueios reais.

Use Remote Desktop Commander no dispositivo autorizado. Resolva origem HTTPS e workspace da instalação, janela ativa Paperclip e paths reais dos owners existentes `Test-State.ps1` e `cua-driver.exe`. Na Casa, reconhecer `SegredoAgenteRemoto.exe` (produto Segredo Agente Remoto) como aplicativo que incorpora o Halo; não exigir `centraldark-halo-lite.exe` nem restaurar o executável histórico. Localizar o helper no owner `CentralDark-Core/apps/modulos/segredo-agente-remoto/scripts/windows/`, independentemente do diretório instalado, e provar consumo do evento pelo renderer vivo conforme a seção 2 da skill. Não inicie daemon nem instale dependências. Para leitura, não é preciso acender Halo. `Catalog` e `Validate` não acessam rede ou UI.

```powershell
& $tool -Mode Catalog
& $tool -Mode List -Origin $origin -Workspace $workspace
$plan = @{steps=@(@{id='nav.connectors'},@{id='connectors.search';value='Connect your own tool'},@{id='connectors.custom.open'},@{id='connectors.custom.mcp'},@{id='connectors.mcp.url';value='https://mcp.centralldark.com/mcp'},@{id='connectors.mcp.continue'})} | ConvertTo-Json -Depth 8 -Compress
& $tool -Mode Validate -PlanJson $plan
& $tool -Mode Run -Origin $origin -Workspace $workspace -PlanJson $plan -HaloScript $halo -CuaDriver $cua
```

Se o alvo já estiver na etapa desejada, remova as etapas anteriores. Não reabra o wizard nem sobrescreva um formulário. Para substituir um campo de busca não sensível, `previous` deve conter o valor anterior esperado e a substituição deve estar autorizada. Para `connectors.mcp.check`, inclua `-AllowConnectionCheck` **somente quando a intenção autorizar a tentativa**, e a ação deve ser a última do lote. Não clicar outra vez em resultado incerto, nem preencher senha/API key, conceder permissões ou confirmar OAuth. Um retorno `CHECK_FRONTIER` exige conferência do navegador (sem coletar valores de credenciais). O teste pode provisionar uma conexão, conforme o servidor; preservar a fronteira humana.

## Método rápido e verificável

**Padrão `FAST_FILTER_50MS` (sempre em `Run`):** pesquisa nativa de UIA por tipo de controle e por nome exato nas guardas/pós-condições, com verificação por prefixo quando necessária; intervalo de polling de 50 ms. `List` continua integral. Retornar de Settings via `settings.back` antes de acionar o menu principal. Medir `elapsed_ms` por etapa e o total; 50 ms é intervalo de consulta, não duração garantida de um clique. Manter revalidação do alvo após mover o cursor, despacho único, readback e cleanup; parar em alvo ausente sem repetição cega.

Referência de implementação: [Microsoft UI Automation FindAll](https://learn.microsoft.com/en-us/dotnet/api/system.windows.automation.automationelement.findall).

1. Fonte upstream → catálogo local → inventário vivo uma vez por página, incluindo controles offscreen, role, nome acessível, visibilidade, enabled e AutomationId. Listagem não lê valores de editores; nunca registra URL com query de OAuth. Se houver nomes privados, manter a saída somente no ambiente autorizado. A árvore UIA representa controles expostos, não todos os estados possíveis; abrir setores adicionais somente com navegação autorizada.
2. Planejar a sequência semântica: ação por ID, estado de origem, controle único e resultado esperado. Reutilizar o catálogo; resolver a posição viva no momento do input. Se houver ambiguidade, campo ocupado, janela encoberta, rota ou workspace divergente, parar com cursor explícito. Não clicar em tudo para mapear.
3. Rodar um lote limitado a 12 etapas. Uma sessão Cua, um Halo nativo, um escritor. Revalidar o alvo e hit-test pelo controle e janela, mover apenas o cursor virtual e fazer exatamente um clique em background ou um SetValue; aguardar o readback necessário. Se o SetValue já estiver comprovado, não repetir. Se o driver rejeitar o clique, não trocar para input físico nem reexecutar cegamente.
4. Receber JSON com `status`, `results`, `cleanup`, `elapsed_ms`, `next_cursor`. `READBACK_OK` prova apenas a operação descrita. `OWN_SESSION_AND_HALO_STATE_CLEAN` prova encerramento da sessão e estado idle; não certifica pixels ou contagem independente de overlays. A aceitação visual continua separada. Uma listagem abrangente não é autorização de escrita.
5. Após atualização do Paperclip, comparar rota/controle afetado com o upstream, medir só a lacuna, atualizar catálogo e teste no mesmo setor. Novos botões entram primeiro no inventário; ações mutantes, instalação, orçamento, aprovação, exclusão, credenciais e autenticação ficam fora do executor geral até haver fluxo explícito e prova apropriada. Não transformar uma ferramenta local em MCP concorrente. Para portar ao MCP oficial, reutilizar seus contratos/owners e conservar IDs de ações, critérios de aceite e recibos; não expor UIA ou shell arbitrário.

## Fontes

- [App.tsx](https://github.com/paperclipai/paperclip/blob/bdef58f0548a82df14df9543e71ac69041707f4d/ui/src/App.tsx)
- [Sidebar.tsx](https://github.com/paperclipai/paperclip/blob/bdef58f0548a82df14df9543e71ac69041707f4d/ui/src/components/Sidebar.tsx)
- [Browse.tsx](https://github.com/paperclipai/paperclip/blob/bdef58f0548a82df14df9543e71ac69041707f4d/ui/src/pages/apps/Browse.tsx)
- [AppsConnect.tsx](https://github.com/paperclipai/paperclip/blob/bdef58f0548a82df14df9543e71ac69041707f4d/ui/src/pages/apps/AppsConnect.tsx)
- [Receita visual canônica](../references/owners-e-recibo.md)
