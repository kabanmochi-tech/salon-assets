"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { CopyButton } from "@/components/copy-button";
import type { ApplicationRow, EventRow } from "@/lib/applications";
import { daysUntil, formatYmd, reviewDueDate } from "@/lib/due";
import { formatTokyo } from "@/lib/format";
import { byUrgency, nextAction, URGENCY_LABEL, type Urgency } from "@/lib/next-action";
import { mailtoHref, messageTemplates } from "@/lib/templates";
import {
  DELIVERY_LABEL,
  ENTITY_LABEL,
  PAYMENT_LABEL,
  REVIEW_TERM,
  STATUSES,
  isAppStatus,
  planById,
  planKindLabelFromConsultation,
  priceLabel,
  statusLabel,
  type DeliveryStatus,
} from "@/lib/public";

const ERRORS: Record<string, string> = {
  bad: "パスワードが違います。",
  unset: "管理用パスワードがまだ設定されていません。",
  rate: "試行が続いています。しばらくしてから再度お試しください。",
  status: "保存できませんでした。日付の形式と入力内容を確認してください。",
  resend: "再送できませんでした。下の「オーナー通知」の欄でエラーの内容を確認してください。",
  mailunset: "受付確認メールの送信設定（RESEND_API_KEY、RESEND_FROM_EMAIL）がまだありません。",
};

const NOTICES: Record<string, string> = {
  saved: "保存しました。",
  step: "記録しました。次にやることを更新しました。",
  resent: "オーナー通知を再送しました。",
  mail: "受付確認メールを再送しました。",
};

type Board = {
  ok: boolean;
  authed: boolean;
  configured: boolean;
  stats: { total: number; attention: number; byStatus: Record<string, number> };
  rows: ApplicationRow[];
  events: Record<string, EventRow[]>;
};

function badgeClass(status: DeliveryStatus | null): string {
  if (status === "sent") return "badge badge-ok";
  if (status === "failed") return "badge badge-bad";
  if (status === "pending") return "badge badge-wait";
  return "badge";
}

function deliveryLabel(status: DeliveryStatus | null): string {
  return status ? DELIVERY_LABEL[status] : "記録なし";
}

const URGENCY_BADGE: Record<Urgency, string> = {
  now: "badge badge-bad",
  soon: "badge badge-wait",
  wait: "badge",
  done: "badge badge-ok",
};

function NextStep({ row, back }: { row: ApplicationRow; back: string }) {
  const action = nextAction(row);
  if (action.urgency === "done") return null;
  return (
    <div className={`next-step next-step-${action.urgency}`}>
      <p>
        <span className={URGENCY_BADGE[action.urgency]}>{URGENCY_LABEL[action.urgency]}</span> <strong>次にやること：{action.label}</strong>
        <br />
        <span className="fine">{action.detail}</span>
      </p>
      {action.quick ? (
        <form method="post" action={`/api/admin/applications/${row.id}`}>
          <input type="hidden" name="quick" value={action.quick} />
          <input type="hidden" name="back" value={back} />
          <button className="btn btn-navy btn-small" type="submit">
            {action.quickLabel}
          </button>
        </form>
      ) : null}
    </div>
  );
}

function Templates({ row }: { row: ApplicationRow }) {
  const templates = messageTemplates(row);
  return (
    <details className="templates">
      <summary>連絡文のテンプレート（{templates.length}通）</summary>
      <p className="fine">いまの段階に合う文面を先頭に出しています。コピーして公式LINEに貼るか、メールを開いて送れます。送る前に内容をご確認ください。</p>
      {templates.map((template) => (
        <div className="template" key={template.id}>
          <h3>{template.title}</h3>
          <pre className="line-template-text">{template.body}</pre>
          <div className="hero-actions">
            <CopyButton text={template.body} label="文面をコピー" className="btn btn-ghost btn-small" />
            <a className="btn btn-ghost btn-small" href={mailtoHref(row.email, template)}>
              メールを開く
            </a>
          </div>
        </div>
      ))}
    </details>
  );
}

