import type { Metadata } from "next";
import { applicationStats, listApplications } from "@/lib/applications";
import { formatTokyo } from "@/lib/format";
import { adminPasswordConfigured } from "@/lib/keys";
import {
  ENTITY_LABEL,
  PAYMENT_LABEL,
  STATUSES,
  planById,
  planKindLabelFromConsultation,
  priceLabel,
  statusLabel,
} from "@/lib/public";
import { isAdmin } from "@/lib/session";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "申込一覧",
  robots: { index: false, follow: false },
};

const ERRORS: Record<string, string> = {
  bad: "パスワードが違います。",
  unset: "管理用パスワードがまだ設定されていません。",
  rate: "試行が続いています。しばらくしてから再度お試しください。",
  status: "ステータスを更新できませんでした。",
};

export default async function AdminPage({ searchParams }: { searchParams: Promise<{ e?: string }> }) {
  const { e } = await searchParams;
  const message = e && ERRORS[e] ? ERRORS[e] : "";
  const authed = await isAdmin();

  if (!authed) {
    return (
      <section className="wrap">
        <form className="form login" method="post" action="/api/admin/login">
          <p className="kicker">管理</p>
          <h1>申込一覧</h1>
          <p className="help">申込内容の確認用です。管理用パスワードが必要です。</p>
          {message ? <p className="form-alert">{message}</p> : null}
          {!adminPasswordConfigured() ? (
            <p className="form-alert">管理用パスワードがまだ設定されていません。</p>
          ) : null}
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

  const [rows, stats] = await Promise.all([listApplications(300), applicationStats()]);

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
            <form method="post" action="/api/admin/logout">
              <button className="btn btn-navy" type="submit">
                ログアウト
              </button>
            </form>
          </div>
        </div>
        {message ? <p className="form-alert">{message}</p> : null}
        <ul className="chips">
          <li>全{stats.total}件</li>
          {STATUSES.map((status) => (
            <li key={status.id}>
              {status.label} {stats.byStatus[status.id] ?? 0}
            </li>
          ))}
        </ul>
        {stats.total > rows.length ? <p className="fine">画面には新しい{rows.length}件を表示しています。CSVはより多くの件を書き出します。</p> : null}
        {rows.length === 0 ? <p>まだ申込はありません。</p> : null}
        {rows.map((row) => {
          const plan = planById(row.plan);
          const planKind = planKindLabelFromConsultation(row.consultation);
          const consultationBody = row.consultation?.replace(/^\[計画種別: [^\]]+\]\n?/, "") ?? "";
          return (
            <article className="app-card" key={row.id}>
              <h2>{row.receipt_no}</h2>
              <p className="meta">
                {formatTokyo(row.created_at)}　{plan?.name ?? row.plan}　{priceLabel(row.price_ex, row.price_in)}　
                {statusLabel(row.status)}
              </p>
              <p>
                {row.applicant_name}　／　{ENTITY_LABEL[row.entity_type]}
                <br />
                {row.email}
                <br />
                LINE：{row.line_name}
                <br />
                {PAYMENT_LABEL[row.payment_method]}
                <br />
                計画種別：{planKind ?? "未記録"}
              </p>
              <p className="pre">{consultationBody ? consultationBody : "相談内容の記入なし"}</p>
              <form className="status-form" method="post" action={`/api/admin/applications/${row.id}`}>
                <label>
                  ステータス
                  <select name="status" defaultValue={row.status}>
                    {STATUSES.map((status) => (
                      <option value={status.id} key={status.id}>
                        {status.label}
                      </option>
                    ))}
                  </select>
                </label>
                <button className="btn btn-navy" type="submit">
                  更新
                </button>
              </form>
            </article>
          );
        })}
      </div>
    </section>
  );
}
