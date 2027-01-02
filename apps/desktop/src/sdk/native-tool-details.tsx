/* #OBSERVACOES#
 * @owner: hermes-transcript-tools
 * @doc_ref: apps/desktop/src/plugins/centraldark-visual/README.md
 * @last_updated: 2027-01-02T10:01:46.213Z
 * @escopo: Atividade e detalhes públicos das ferramentas
 * @implementado: Identidade, status, expansão nativa por owner e proteção de conteúdo.
 * @pendente: Saída bruta ausente no recibo computer_use; motor não alterado.
 * @estado: revisão do recorte comprovado; candidato local, sem publicação.
 * @next_cursor: concluir regressão e conferir checkpoint HERMES-CORE.
 */
import { ToolPayloadDisclosure } from '@/components/assistant-ui/tool/fallback'

import { type NativePublicToolDetails, safeNativeToolDetail } from './native-public-tool-details'

/** The existing native technical body, with only the verified tool row's public
 * metadata. The caller's exact-session transcript owner establishes provenance. */
export function NativeToolDetails({tool}:{tool:{publicDetails?:NativePublicToolDetails}}) {
  const args=safeNativeToolDetail(tool.publicDetails?.input)
  const result=safeNativeToolDetail(tool.publicDetails?.output)
  return args || result ? <ToolPayloadDisclosure args={args} expanded maxChars={2048} result={result}/> : null
}