function DueLine({ row }: { row: ApplicationRow }) {
  const due = reviewDueDate(row.plan, row.materials_received_at);
  const term = REVIEW_TERM[row.plan]?.label ?? "";
  if (!due) return <p className="fine">書類作成納期目安：資料受領日を入れると自動で計算します（{term}）。</p>;
  if (row.status === "done") return <p className="fine">書類作成納期目安：{formatYmd(due)}（完了済）</p>;
  const left = daysUntil(due);
  const text = left > 0 ? `あと${left}日` : left === 0 ? "本日が期限" : `${-left}日超過`;
  return (
    <p className={left < 0 ? "due due-over" : left <= 3 ? "due due-soon" : "due"}>
      書類作成納期目安：<strong>{formatYmd(due)}</strong>（{text}／{term}）
    </p>
  );
}

export function AdminConsole() {
  const params = useSearchParams();
  const message = params.get("e") && ERRORS[params.get("e")!] ? ERRORS[params.get("e")!] : "";
  const notice = params.get("m") && NOTICES[params.get("m")!] ? NOTICES[params.get("m")!] : "";
  const q = (params.get("q") ?? "").trim().slice(0, 100);
  const status = params.get("status") && isAppStatus(params.get("status")!) ? params.get("status")! : "";
  const attention = params.get("attn") === "1";
  const todo = params.get("todo") === "1";
  const filtered = q !== "" || status !== "" || attention || todo;
  const [board, setBoard] = useState<Board | null>(null);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    const query = new URLSearchParams();
    if (q) query.set("q", q);
    if (status) query.set("status", status);
    if (attention) query.set("attn", "1");
    const suffix = query.toString();
    let cancelled = false;
    fetch(`/api/admin/applications${suffix ? `?${suffix}` : ""}`, { credentials: "same-origin", cache: "no-store" })
      .then(async (response) => {
        const data = (await response.json()) as Board;
        if (!cancelled) setBoard(data);
      })
      .catch(() => {
        if (!cancelled) setLoadError("一覧を読み込めませんでした。時間をおいて再度お試しください。");
      });
    return () => {
      cancelled = true;
    };
  }, [q, status, attention]);

  const back = useMemo(() => {
    const backParams = new URLSearchParams();
    if (q) backParams.set("q", q);
    if (status) backParams.set("status", status);
    if (attention) backParams.set("attn", "1");
    if (todo) backParams.set("todo", "1");
    return backParams.toString();
  }, [q, status, attention, todo]);

  if (loadError) {
    return (
      <section className="wrap">
        <p className="form-alert">{loadError}</p>
      </section>
    );
  }

  if (!board) {
    return (
      <section className="wrap">
        <p>読み込み中です。</p>
      </section>
    );
  }

  if (!board.authed) {
    return (
      <section className="wrap">
        <form className="form login" method="post" action="/api/admin/login">
          <p className="kicker">管理</p>
          <h1>申込一覧</h1>
          <p className="help">申込内容の確認用です。管理用パスワードが必要です。</p>
          {message ? <p className="form-alert">{message}</p> : null}
          {!board.configured ? <p className="form-alert">管理用パスワードがまだ設定されていません。</p> : null}
          <label className="field">
            パスワード
            <input type="password" name="password" autoComplete="current-password" required maxLength={200} />
          </label>
          <button className="btn btn-navy" type="submit">
            ログイン
          </button>
        </form>
      </section>
    );
  }

  const { stats, events } = board;
  const urgent = board.rows.filter((row) => {
    const urgency = nextAction(row).urgency;
    return urgency === "now" || urgency === "soon";
  });
  const nowCount = urgent.filter((row) => nextAction(row).urgency === "now").length;
  const rows = todo ? byUrgency(urgent) : board.rows;

  return (
    <section className="wrap">
      <div className="ledger">
        <div className="admin-top">
          <div>
            <p className="kicker">管理</p>
            <h1>申込一覧</h1>
          </div>
          <div className="hero-actions">
            <a className="btn btn-ghost" href="/api/admin/export">
              CSVを書き出す
            </a>
            <a className="btn btn-ghost" href="/api/admin/backup" title="申込と履歴の全データを1つのファイルに保存します">
              バックアップを保存
            </a>
            <form method="post" action="/api/admin/logout">
              <button className="btn btn-navy" type="submit">
                ログアウト
              </button>
            </form>
          </div>
        </div>
        {message ? (
          <p className="form-alert" role="alert">
            {message}
          </p>
        ) : null}
        {notice ? (
          <p className="form-note" role="status">
            {notice}
          </p>
        ) : null}
        {stats.attention > 0 ? (
          <p className="form-alert" role="alert">
            通知が届いていない申込が{stats.attention}件あります。 <a href="/admin?attn=1">該当の申込だけを表示する</a>
          </p>
        ) : null}

        {!todo ? (
          <p className={urgent.length > 0 ? "todo-banner" : "form-note"} role="status">
            {urgent.length > 0 ? (
              <>
                今日やること：<strong>{urgent.length}件</strong>
                {nowCount > 0 ? `（うち「今すぐ」${nowCount}件）` : ""}　<a href="/admin?todo=1">やることだけを急ぐ順に表示する</a>
              </>
            ) : (
              "いま対応が必要な申込はありません。"
            )}
          </p>
        ) : null}

        <ul className="chips">
          <li>
            <a href="/admin?todo=1" aria-current={todo ? "page" : undefined}>
              今日やること {urgent.length}
            </a>
          </li>
          <li>
            <a href="/admin" aria-current={!filtered ? "page" : undefined}>
              全{stats.total}件
            </a>
          </li>
          {STATUSES.map((item) => (
            <li key={item.id}>
              <a href={`/admin?status=${item.id}`} aria-current={status === item.id && !attention && !q ? "page" : undefined}>
                {item.label} {stats.byStatus[item.id] ?? 0}
              </a>
            </li>
          ))}
          <li>
            <a href="/admin?attn=1" aria-current={attention ? "page" : undefined}>
              通知の要確認 {stats.attention}
            </a>
          </li>
        </ul>

        <form className="admin-search" method="get" action="/admin" role="search">
          <label>
            キーワード
            <input type="search" name="q" defaultValue={q} maxLength={100} placeholder="受付番号・お名前・メール・LINE名・内部メモ" />
          </label>
          <label>
            ステータス
            <select name="status" defaultValue={status}>
              <option value="">すべて</option>
              {STATUSES.map((item) => (
                <option value={item.id} key={item.id}>
                  {item.label}
                </option>
              ))}
            </select>
          </label>
          <label className="admin-search-check">
            <input type="checkbox" name="attn" value="1" defaultChecked={attention} />
            通知の要確認だけ
          </label>
          <button className="btn btn-navy" type="submit">
            絞り込む
          </button>
          {filtered ? (
            <a className="btn btn-ghost" href="/admin">
              条件を消す
            </a>
          ) : null}
        </form>

        <p className="fine">
          {todo ? `対応が必要な申込：${rows.length}件（急ぐ順）` : filtered ? `条件に合う申込：${rows.length}件` : `新しい順に${rows.length}件`}
          {rows.length >= 300 ? "（画面には300件までを表示します。全件はCSVで書き出せます）" : ""}
        </p>
        {rows.length === 0 ? (
          <p>{todo ? "いま対応が必要な申込はありません。" : filtered ? "条件に合う申込はありません。" : "まだ申込はありません。"}</p>
        ) : null}

        {rows.map((row) => {
          const plan = planById(row.plan);
          const planKind = planKindLabelFromConsultation(row.consultation);
          const consultationBody = row.consultation?.replace(/^\[計画種別: [^\]]+\]\n?/, "") ?? "";
          const history = events[row.id] ?? [];
          return (
            <article className="app-card" key={row.id} id={`a-${row.id}`}>
              <h2>
                {row.receipt_no} <span className="badge badge-status">{statusLabel(row.status)}</span>
              </h2>
              <p className="meta">
                {formatTokyo(row.created_at)}　{plan?.name ?? row.plan}　{priceLabel(row.price_ex, row.price_in)}
              </p>
              <p>
                {row.applicant_name}　／　{ENTITY_LABEL[row.entity_type]}
                <br />
                <a href={`mailto:${row.email}`}>{row.email}</a>
                <br />
                LINE：{row.line_name}
                <br />
                {PAYMENT_LABEL[row.payment_method]}
                <br />
                計画種別：{planKind ?? "未記録"}
              </p>
              <p className="pre">{consultationBody ? consultationBody : "相談内容の記入なし"}</p>

              <NextStep row={row} back={back} />
              <Templates row={row} />

              <div className="delivery">
                <div>
                  <span className={badgeClass(row.webhook_status)}>オーナー通知：{deliveryLabel(row.webhook_status)}</span>
                  <span className="fine">
                    {row.webhook_notified_at ? `　到達 ${formatTokyo(row.webhook_notified_at)}` : ""}
                    {row.webhook_attempts > 0 ? `　試行${row.webhook_attempts}回` : ""}
                    {row.webhook_status !== "sent" && row.webhook_last_error
                      ? `　直近のエラー：${row.webhook_last_error}${row.webhook_last_http_status ? `（HTTP ${row.webhook_last_http_status}）` : ""}`
                      : ""}
                  </span>
                  <form method="post" action={`/api/admin/applications/${row.id}/resend-notify`}>
                    <input type="hidden" name="target" value="webhook" />
                    <input type="hidden" name="back" value={back} />
                    <button className="btn btn-ghost btn-small" type="submit">
                      通知を再送
                    </button>
                  </form>
                </div>
                <div>
                  <span className={badgeClass(row.autoreply_status)}>受付確認メール：{deliveryLabel(row.autoreply_status)}</span>
                  <span className="fine">
                    {row.autoreply_sent_at ? `　送信 ${formatTokyo(row.autoreply_sent_at)}` : ""}
                    {row.autoreply_status === "failed" && row.autoreply_last_error ? `　直近のエラー：${row.autoreply_last_error}` : ""}
                  </span>
                  <form method="post" action={`/api/admin/applications/${row.id}/resend-notify`}>
                    <input type="hidden" name="target" value="autoreply" />
                    <input type="hidden" name="back" value={back} />
                    <button className="btn btn-ghost btn-small" type="submit">
                      メールを再送
                    </button>
                  </form>
                </div>
              </div>

              <form className="crm-form" method="post" action={`/api/admin/applications/${row.id}`}>
                <input type="hidden" name="back" value={back} />
                <div className="crm-grid">
                  <label>
                    ステータス
                    <select name="status" defaultValue={row.status}>
                      {STATUSES.map((item) => (
                        <option value={item.id} key={item.id}>
                          {item.label}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    請求書送付日
                    <input type="date" name="invoiceSentAt" defaultValue={row.invoice_sent_at ?? ""} />
                  </label>
                  <label>
                    入金確認日
                    <input type="date" name="paidAt" defaultValue={row.paid_at ?? ""} />
                  </label>
                  <label>
                    資料受領日
                    <input type="date" name="materialsReceivedAt" defaultValue={row.materials_received_at ?? ""} />
                  </label>
                </div>
                <DueLine row={row} />
                <label className="crm-note">
                  内部メモ（申込者には見えません）
                  <textarea
                    name="adminNote"
                    defaultValue={row.admin_note ?? ""}
                    maxLength={4000}
                    rows={3}
                    placeholder="相談先の金融機関名、お受けできるかの判断、やり取りの要点など"
                  />
                </label>
                <button className="btn btn-navy" type="submit">
                  保存
                </button>
              </form>

              {history.length > 0 ? (
                <details className="history">
                  <summary>履歴（直近{history.length}件）</summary>
                  <ul>
                    {history.map((event) => (
                      <li key={String(event.id)}>
                        <time>{formatTokyo(event.created_at)}</time>　{event.detail ?? event.kind}
                      </li>
                    ))}
                  </ul>
                </details>
              ) : null}
            </article>
          );
        })}
      </div>
    </section>
  );
}
