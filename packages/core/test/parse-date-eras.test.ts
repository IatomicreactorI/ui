import { describe, expect, test } from "vitest"
import { parseDate } from "../src/foundation/date/parse"

describe("parseDate", () => {
  test.each([
    ["ja-JP-u-ca-japanese", "R8/10/16", "2026-10-16"],
    ["ja-JP-u-ca-japanese", "令和8年10月16日", "2026-10-16"],
    ["ja-JP-u-ca-japanese", "平成31年4月30日", "2019-04-30"],
    ["ja-JP-u-ca-japanese", "令和元年10月16日", "2019-10-16"],
    ["ja-JP-u-ca-japanese", "平成元年1月8日", "1989-01-08"],
    ["zh-TW-u-ca-roc", "民國115/10/16", "2026-10-16"],
    ["en-US-u-ca-buddhist", "10/16/2569 BE", "2026-10-16"],
    ["ar-u-ca-roc", "5/1/115 جمهورية الصي", "2026-01-05"],
    ["haw", "5/i/26", "2026-01-05"],
    ["haw", "16/x/26", "2026-10-16"],
  ])(
    "reads a year in its era or a month in letters: %s %s",
    (locale, text, date) => {
      expect(parseDate(text, locale, { referenceDate: "2026-06-01" })).toBe(
        date
      )
    }
  )

  test.each([
    ["pt", "sexta-feira, 16 de outubro de 2026", "2026-10-16"],
    ["fa", "۵ ژانویهٔ ۲۰۲۶", "2026-01-05"],
    ["he", "16 באוק׳ 2026", "2026-10-16"],
    ["ja-JP-u-ca-japanese", "令和元年5月1日水曜日", "2019-05-01"],
    ["de-u-ca-buddhist", "16.10.2569 BE", "2026-10-16"],
    ["de-u-ca-buddhist", "16.10.69 BE", "2026-10-16"],
    ["zu-ZA", "10.16.26", "2026-10-16"],
    ["zu-ZA", "10.16.2026", "2026-10-16"],
    ["zu-ZA", "2026.10.16", "2026-10-16"],
  ])("reads a date as the locale writes it: %s %s", (locale, text, date) => {
    expect(parseDate(text, locale, { referenceDate: "2026-01-01" })).toBe(date)
  })

  test.each([
    ["ja-JP-u-ca-japanese", "平成31年5月1日"],
    ["zh-TW-u-ca-roc", "民國前1/10/16"],
  ])("refuses a date outside its era: %s %s", (locale, text) => {
    expect(parseDate(text, locale)).toBeUndefined()
  })

  // German cuts the ROC year to two digits in short dates, so "14" could be
  // 1925 or 2025.
  test.each([
    ["de-u-ca-roc", "23. August 14 Minguo"],
    ["de-u-ca-roc", "23.08.14 Minguo"],
  ])("refuses a year its era makes ambiguous: %s %s", (locale, text) => {
    expect(
      parseDate(text, locale, { referenceDate: "2026-12-22" })
    ).toBeUndefined()
  })
})
