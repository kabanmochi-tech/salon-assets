export default function NotFound() {
  return (
    <section className="wrap wrap-narrow">
      <article className="panel">
        <p className="kicker">404</p>
        <h1>ページが見つかりません</h1>
        <p>アドレスをご確認いただくか、ご案内の最初のページからお進みください。</p>
        <p>
          <a className="btn btn-navy" href="/">
            ご案内へ戻る
          </a>
        </p>
      </article>
    </section>
  );
}
