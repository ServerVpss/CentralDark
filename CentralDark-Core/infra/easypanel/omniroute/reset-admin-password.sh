#!/usr/bin/env bash
# #OBSERVACOES#: owner=infra/easypanel/omniroute; scope=admin password reset.
# Uses the upstream stdin reset and the EasyPanel-generated Compose manifests.
set +x
set -euo pipefail

if [[ "${EUID}" -ne 0 ]]; then
  printf 'Execute este comando com sudo no servidor.\n' >&2
  exit 1
fi
if [[ ! -t 0 ]]; then
  printf 'Abra um terminal interativo para digitar a senha com segurança.\n' >&2
  exit 1
fi

omni_root="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd -P)"
omni_service="$(basename -- "$omni_root")"
omni_project="$(basename -- "$(dirname -- "$omni_root")")"
omni_compose_project="${omni_project}_${omni_service}"
if [[ "$omni_service" != "omniroute" || ! -f "$omni_root/code/docker-compose.yml" || ! -f "$omni_root/code/docker-compose.override.yml" ]]; then
  printf 'Instale o script na pasta do serviço omniroute gerenciado pelo EasyPanel.\n' >&2
  exit 1
fi

mapfile -t omni_containers < <(docker ps -q \
  --filter "label=com.docker.compose.project=$omni_compose_project" \
  --filter "label=com.docker.compose.service=omniroute")
if [[ "${#omni_containers[@]}" -ne 1 ]]; then
  printf 'Esperado um único contêiner OmniRoute ativo. Confira o serviço no EasyPanel.\n' >&2
  exit 1
fi

trap 'unset omni_password omni_confirm' EXIT
IFS= read -r -s -p 'Nova senha de administrador (mínimo 12 caracteres): ' omni_password
printf '\n'
IFS= read -r -s -p 'Repita a nova senha: ' omni_confirm
printf '\n'
if [[ "$omni_password" != "$omni_confirm" ]]; then
  printf 'As senhas não coincidem. Nenhuma alteração feita.\n' >&2
  exit 1
fi
if [[ "${#omni_password}" -lt 12 ]]; then
  printf 'Use pelo menos 12 caracteres. Nenhuma alteração feita.\n' >&2
  exit 1
fi

printf '%s' "$omni_password" | docker exec -i "${omni_containers[0]}" \
  node /app/centraldark-ops/bin/reset-password.mjs --password-stdin
unset omni_password omni_confirm

docker compose --project-name "$omni_compose_project" \
  --file "$omni_root/code/docker-compose.yml" \
  --file "$omni_root/code/docker-compose.override.yml" restart omniroute
printf 'Senha atualizada. O OmniRoute está reiniciando; depois entre no endereço configurado no EasyPanel.\n'
