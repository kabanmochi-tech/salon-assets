"use client";

import { useEffect, useState } from "react";
import { NOTE_96_URL } from "@/lib/public";

const STAGES = [
  { id: "open", no: "01", name: "開拓" },
  { id: "buy", no: "02", name: "購入" },
  { id: "loan", no: "03", name: "融資" },
  { id: "full", no: "04", name: "満室・家賃上げ" },
  { id: "exit", no: "05", name: "売却" },
] as const;

type StageId = (typeof STAGES)[number]["id"];

const FOLDERS = [
  {
    id: "vendor",
    no: "01",
    name: "業者の開拓セット",
    where: "工程① 開拓",
    body: "業者への第一報を、5分でコピーして始められます。",
    stages: ["open"] as StageId[],
    common: false,
  },
  {
    id: "buy",
    no: "02",
    name: "購入セット",
    where: "工程② 購入",
    body: "購入の工程で開くフォルダです。",
    stages: ["buy"] as StageId[],
    common: false,
  },
  {
    id: "loan",
    no: "03",
    name: "融資獲得セット",
    where: "工程③ 融資",
    body: "融資の工程で開くフォルダです。",
    stages: ["loan"] as StageId[],
    common: false,
  },
  {
    id: "full",
    no: "04",
    name: "満室経営・家賃上げセット",
    where: "工程④ 満室・家賃上げ",
    body: "満室・家賃上げの工程で開くフォルダです。",
    stages: ["full"] as StageId[],
    common: false,
  },
  {
    id: "exit",
    no: "05",
    name: "売却セット",
    where: "工程⑤ 売却",
    body: "売却の工程で開くフォルダです。",
    stages: ["exit"] as StageId[],
    common: false,
  },
  {
    id: "script",
    no: "06",
    name: "電話・メールの依頼スクリプト",
    where: "全工程の共通ツール",
    body: "電話とメールの依頼に使う、全工程共通のフォルダです。",
    stages: ["open", "buy", "loan", "full", "exit"] as StageId[],
    common: true,
  },
  {
    id: "urls",
    no: "07",
    name: "必須お役立ちURL集",
    where: "全工程の共通ツール",
    body: "全工程で使うURLをまとめた、共通のフォルダです。",
    stages: ["open", "buy", "loan", "full", "exit"] as StageId[],
    common: true,
  },
] as const;

type FolderId = (typeof FOLDERS)[number]["id"];

export function StickyBuy() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const hero = document.querySelector(".s96-hero");
    if (!hero) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(!entry.isIntersecting), { threshold: 0 });
    observer.observe(hero);
    return () => observer.disconnect();
  }, []);

  return (
    <aside className={visible ? "s96-sticky is-on" : "s96-sticky"} aria-label="購入" aria-hidden={visible ? undefined : true}>
      <strong>9,973円（税込）</strong>
      <a className="btn btn-light" href={NOTE_96_URL} target="_blank" rel="noreferrer">
        noteで今すぐ96ファイルを手に入れる
      </a>
    </aside>
  );
}

export function SeminarShelf() {
  const [current, setCurrent] = useState<FolderId>("vendor");
  const folder = FOLDERS.find((item) => item.id === current) ?? FOLDERS[0];

  function selectStage(stageId: StageId) {
    const match = FOLDERS.find((item) => !item.common && item.stages.includes(stageId));
    if (match) setCurrent(match.id);
  }

  return (
    <div className="s96-shelf">
      <ol className="s96-flow">
        {STAGES.map((stage) => {
          const on = folder.stages.includes(stage.id);
          return (
            <li key={stage.id}>
              <button
                type="button"
                className={on ? "s96-stage is-on" : "s96-stage"}
                aria-pressed={on}
                onClick={() => selectStage(stage.id)}
              >
                <em>{stage.no}</em>
                <strong>{stage.name}</strong>
              </button>
            </li>
          );
        })}
      </ol>
      <div className="s96-common">
        <p>全工程で使う共通ツール</p>
        <div>
          {FOLDERS.filter((item) => item.common).map((item) => (
            <button
              key={item.id}
              type="button"
              className={current === item.id ? "is-on" : ""}
              aria-pressed={current === item.id}
              onClick={() => setCurrent(item.id)}
            >
              {item.no} {item.name}
            </button>
          ))}
        </div>
      </div>
      <div className="s96-desk">
        <div className="s96-folders" role="tablist" aria-label="7つの資料フォルダ">
          {FOLDERS.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              id={`folder-${item.id}`}
              aria-selected={current === item.id}
              aria-controls="folder-detail"
              className={current === item.id ? "is-on" : ""}
              onClick={() => setCurrent(item.id)}
            >
              <i aria-hidden="true" />
              <span>
                <small>{item.no}</small>
                {item.name}
              </span>
            </button>
          ))}
        </div>
        <div
          className="s96-detail"
          id="folder-detail"
          role="tabpanel"
          aria-labelledby={`folder-${folder.id}`}
        >
          <p className="s96-where">{folder.where}</p>
          <h3>{folder.name}</h3>
          <p>{folder.body}</p>
          <div className="s96-lock">
            <span aria-hidden="true">鍵</span>
            <strong>購入後に96ファイルすべて解放</strong>
            <p>ファイルの名前は、このページには出していません。購入後、有料エリアの受取リンクから開きます。</p>
          </div>
        </div>
      </div>
    </div>
  );
}
