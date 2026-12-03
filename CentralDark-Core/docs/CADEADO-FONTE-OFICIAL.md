# 🔒 CADEADÃO — FONTE OFICIAL DOS DOCUMENTOS

A fonte oficial dos documentos é `CentralDark-Core/docs/` no monorepo `ServerVpss/CentralDark`. Em um checkout Git, resolva a raiz com `git rev-parse --show-toplevel` e acrescente `CentralDark-Core/docs`; no runtime, confira o caminho montado antes de usar. O BOOT vigente é o owner da resolução de caminhos.

A pasta `/root/docs` não deve mais ser usada como fonte separada. Se houver um alias de compatibilidade existente, conferir que ele aponta para a pasta oficial antes de usá-lo; não criar outra fonte.

Regras:
- não criar nova documentação fora de `CentralDark-Core/docs/`;
- não salvar relatório novo em `/root/docs` como pasta independente;
- se aparecer conflito legado, revisar `_LEGADO_ROOT_DOCS_CONFLITOS/` antes de apagar qualquer coisa;
- não envolver Lovable/Supabase nessa operação de docs da VPS sem ordem explícita.
