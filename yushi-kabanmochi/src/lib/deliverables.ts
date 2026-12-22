/** Public deliverable lists. Keep these free of the six banned words. */

export const LIGHT_PLAN_LABEL = "ライトプラン";
export const PREMIUM_PLAN_LABEL = "プレミアムプラン";
export const LIGHT_PLAN_FULL = "ライトプラン（事業計画パック）";
export const PREMIUM_PLAN_FULL = "プレミアムプラン（新規開拓フルセット）";
export const PREMIUM_DOC_COUNT = 6;
export const SAMPLE_LABEL = "サンプル（実例イメージ）";

export const LIGHT_CHOICES = [
  {
    id: "koko-startup",
    no: "01",
    title: "公庫の創業計画書と事業計画",
    audience: "日本政策金融公庫向け",
    countLabel: "対象の資料 2点",
    docs: ["創業計画書", "事業計画（収支の裏づけ）"],
    when: "これから事業を始めるとき。公庫へ出す創業計画書と、その数字の裏づけになる事業計画を、ご自身で1セット書き上げるところまでサポートします。",
  },
  {
    id: "shinkin-equipment",
    no: "02",
    title: "信金・信組に持っていく設備資金の事業計画",
    audience: "信用金庫・信用組合向け",
    countLabel: "対象の資料 2点",
    docs: ["設備資金の事業計画書", "資金使途・返済の表"],
    when: "物件の購入、建築、リフォームなど、設備の資金を信用金庫・信用組合へ相談するとき。",
  },
  {
    id: "shinkin-working",
    no: "03",
    title: "信金・信組に持っていく運転資金の事業計画",
    audience: "信用金庫・信用組合向け",
    countLabel: "対象の資料 2点",
    docs: ["運転資金の事業計画書", "資金繰り・返済の表"],
    when: "修繕、入居の促進、税金の支払いなど、事業を回す資金を信用金庫・信用組合へ相談するとき。",
  },
] as const;

export const PREMIUM_DOCS = [
  {
    no: "01",
    id: "profile",
    title: "法人概要書・会社紹介シート",
    text: "屋号、事業の柱、強みを1枚で読める表紙つきの紹介資料です。",
  },
  {
    no: "02",
    id: "highlight",
    title: "決算書ハイライト＆アピールポイント整理シート",
    text: "直近の決算から、金融機関が見る数字と伝えたい点を抜き出すシートです。",
  },
  {
    no: "03",
    id: "plan",
    title: "事業計画書・収支シミュレーション",
    text: "設備・運転・創業のどれにも使える、5年の収支と返済の表です。",
  },
  {
    no: "04",
    id: "assets",
    title: "所有物件・保有資産一覧",
    text: "レントロールと借入の一覧を、同じ並びで読める形に整えるシートです。",
  },
  {
    no: "05",
    id: "funds",
    title: "資金使途・返済原資サマリー",
    text: "何に使い、何で返すかを、面談の最初に渡せる1枚にまとめるシートです。",
  },
  {
    no: "06",
    id: "qa",
    title: "新規面談用 想定Q&A・持ち込みチェックリスト",
    text: "聞かれそうな問いと、当日持っていく書類の確認欄です。",
  },
] as const;

export type LightChoiceId = (typeof LIGHT_CHOICES)[number]["id"];
export type PremiumDocId = (typeof PREMIUM_DOCS)[number]["id"];
