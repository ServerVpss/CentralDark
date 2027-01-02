// @ts-nocheck
import './cockpit-connections.css'

import { ExternalLink, KeyRound, Link2, ShieldCheck } from 'lucide-react'
import React from 'react'

import { Button } from './button'
import { Card, CardContent } from './card'

// Brand artwork embedded at build time. Source and SHA-256 recorded per provider.
const PROVIDERS = [
  {
    key: 'github',
    name: 'GitHub',
    category: 'Desenvolvimento',
    method: 'GitHub App · OAuth',
    desc: 'Repositórios, pull requests, Actions e publicação.',
    scope: 'Organização, repositórios e workflows autorizados.',
    url: 'https://github.com/settings/installations',
    slug: 'github',
    logo: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHhtbDpzcGFjZT0icHJlc2VydmUiIHZpZXdCb3g9IjAgMCA1MTIgNTEyIj48cGF0aCBkPSJNMjU2IDYuM0MxMTQuNiA2LjMgMCAxMjAuOSAwIDI2Mi4zYzAgMTEzLjMgNzMuMyAyMDkgMTc1IDI0Mi45IDEyLjggMi4yIDE3LjYtNS40IDE3LjYtMTIuMiAwLTYuMS0uMy0yNi4yLS4zLTQ3LjctNjQuMyAxMS44LTgxLTE1LjctODYuMS0zMC4xLTIuOS03LjQtMTUuNC0zMC4xLTI2LjItMzYuMi05LTQuOC0yMS44LTE2LjYtLjMtMTcgMjAuMi0uMyAzNC42IDE4LjYgMzkuNCAyNi4yIDIzIDM4LjcgNTkuOCAyNy44IDc0LjYgMjEuMSAyLjItMTYuNiA5LTI3LjggMTYuMy0zNC4yLTU3LTYuNC0xMTYuNS0yOC41LTExNi41LTEyNi40IDAtMjcuOCA5LjktNTAuOSAyNi4yLTY4LjgtMi42LTYuNC0xMS41LTMyLjYgMi42LTY3LjggMCAwIDIxLjQtNi43IDcwLjQgMjYuMiAyMC41LTUuOCA0Mi4yLTguNiA2NC04LjZzNDMuNSAyLjkgNjQgOC42YzQ5LTMzLjMgNzAuNC0yNi4yIDcwLjQtMjYuMiAxNC4xIDM1LjIgNS4xIDYxLjQgMi42IDY3LjggMTYuMyAxNy45IDI2LjIgNDAuNiAyNi4yIDY4LjggMCA5OC4yLTU5LjggMTIwLTExNi44IDEyNi40IDkuMyA4IDE3LjMgMjMuNCAxNy4zIDQ3LjQgMCAzNC4yLS4zIDYxLjgtLjMgNzAuNCAwIDYuNyA0LjggMTQuNyAxNy42IDEyLjJDNDM4LjcgNDcxLjMgNTEyIDM3NS4zIDUxMiAyNjIuM2MwLTE0MS40LTExNC42LTI1Ni0yNTYtMjU2IiBzdHlsZT0iZmlsbC1ydWxlOmV2ZW5vZGQ7Y2xpcC1ydWxlOmV2ZW5vZGQ7ZmlsbDojMWIxZjIzIi8+PC9zdmc+',
    dark: false,
    source:
      'https://raw.githubusercontent.com/homarr-labs/dashboard-icons/a3b1928ca23eb004d33577c7473474aeb0d58bef/svg/github.svg',
    sha256: 'cdfb82ff14c8c2484eacba9d211d86cd0c993c933855cad2b03633414fa10ddb'
  },
  {
    key: 'supabase',
    name: 'Supabase',
    category: 'Infraestrutura',
    method: 'OAuth · Management API',
    desc: 'Projetos, banco, Auth, Storage e Edge Functions.',
    scope: 'Projetos e operações administrativas autorizadas.',
    url: 'https://supabase.com/dashboard',
    slug: 'supabase',
    logo: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHhtbDpzcGFjZT0icHJlc2VydmUiIHZpZXdCb3g9IjAgMCA1MTIgNTEyIj48bGluZWFyR3JhZGllbnQgaWQ9ImEiIHgxPSIyMzcuMTA5IiB4Mj0iNDE5LjEwNiIgeTE9IjIyMy4yMTkiIHkyPSIxNDYuODkiIGdyYWRpZW50VHJhbnNmb3JtPSJtYXRyaXgoMSAwIDAgLTEgMCA1MTMpIiBncmFkaWVudFVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHN0b3Agb2Zmc2V0PSIwIiBzdHlsZT0ic3RvcC1jb2xvcjojMjQ5MzYxIi8+PHN0b3Agb2Zmc2V0PSIxIiBzdHlsZT0ic3RvcC1jb2xvcjojM2VjZjhlIi8+PC9saW5lYXJHcmFkaWVudD48cGF0aCBkPSJNMjk3LjYgNTAxYy0xMi45IDE2LjMtMzkuMiA3LjQtMzkuNS0xMy40TDI1My42IDE4M2gyMDQuOGMzNy4xIDAgNTcuOCA0Mi44IDM0LjcgNzEuOXoiIHN0eWxlPSJmaWxsOnVybCgjYSkiLz48bGluZWFyR3JhZGllbnQgaWQ9ImIiIHgxPSIyNDUuODI5IiB4Mj0iMzI4LjgyOSIgeTE9IjQxMS42ODEiIHkyPSIyNTUuNDM4IiBncmFkaWVudFRyYW5zZm9ybT0ibWF0cml4KDEgMCAwIC0xIDAgNTEzKSIgZ3JhZGllbnRVbml0cz0idXNlclNwYWNlT25Vc2UiPjxzdG9wIG9mZnNldD0iMCIgc3R5bGU9InN0b3AtY29sb3I6IzAwMCIvPjxzdG9wIG9mZnNldD0iMSIgc3R5bGU9InN0b3AtY29sb3I6IzAwMDtzdG9wLW9wYWNpdHk6MCIvPjwvbGluZWFyR3JhZGllbnQ+PHBhdGggZD0iTTI5Ny42IDUwMWMtMTIuOSAxNi4zLTM5LjIgNy40LTM5LjUtMTMuNEwyNTMuNiAxODNoMjA0LjhjMzcuMSAwIDU3LjggNDIuOCAzNC43IDcxLjl6IiBzdHlsZT0iZmlsbDp1cmwoI2IpO2ZpbGwtb3BhY2l0eTouMiIvPjxwYXRoIGQ9Ik0yMTQuNCAxMWMxMi45LTE2LjMgMzkuMi03LjQgMzkuNSAxMy40bDIgMzA0LjVINTMuN2MtMzcuMSAwLTU3LjgtNDIuOC0zNC43LTcxLjl6IiBzdHlsZT0iZmlsbDojM2VjZjhlIi8+PC9zdmc+',
    dark: false,
    source:
      'https://raw.githubusercontent.com/homarr-labs/dashboard-icons/a3b1928ca23eb004d33577c7473474aeb0d58bef/svg/supabase.svg',
    sha256: 'f705be332477efbb8fd3a9b84bd0a64de5c64d0e0fb424320114a0eb313d7f8c'
  },
  {
    key: 'cloudflare',
    name: 'Cloudflare',
    category: 'Infraestrutura',
    method: 'API Token',
    desc: 'DNS, Pages, Workers, túneis e domínios.',
    scope: 'Conta, zonas e recursos selecionados.',
    url: 'https://dash.cloudflare.com/',
    slug: 'cloudflare',
    logo: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHhtbDpzcGFjZT0icHJlc2VydmUiIHZpZXdCb3g9IjAgMTQwLjIgNTEyIDIzMS42Ij48cGF0aCBkPSJtNDA0LjcgMjQwLTEwLjYtNC4yYy00OS45IDExMi4zLTI0OC41IDQ0LTI2MC41IDc3LjUtMiAyMi42IDEwOC41IDQuMyAxODcuNCA4LjEgMjQuMSAxLjIgMzYuMiAxOS4zIDI1LjkgNDlsMjAuMS4xYzIzLjItNzIuNCA5Ny40LTM1LjUgMTAwLjUtNTkuNC01LTE1LjgtODUuMS0uMS02Mi44LTcxLjEiIHN0eWxlPSJmaWxsOiNmZmYiIHRyYW5zZm9ybT0idHJhbnNsYXRlKDAgLTEpIi8+PHBhdGggZD0iTTM1Mi43IDM1Ny45YzMuMi0xMC42IDIuMS0yMS4yLTMuMi0yNy42cy0xMi43LTEwLjYtMjIuMy0xMS43bC0xODQuOC0yLjFjLTEuMSAwLTIuMS0xLjEtMy4yLTEuMS0xLjEtMS4xLTEuMS0yLjEgMC0zLjIgMS4xLTIuMSAyLjEtMy4yIDQuMi0zLjJsMTg1LjktMi4xYzIyLjMtMS4xIDQ1LjctMTkuMSA1NC4yLTQwLjRsMTAuNi0yNy42YzAtMS4xIDEuMS0yLjEgMC0zLjItMTEuNy01NC4yLTYwLjUtOTQuNS0xMTcuOS05NC41LTUzLjEgMC05OC44IDM0LTExNC43IDgxLjgtMTAuNi03LjQtMjMuNC0xMS43LTM4LjItMTAuNi0yNS41IDIuMS00NS43IDIzLjQtNDguOSA0OC45LTEuMSA2LjQgMCAxMi43IDEuMSAxOS4xLTQxLjUgMS03NS41IDM1LTc1LjUgNzcuNSAwIDQuMiAwIDcuNCAxLjEgMTEuNyAwIDIuMSAyLjEgMy4yIDMuMiAzLjJoMzQxYzIuMSAwIDQuMy0xLjEgNC4zLTMuMnoiIHN0eWxlPSJmaWxsOiNmNDgxMWYiIHRyYW5zZm9ybT0idHJhbnNsYXRlKDAgLTEpIi8+PHBhdGggZD0iTTQxMS4xIDIzOC45aC01LjNjLTEuMSAwLTIuMSAxLjEtMy4yIDIuMWwtNy40IDI1LjVjLTMuMiAxMC42LTIuMSAyMS4yIDMuMiAyNy42czEyLjcgMTAuNiAyMi4zIDExLjdMNDYwIDMwOGMxLjEgMCAyLjEgMS4xIDMuMiAxLjEgMS4xIDEuMSAxLjEgMi4xIDAgMy4yLTEuMSAyLjEtMi4xIDMuMi00LjIgMy4ybC00MC40IDIuMWMtMjIuMyAxLjEtNDUuNyAxOS4xLTU0LjIgNDAuNGwtMi4xIDkuNmMtMS4xIDEuMSAwIDMuMiAyLjEgMy4yaDE0MC4yYzIuMSAwIDMuMi0xLjEgMy4yLTMuMiAyLjEtOC41IDQuMi0xOC4xIDQuMi0yNy42IDAtNTUuNC00NS43LTEwMS4xLTEwMC45LTEwMS4xIiBzdHlsZT0iZmlsbDojZmFhZDNmIiB0cmFuc2Zvcm09InRyYW5zbGF0ZSgwIC0xKSIvPjwvc3ZnPg==',
    dark: false,
    source:
      'https://raw.githubusercontent.com/homarr-labs/dashboard-icons/a3b1928ca23eb004d33577c7473474aeb0d58bef/svg/cloudflare.svg',
    sha256: '8d1880046ed223ffb4ca660d4f52cff986d6db310e25d87cd82eccd024b461f5'
  },
  {
    key: 'google',
    name: 'Google',
    category: 'Produtividade',
    method: 'OAuth 2.0',
    desc: 'Identidade Google e autorização das integrações.',
    scope: 'Conta e escopos Google aprovados.',
    url: 'https://myaccount.google.com/connections',
    slug: 'google',
    logo: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHhtbDpzcGFjZT0icHJlc2VydmUiIHZpZXdCb3g9IjAgMCA1MTIgNTEyIj48cGF0aCBkPSJNNTAxLjggMjYxLjhjMC0xOC4yLTEuNi0zNS42LTQuNy01Mi40SDI1NnY5OS4xaDEzNy44Yy02LjEgMzEuOS0yNC4yIDU4LjktNTEuNCA3N1Y0NTBoODMuMWM0OC4zLTQ0LjYgNzYuMy0xMTAuMiA3Ni4zLTE4OC4yIiBzdHlsZT0iZmlsbDojNDI4NWY0Ii8+PHBhdGggZD0iTTI1NiA1MTJjNjkuMSAwIDEyNy4xLTIyLjggMTY5LjQtNjEuOWwtODMuMS02NC41Yy0yMi44IDE1LjQtNTEuOSAyNC43LTg2LjMgMjQuNy02Ni42IDAtMTIzLjEtNDQuOS0xNDMuNC0xMDUuNEgyNy41VjM3MUM2OS42IDQ1NC41IDE1NS45IDUxMiAyNTYgNTEyIiBzdHlsZT0iZmlsbDojMzRhODUzIi8+PHBhdGggZD0iTTExMi42IDMwNC42Yy01LjEtMTUuNC04LjEtMzEuNy04LjEtNDguNnMzLTMzLjMgOC4xLTQ4LjZ2LTY2LjFIMjcuNUMxMCAxNzUuNyAwIDIxNC42IDAgMjU2czEwIDgwLjMgMjcuNSAxMTQuN0w5My44IDMxOWMwIC4xIDE4LjgtMTQuNCAxOC44LTE0LjQiIHN0eWxlPSJmaWxsOiNmYmJjMDUiLz48cGF0aCBkPSJNMjU2IDEwMS45YzM3LjcgMCA3MS4yIDEzIDk4IDM4LjJsNzMuMy03My4zQzM4Mi44IDI1LjQgMzI1LjEgMCAyNTYgMCAxNTUuOSAwIDY5LjYgNTcuNSAyNy41IDE0MS4zbDg1LjIgNjYuMWMyMC4yLTYwLjUgNzYuNy0xMDUuNSAxNDMuMy0xMDUuNSIgc3R5bGU9ImZpbGw6I2VhNDMzNSIvPjxwYXRoIGQ9Ik0wIDBoNTEydjUxMkgweiIgc3R5bGU9ImZpbGw6bm9uZSIvPjwvc3ZnPg==',
    dark: false,
    source:
      'https://raw.githubusercontent.com/homarr-labs/dashboard-icons/a3b1928ca23eb004d33577c7473474aeb0d58bef/svg/google.svg',
    sha256: 'b68e01a0dd2b0cc6a3bcb9d61419f39a7722dd88517bfbf2904214a6d84aa2f3'
  },
  {
    key: 'google-drive',
    name: 'Google Drive',
    category: 'Produtividade',
    method: 'OAuth 2.0 · Google',
    desc: 'Arquivos, documentos e armazenamento.',
    scope: 'Arquivos e escopos Drive autorizados pela conta Google.',
    url: 'https://drive.google.com/',
    slug: 'google-drive',
    logo: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHhtbDpzcGFjZT0icHJlc2VydmUiIHZpZXdCb3g9IjAgMCA1MTIgNTEyIj48cGF0aCBkPSJtMzguNyA0MTkuMyAyMi42IDM5YzQuNyA4LjIgMTEuNCAxNC43IDE5LjQgMTkuNGw4MC42LTEzOS42SDBjMCA5LjEgMi4zIDE4LjIgNyAyNi40eiIgc3R5bGU9ImZpbGw6IzAwNjZkYSIvPjxwYXRoIGQ9Ik0yNTYgMTczLjkgMTc1LjQgMzQuM2MtNy45IDQuNy0xNC43IDExLjEtMTkuNCAxOS40TDcgMzExLjdjLTQuNiA4LTcgMTcuMS03IDI2LjRoMTYxLjN6IiBzdHlsZT0iZmlsbDojMDBhYzQ3Ii8+PHBhdGggZD0iTTQzMS40IDQ3Ny43YzcuOS00LjcgMTQuNy0xMS4xIDE5LjQtMTkuNGw5LjQtMTYuMSA0NC45LTc3LjdjNC43LTguMiA3LTE3LjMgNy0yNi40SDM1MC43bDM0LjMgNjcuNHoiIHN0eWxlPSJmaWxsOiNlYTQzMzUiLz48cGF0aCBkPSJtMjU2IDE3My45IDgwLjYtMTM5LjZjLTcuOS00LjctMTctNy0yNi40LTdIMjAxLjhjLTkuNCAwLTE4LjUgMi42LTI2LjQgN3oiIHN0eWxlPSJmaWxsOiMwMDgzMmQiLz48cGF0aCBkPSJNMzUwLjcgMzM4LjFIMTYxLjNMODAuNiA0NzcuN2M3LjkgNC43IDE3IDcgMjYuNCA3aDI5OGM5LjQgMCAxOC41LTIuNiAyNi40LTd6IiBzdHlsZT0iZmlsbDojMjY4NGZjIi8+PHBhdGggZD0iTTQzMC41IDE4Mi43IDM1NiA1My43Yy00LjctOC4yLTExLjQtMTQuNy0xOS40LTE5LjRMMjU2IDE3My45bDk0LjcgMTY0LjJoMTYxYzAtOS4xLTIuMy0xOC4yLTctMjYuNHoiIHN0eWxlPSJmaWxsOiNmZmJhMDAiLz48L3N2Zz4=',
    dark: false,
    source:
      'https://raw.githubusercontent.com/homarr-labs/dashboard-icons/a3b1928ca23eb004d33577c7473474aeb0d58bef/svg/google-drive.svg',
    sha256: '963477d7e4a0b0d8865dd7aec8e27d8fd9c3a4b4f2e5b81f9df8581f9f2eca11'
  },
  {
    key: 'gmail',
    name: 'Gmail',
    category: 'Produtividade',
    method: 'OAuth 2.0 · Google',
    desc: 'Mensagens, pesquisa e comunicação.',
    scope: 'Escopos Gmail autorizados pela mesma identidade Google.',
    url: 'https://mail.google.com/',
    slug: 'gmail',
    logo: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHhtbDpzcGFjZT0icHJlc2VydmUiIHZpZXdCb3g9IjAgMCA1MTIgNTEyIj48cGF0aCBkPSJNMzQuOSA0NDhoODEuNVYyNTAuMkwwIDE2M3YyNTAuMkMwIDQzMi41IDE1LjcgNDQ4IDM0LjkgNDQ4IiBzdHlsZT0iZmlsbDojNDI4NWY0Ii8+PHBhdGggZD0iTTM5NS42IDQ0OGg4MS41YzE5LjMgMCAzNC45LTE1LjcgMzQuOS0zNC45VjE2M2wtMTE2LjQgODcuMyIgc3R5bGU9ImZpbGw6IzM0YTg1MyIvPjxwYXRoIGQ9Ik0zOTUuNiA5OXYxNTEuM0w1MTIgMTYzdi00Ni41YzAtNDMuMi00OS4zLTY3LjgtODMuOC00MS45IiBzdHlsZT0iZmlsbDojZmJiYzA0Ii8+PHBhdGggZD0iTTExNi40IDI1MC4yVjk5TDI1NiAyMDMuNyAzOTUuNiA5OXYxNTEuM0wyNTYgMzU1IiBzdHlsZT0iZmlsbDojZWE0MzM1Ii8+PHBhdGggZD0iTTAgMTE2LjRWMTYzbDExNi40IDg3LjNWOTlMODMuOCA3NC41QzQ5LjIgNDguNiAwIDczLjIgMCAxMTYuNCIgc3R5bGU9ImZpbGw6I2M1MjIxZiIvPjwvc3ZnPg==',
    dark: false,
    source:
      'https://raw.githubusercontent.com/homarr-labs/dashboard-icons/a3b1928ca23eb004d33577c7473474aeb0d58bef/svg/gmail.svg',
    sha256: 'deb93af828d913122be262cdc07c5cab6b5609a8e82c885b7d841b735fae167e'
  },
  {
    key: 'contabo',
    name: 'Contabo',
    category: 'Infraestrutura',
    method: 'OAuth 2.0 · API',
    desc: 'VPS, servidores, recursos e infraestrutura.',
    scope: 'Recursos da conta e operações autorizadas.',
    url: 'https://my.contabo.com/',
    slug: 'contabo',
    logo: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIGNsYXNzPSJsb2dvIiB2aWV3Qm94PSIwIDAgMTAwLjE1IDg1Ij48ZGVmcz48c3R5bGU+LmNscy0xe2ZpbGw6IzAwYWFlYn08L3N0eWxlPjwvZGVmcz48ZyBjbGFzcz0ibGF5ZXIiPjxwYXRoIGlkPSJzdmdfNyIgZD0iTTEzOS45NCA4NC40M2EyOS4wNSAyOS4wNSAwIDAgMC0yMC41OC04LjU0IDI5LjA3IDI5LjA3IDAgMCAwLTIwLjU5IDguNTRMOTIuMTMgOTFsNi4yMSA2LjIxIDYuNi02LjYxYTIwLjM2IDIwLjM2IDAgMCAxIDM0Ljc1IDE0LjQgMjAuMzcgMjAuMzcgMCAwIDEtMjAuMzUgMjAuMzcgMjAuMjcgMjAuMjcgMCAwIDEtMTEuODEtMy44MWwtLjE5LjE5cy00LjUgNC41Ny02IDYuMTJhMjkgMjkgMCAwIDAgMTggNi4yOCAyOS4xNCAyOS4xNCAwIDAgMCAyOS4xMS0yOS4xMyAyOSAyOSAwIDAgMC04LjUxLTIwLjU5IiBjbGFzcz0iY2xzLTEiIHRyYW5zZm9ybT0idHJhbnNsYXRlKC00OC4zIC00OS4xNSkiLz48cGF0aCBpZD0ic3ZnXzgiIGQ9Ik05MS44MyAxMTkuNDRhMjAuMjggMjAuMjggMCAwIDEtMTQuNCA2QTIwLjM3IDIwLjM3IDAgMCAxIDU3LjA4IDEwNWEyMC4zNSAyMC4zNSAwIDAgMSAyMC4zNS0yMC4zMiAyMC4yNiAyMC4yNiAwIDAgMSAxMS43NiAzLjc3bC4xNy0uMTggNi4xMS02LjExYTI5LjA4IDI5LjA4IDAgMCAwLTE4LTYuMjdBMjkuMTQgMjkuMTQgMCAwIDAgNDguMyAxMDVhMjkuMTIgMjkuMTIgMCAwIDAgMjkuMTEgMjkuMTJBMjkuMDcgMjkuMDcgMCAwIDAgOTggMTI1LjY1Yy40MS0uNCA2LjUxLTYuNiA2LjUxLTYuNmwtNi4yMS02LjIxeiIgc3R5bGU9ImZpbGw6I2ZmYjQwMCIgdHJhbnNmb3JtPSJ0cmFuc2xhdGUoLTQ4LjMgLTQ5LjE1KSIvPjxwYXRoIGlkPSJzdmdfOSIgZD0iTTc2LjI1IDcyYTIwLjI2IDIwLjI2IDAgMCAxIDE5LjMzLTE0LjA2IDIwLjI1IDIwLjI1IDAgMCAxIDE0LjM5IDYgMjAgMjAgMCAwIDEgNSA4LjM5IDMyIDMyIDAgMCAxIDMuNjUtLjI4SDEyMGEzNSAzNSAwIDAgMSA0LjA3LjMyQTI5IDI5IDAgMCAwIDk1LjYgNDkuMTVhMjkgMjkgMCAwIDAtMjguNyAyNC41N0EzMi45IDMyLjkgMCAwIDEgNzYuMjUgNzIiIGNsYXNzPSJjbHMtMSIgdHJhbnNmb3JtPSJ0cmFuc2xhdGUoLTQ4LjMgLTQ5LjE1KSIvPjwvZz48L3N2Zz4=',
    dark: false,
    source:
      'https://raw.githubusercontent.com/homarr-labs/dashboard-icons/a3b1928ca23eb004d33577c7473474aeb0d58bef/svg/contabo.svg',
    sha256: '6024aa1ba48b600e656e204bd3547f2dbfebf62c7c68d8418a40603f8bdf91c5'
  },
  {
    key: 'tailscale',
    name: 'Tailscale',
    category: 'Infraestrutura',
    method: 'OAuth · API',
    desc: 'Rede privada, dispositivos e acesso aos ambientes.',
    scope: 'Tailnet e capacidades selecionadas.',
    url: 'https://login.tailscale.com/admin',
    slug: 'tailscale',
    logo: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHhtbDpzcGFjZT0icHJlc2VydmUiIGlkPSJMYXllcl8xIiB4PSIwIiB5PSIwIiB2ZXJzaW9uPSIxLjEiIHZpZXdCb3g9IjAgMCA1MTIgNTEyIj48c3R5bGU+LnN0MHtvcGFjaXR5Oi4yO2VuYWJsZS1iYWNrZ3JvdW5kOm5ld308L3N0eWxlPjxwYXRoIGQ9Ik02NS42IDEyNy43YzM1LjMgMCA2My45LTI4LjYgNjMuOS02My45UzEwMC45IDAgNjUuNiAwIDEuOCAyOC42IDEuOCA2My45czI4LjYgNjMuOCA2My44IDYzLjgiIGNsYXNzPSJzdDAiLz48cGF0aCBkPSJNNjUuNiAzMTguMWMzNS4zIDAgNjMuOS0yOC42IDYzLjktNjMuOXMtMjguNi02My45LTYzLjktNjMuOVMxLjggMjE5IDEuOCAyNTQuMnMyOC42IDYzLjkgNjMuOCA2My45Ii8+PHBhdGggZD0iTTY1LjYgNTEyYzM1LjMgMCA2My45LTI4LjYgNjMuOS02My45cy0yOC42LTYzLjktNjMuOS02My45LTYzLjggMjguNy02My44IDYzLjlTMzAuNCA1MTIgNjUuNiA1MTIiIGNsYXNzPSJzdDAiLz48cGF0aCBkPSJNMjU3LjIgMzE4LjFjMzUuMyAwIDYzLjktMjguNiA2My45LTYzLjlzLTI4LjYtNjMuOS02My45LTYzLjktNjMuOSAyOC42LTYzLjkgNjMuOSAyOC42IDYzLjkgNjMuOSA2My45bTAgMTkzLjljMzUuMyAwIDYzLjktMjguNiA2My45LTYzLjlzLTI4LjYtNjMuOS02My45LTYzLjktNjMuOSAyOC42LTYzLjkgNjMuOSAyOC42IDYzLjkgNjMuOSA2My45Ii8+PHBhdGggZD0iTTI1Ny4yIDEyNy43YzM1LjMgMCA2My45LTI4LjYgNjMuOS02My45UzI5Mi41IDAgMjU3LjIgMHMtNjMuOSAyOC42LTYzLjkgNjMuOSAyOC42IDYzLjggNjMuOSA2My44bTE4OS4yIDBjMzUuMyAwIDYzLjktMjguNiA2My45LTYzLjlTNDgxLjYgMCA0NDYuNCAwYy0zNS4zIDAtNjMuOSAyOC42LTYzLjkgNjMuOXMyOC42IDYzLjggNjMuOSA2My44IiBjbGFzcz0ic3QwIi8+PHBhdGggZD0iTTQ0Ni40IDMxOC4xYzM1LjMgMCA2My45LTI4LjYgNjMuOS02My45cy0yOC42LTYzLjktNjMuOS02My45LTYzLjkgMjguNi02My45IDYzLjkgMjguNiA2My45IDYzLjkgNjMuOSIvPjxwYXRoIGQ9Ik00NDYuNCA1MTJjMzUuMyAwIDYzLjktMjguNiA2My45LTYzLjlzLTI4LjYtNjMuOS02My45LTYzLjktNjMuOSAyOC42LTYzLjkgNjMuOSAyOC42IDYzLjkgNjMuOSA2My45IiBjbGFzcz0ic3QwIi8+PC9zdmc+',
    dark: false,
    source:
      'https://raw.githubusercontent.com/homarr-labs/dashboard-icons/a3b1928ca23eb004d33577c7473474aeb0d58bef/svg/tailscale.svg',
    sha256: 'cfa3645dcf2f595b9219cf8b0a67beced7fb0f025425859820ba044d1041ad98'
  },
  {
    key: 'openai',
    name: 'OpenAI',
    category: 'Inteligência',
    method: 'API Key · projeto',
    desc: 'Modelos, agentes e consumo de API.',
    scope: 'Projeto e chave com escopo definido.',
    url: 'https://platform.openai.com/settings/organization/projects',
    slug: 'openai',
    logo: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI4MDAiIGhlaWdodD0iODAwIiB2aWV3Qm94PSIwIDAgMjQgMjQiPjxwYXRoIGQ9Ik0yMi4yODIgOS44MjFhNiA2IDAgMCAwLS41MTYtNC45MSA2LjA1IDYuMDUgMCAwIDAtNi41MS0yLjlBNi4wNjUgNi4wNjUgMCAwIDAgNC45ODEgNC4xOGE2IDYgMCAwIDAtMy45OTggMi45IDYuMDUgNi4wNSAwIDAgMCAuNzQzIDcuMDk3IDUuOTggNS45OCAwIDAgMCAuNTEgNC45MTEgNi4wNSA2LjA1IDAgMCAwIDYuNTE1IDIuOUE2IDYgMCAwIDAgMTMuMjYgMjRhNi4wNiA2LjA2IDAgMCAwIDUuNzcyLTQuMjA2IDYgNiAwIDAgMCAzLjk5Ny0yLjkgNi4wNiA2LjA2IDAgMCAwLS43NDctNy4wNzNNMTMuMjYgMjIuNDNhNC40OCA0LjQ4IDAgMCAxLTIuODc2LTEuMDRsLjE0MS0uMDgxIDQuNzc5LTIuNzU4YS44LjggMCAwIDAgLjM5Mi0uNjgxdi02LjczN2wyLjAyIDEuMTY4YS4wNy4wNyAwIDAgMSAuMDM4LjA1MnY1LjU4M2E0LjUwNCA0LjUwNCAwIDAgMS00LjQ5NCA0LjQ5NE0zLjYgMTguMzA0YTQuNDcgNC40NyAwIDAgMS0uNTM1LTMuMDE0bC4xNDIuMDg1IDQuNzgzIDIuNzU5YS43Ny43NyAwIDAgMCAuNzggMGw1Ljg0My0zLjM2OXYyLjMzMmEuMDguMDggMCAwIDEtLjAzMy4wNjJMOS43NCAxOS45NWE0LjUgNC41IDAgMCAxLTYuMTQtMS42NDZNMi4zNCA3Ljg5NmE0LjUgNC41IDAgMCAxIDIuMzY2LTEuOTczVjExLjZhLjc3Ljc3IDAgMCAwIC4zODguNjc3bDUuODE1IDMuMzU0LTIuMDIgMS4xNjhhLjA4LjA4IDAgMCAxLS4wNzEgMGwtNC44My0yLjc4NkE0LjUwNCA0LjUwNCAwIDAgMSAyLjM0IDcuODcyem0xNi41OTcgMy44NTUtNS44MzMtMy4zODdMMTUuMTE5IDcuMmEuMDguMDggMCAwIDEgLjA3MSAwbDQuODMgMi43OTFhNC40OTQgNC40OTQgMCAwIDEtLjY3NiA4LjEwNXYtNS42NzhhLjc5Ljc5IDAgMCAwLS40MDctLjY2N20yLjAxLTMuMDIzLS4xNDEtLjA4NS00Ljc3NC0yLjc4MmEuNzguNzggMCAwIDAtLjc4NSAwTDkuNDA5IDkuMjNWNi44OTdhLjA3LjA3IDAgMCAxIC4wMjgtLjA2MWw0LjgzLTIuNzg3YTQuNSA0LjUgMCAwIDEgNi42OCA0LjY2em0tMTIuNjQgNC4xMzUtMi4wMi0xLjE2NGEuMDguMDggMCAwIDEtLjAzOC0uMDU3VjYuMDc1YTQuNSA0LjUgMCAwIDEgNy4zNzUtMy40NTNsLS4xNDIuMDhMOC43MDQgNS40NmEuOC44IDAgMCAwLS4zOTMuNjgxem0xLjA5Ny0yLjM2NSAyLjYwMi0xLjUgMi42MDcgMS41djIuOTk5bC0yLjU5NyAxLjUtMi42MDctMS41WiIvPjwvc3ZnPg==',
    dark: false,
    source:
      'https://raw.githubusercontent.com/homarr-labs/dashboard-icons/a3b1928ca23eb004d33577c7473474aeb0d58bef/svg/openai.svg',
    sha256: '8a6030406f34ee761c3d60dd95cc49af8c3ca1c9f45b61a3d8648d60c91cba62'
  }
]
// Provider metadata is retained solely as administrative links, not connection state.
export const connectionSearchTerms = PROVIDERS.flatMap(p => [p.name, p.method, p.category, p.desc])

