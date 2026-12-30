/**
 * The redesigned shell's per-module copy (`app/**\/*-copy.ts`) and language packs.
 *
 * Those modules keep one dictionary per bundled locale instead of catalog keys. `redesignCopy`
 * wraps such a dictionary in a resolver that also layers every registered pack's
 * `redesign.<namespace>.*` strings over it (`<lang>.desktop.yaml`, `registerAppLocale`), so a
 * pack translates the redesign the way it translates the catalog. A language Hermes does not
 * bundle starts from English. Only keys the English copy has are taken; a pack string where
 * English has a function becomes a positional `{0}`/`{1}` formatter, and an indexed key
 * (`rows.0`) replaces that tuple slot. Each resolver carries its namespace and English copy so
 * `npm run i18n:keys` exports the keys for `hermes plugins validate` (`./redesign-copy-keys`).
 */

import {
  type FlatMessages,
  formatPositional,
  isRecord,
  mergeTranslations,
  type TranslationOverride,
  unflattenMessages
} from '@hermes/shared/i18n'

import { isBundledLocale } from './catalog'
import ptBrMessages from './pt-br.messages.json'
import { ptBrRedesignTyped } from './pt-br.redesign'
import { $appLocaleVersion, registeredTranslations } from './registry'
import type { BundledLocale } from './types'

/** Top-level pack key the redesign's copy modules live under. */
export const REDESIGN_COPY_ROOT = 'redesign'

export interface RedesignCopy<T> {
  (locale: string): T
  /** The English dictionary: the key set a pack can translate. */
  readonly english: T
  /** This module's segment under `redesign.` in a pack. */
  readonly namespace: string
}

function mergeCopy<T>(base: T, layer: unknown): T {
  if (typeof base === 'function') {
    return (typeof layer === 'string' ? (...args: unknown[]) => formatPositional(layer, args) : base) as T
  }

  if (typeof base === 'string') {
    return (typeof layer === 'string' ? layer : base) as T
  }

  if (Array.isArray(base) && isRecord(layer)) {
    return base.map((value, index) =>
      Object.hasOwn(layer, String(index)) ? mergeCopy(value, layer[index]) : value
    ) as T
  }

  if (isRecord(base) && isRecord(layer)) {
    const out: Record<string, unknown> = { ...base }

    for (const [key, value] of Object.entries(layer)) {
      if (Object.hasOwn(base, key)) {
        out[key] = mergeCopy(base[key], value)
      }
    }

    return out as T
  }

  return base
}

/** A pack layer's text leaves as dotted paths (tuple slots by index). */
function flattenLeaves(tree: unknown, prefix: string, out: FlatMessages): FlatMessages {
  if (typeof tree === 'string') {
    out[prefix] = tree
  } else if (Array.isArray(tree) || isRecord(tree)) {
    for (const [key, value] of Object.entries(tree)) {
      flattenLeaves(value, prefix ? `${prefix}.${key}` : key, out)
    }
  }

  return out
}

/** Each pack's `redesign.<namespace>` slice, re-split against this module's English: the registry
 *  split pack keys on every dot, but some copy keys carry dots of their own (`display.personality`). */
function packLayers(locale: string, namespace: string, english: unknown): Record<string, unknown>[] {
  return registeredTranslations(locale).flatMap(tree => {
    const root = tree[REDESIGN_COPY_ROOT]
    const layer = isRecord(root) ? root[namespace] : undefined

    return layer === undefined ? [] : [unflattenMessages(flattenLeaves(layer, '', {}), english)]
  })
}

/** PT-BR is compiled with the app, including dynamic copy. Resolve it before
 * a plugin or gateway can load, so module-level menus have a complete base. */
function bundledPortuguese<T>(namespace: string, base: T, english: unknown): T {
  const prefix = `${REDESIGN_COPY_ROOT}.${namespace}.`
  const flat: FlatMessages = Object.fromEntries(
    Object.entries(ptBrMessages)
      .filter(([key]) => key.startsWith(prefix))
      .map(([key, value]) => [key.slice(prefix.length), value])
  )
  const typed = (ptBrRedesignTyped as Record<string, unknown>)[namespace]
  if (Object.keys(flat).length === 0 && typed === undefined) {
    return base
  }
  const text = mergeCopy(base, unflattenMessages(flat, english))

  return mergeTranslations(text, typed as TranslationOverride<T> | undefined)
}

/** A copy module's resolver: the bundled dictionary for `locale` (English otherwise), with
 *  registered packs layered on. Memoized per locale and registry version, so a render reading it
 *  once per row does no work until a pack arrives or leaves. */
export function redesignCopy<D extends { en: unknown } & Partial<Record<BundledLocale, unknown>>>(
  namespace: string,
  dictionaries: D
): RedesignCopy<D['en']> {
  const resolved = new Map<string, { value: D['en']; version: number }>()

  const resolve = (locale: string): D['en'] => {
    const version = $appLocaleVersion.get()
    const cached = resolved.get(locale)

    if (cached?.version === version) {
      return cached.value
    }

    const selected = dictionaries[isBundledLocale(locale) ? locale : 'en'] ?? dictionaries.en
    const base =
      locale === 'pt-br' ? bundledPortuguese(namespace, selected as D['en'], dictionaries.en) : (selected as D['en'])
    // No pack for this language leaves the bundled dictionary itself, same object as before.
    const value = packLayers(locale, namespace, dictionaries.en).reduce<D['en']>(
      (merged, layer) => mergeCopy(merged, layer),
      base
    )

    resolved.set(locale, { value, version })

    return value
  }

  return Object.assign(resolve, { english: dictionaries.en as D['en'], namespace })
}
