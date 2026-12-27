/**
 * ゲームデータ整合性テスト
 *
 * 名称マッピングに登録したセット・キャラクターに対応する画像（PNG）が
 * public/ に揃っていることと、バージョン追加分の登録漏れがないことを検証する。
 */

import { existsSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { ARTIFACT_SET_GROUPS, ARTIFACT_SET_NAMES, CHARACTER_NAMES, SLOT_NAMES } from '../constants'

const PUBLIC_DIR = path.resolve(__dirname, '../../../public')

/** ゲーム内に「理の冠」しか存在しないセット */
const CIRCLET_ONLY_SETS = new Set([
  'PrayersForDestiny',
  'PrayersForIllumination',
  'PrayersForWisdom',
  'PrayersToSpringtime',
])

describe('ゲームデータと画像の整合性', () => {
  it('全聖遺物セットに実在する部位すべての画像が存在する', () => {
    const missing = Object.keys(ARTIFACT_SET_NAMES).flatMap((setKey) =>
      Object.keys(SLOT_NAMES)
        .filter((slotKey) => slotKey === 'circlet' || !CIRCLET_ONLY_SETS.has(setKey))
        .map((slotKey) => `artifacts/${setKey}/${slotKey}.png`)
        .filter((file) => !existsSync(path.join(PUBLIC_DIR, file))),
    )
    expect(missing).toEqual([])
  })

  it('全キャラクターにアイコン画像が存在する', () => {
    const missing = Object.keys(CHARACTER_NAMES)
      .map((charKey) => `chars/${charKey}.png`)
      .filter((file) => !existsSync(path.join(PUBLIC_DIR, file)))
    expect(missing).toEqual([])
  })

  it('グループ定義のセットキーはすべて名称が登録されている', () => {
    const unknown = ARTIFACT_SET_GROUPS.flatMap((group) => group.keys).filter(
      (key) => !(key in ARTIFACT_SET_NAMES),
    )
    expect(unknown).toEqual([])
  })
})

describe('Ver.7.3 までの追加データ', () => {
  it.each([
    ['HeartOfTheFurnace', '炉炎溶錬の心', 'サブアタッカー用'],
    ['EpochalAdvent', '創始の遺物', 'メインアタッカー用(v4以降)'],
    ['EmpyreanSojourn', '遥天奉翠華引', 'サブアタッカー用'],
  ])('聖遺物セット %s が登録されている', (key, name, groupLabel) => {
    expect(ARTIFACT_SET_NAMES[key]).toBe(name)
    const group = ARTIFACT_SET_GROUPS.find((g) => g.keys.includes(key))
    expect(group?.label).toBe(groupLabel)
  })

  it.each([
    ['Linnea', 'リンネア'],
    ['Lohen', 'ローエン'],
    ['Nicole', 'ニコ'],
    ['Prune', 'プルーネ'],
    ['Sandrone', 'サンドローネ'],
    ['Alyosha', 'アリョーシャ'],
    ['Odette', 'オデット'],
    ['Vesna', 'ヴェスナ'],
    ['Vodyanitsa', 'ヴォジャニーツァ'],
    ['Mitya', 'ミティヤ'],
    ['Valeriy', 'バレリー'],
    ['Anastasya', 'アナスターシャ'],
    ['Danica', 'ダニカ'],
  ])('キャラクター %s が登録されている', (key, name) => {
    expect(CHARACTER_NAMES[key]).toBe(name)
  })
})