/** The administration surface mounts the actual Hermes connector owner, not a second catalog,
 * OAuth flow, store or gateway. Query keys and mutations remain scoped to the same profile. */
export default function Connections({ onTab }: { onTab: (tab: string) => void }) {
  return (
    <section aria-label="Contas e conexões" className="connections-section">
      <Card className="connection-hero">
        <CardContent className="connection-hero-inner">
          <div className="connection-hero-main">
            <span className="connection-emblem">
              <Link2 size={25} strokeWidth={1.6} />
            </span>
            <div>
              <div className="eyebrow">CENTRALDARK · CONEXÕES</div>
              <h2>Contas / Conexões</h2>
              <p>
                Gerencie as conexões do mesmo runtime nativo. Contas, MCP e ferramentas de plugins por perfil e gateway.
              </p>
            </div>
          </div>
          <div className="connection-actions">
            <Button onClick={() => onTab('Cofre / Credenciais')} variant="outline">
              <KeyRound size={16} /> Cofre
            </Button>
            <Button aria-label="Abrir HUB · integração pendente" disabled size="sm" variant="outline">
              Abrir HUB <ExternalLink size={14} />
            </Button>
          </div>
        </CardContent>
      </Card>
      <div className="connection-catalog cdos-runtime-connectors" data-slot="cdos-runtime-connectors">
        <div className="connection-catalog-heading">
          <div>
            <h3>Conexões do runtime</h3>
            <p>
              O mesmo catálogo, contas e estado da área de conectores nativa. Selecione o mesmo perfil para consultar as
              mesmas conexões.
            </p>
          </div>
          <label>
            Perfil
            <select disabled>
              <option>Não conectado</option>
            </select>
          </label>
        </div>
        <div className="connection-grid">
          {PROVIDERS.map(provider => (
            <Card key={provider.key}>
              <CardContent>
                <div className="connection-hero-main">
                  <span className="connection-emblem">
                    <img alt="" height={24} src={provider.logo} width={24} />
                  </span>
                  <div>
                    <strong>{provider.name}</strong>
                    <p>{provider.desc}</p>
                    <small>Integração pendente</small>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
      <Card className="connection-foot">
        <CardContent className="connection-foot-inner">
          <ShieldCheck size={22} />
          <div>
            <strong>Um runtime. Um estado de conexão por perfil.</strong>
            <p>
              A autorização e os dados das contas permanecem no fluxo nativo; links externos não comprovam uma conexão.
            </p>
          </div>
        </CardContent>
      </Card>
      <details className="cdos-runtime-provider-links">
        <summary>Painéis externos dos provedores (referências administrativas)</summary>
        <div className="connection-grid">
          {PROVIDERS.map(provider => (
            <Button aria-label={provider.name + ' · integração pendente'} disabled key={provider.key} variant="outline">
              <span>{provider.name}</span>
              <ExternalLink size={14} />
            </Button>
          ))}
        </div>
      </details>
    </section>
  )
}
