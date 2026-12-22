export function SiteHeader() {
  return (
    <header className="site-header">
      <a className="skip" href="#main">
        本文へ
      </a>
      <div className="header-bar">
        <a className="brand" href="/">
          <img
            className="brand-avatar"
            src="/images/kabanmochi-icon.webp"
            alt=""
            width={480}
            height={480}
          />
          <span>
            <span className="brand-kicker">融資の</span>
            <span className="brand-name">かばんもち</span>
          </span>
        </a>
        <nav aria-label="主な項目">
          <a className="nav-route" href="/video">
            ビデオ
          </a>
          <a className="nav-route" href="/shindan">
            無料診断
          </a>
          <a className="nav-route" href="/seminar96">
            セミナー
          </a>
          <a className="nav-section" href="/#service">
            成果物
          </a>
          <a className="nav-section" href="/#plans">
            プラン
          </a>
          <a className="nav-section" href="/#flow">
            流れ
          </a>
          <a className="nav-section" href="/#faq">
            質問
          </a>
          <a className="nav-cta" href="/apply">
            申し込む
          </a>
        </nav>
      </div>
    </header>
  );
}
