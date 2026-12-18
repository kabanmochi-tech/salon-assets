import { DISCLAIMER, LINE_ID, LINE_NAME, LINE_URL, PROVIDER, SERVICE_NAME, SIGNATURE } from "@/lib/public";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <p className="kicker">提供</p>
        <strong>{PROVIDER}</strong>
        <div className="footer-line">
          <img
            src="/images/kaban-hero.webp"
            alt="手を振り、グラフのボードを持つかばんのキャラクター、かばんたろう"
            width={800}
            height={800}
          />
          <p>
            公式LINE「{LINE_NAME}」（{LINE_ID}）
            <br />
            <a href={LINE_URL}>友だち追加</a>
          </p>
        </div>
        <ul className="footer-nav">
          <li>
            <a href="/tokushoho">特定商取引法に基づく表記</a>
          </li>
          <li>
            <a href="/terms">利用規約</a>
          </li>
          <li>
            <a href="/privacy">プライバシーポリシー</a>
          </li>
        </ul>
        <p className="disclaimer">※{DISCLAIMER}</p>
        <p className="sig">
          {SERVICE_NAME}　{SIGNATURE}
        </p>
      </div>
    </footer>
  );
}
