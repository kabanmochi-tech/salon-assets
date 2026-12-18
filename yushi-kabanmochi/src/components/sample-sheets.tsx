const SAMPLES = [
  {
    id: "cover",
    no: "例①",
    title: "表紙・法人概要＆自己PRシート",
  },
  {
    id: "sim",
    no: "例②",
    title: "事業計画・収支シミュレーション表",
  },
  {
    id: "funds",
    no: "例③",
    title: "資金使途・返済計画シート",
  },
  {
    id: "check",
    no: "例④",
    title: "金融機関提出チェックリスト＆面談メモ",
  },
] as const;

export function SampleSheets() {
  return (
    <div className="sheet-grid">
      <article className="sheet">
        <p className="sheet-tag">作成イメージ（サンプル）</p>
        <p className="sheet-no">{SAMPLES[0].no}</p>
        <h3>{SAMPLES[0].title}</h3>
        <div className="sheet-page">
          <div className="sheet-cover">
            <span>表紙</span>
            <strong>ご相談資料</strong>
            <em>法人概要と自己PR</em>
          </div>
          <dl className="sheet-dl">
            <div>
              <dt>会社概要</dt>
              <dd>屋号、所在、事業の柱</dd>
            </div>
            <div>
              <dt>強み</dt>
              <dd>空室を埋めた工夫、管理の仕方</dd>
            </div>
            <div>
              <dt>実績サマリー</dt>
              <dd>室数、満室時の家賃、ご相談の件数</dd>
            </div>
          </dl>
        </div>
      </article>

      <article className="sheet">
        <p className="sheet-tag">作成イメージ（サンプル）</p>
        <p className="sheet-no">{SAMPLES[1].no}</p>
        <h3>{SAMPLES[1].title}</h3>
        <div className="sheet-page">
          <table className="mini-sim">
            <caption>金額ではない見本です</caption>
            <thead>
              <tr>
                <th scope="col">項目</th>
                <th scope="col">1年</th>
                <th scope="col">3年</th>
                <th scope="col">5年</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">売上</th>
                <td>100</td>
                <td>108</td>
                <td>112</td>
              </tr>
              <tr>
                <th scope="row">経費</th>
                <td>42</td>
                <td>44</td>
                <td>46</td>
              </tr>
              <tr>
                <th scope="row">返済原資</th>
                <td>28</td>
                <td>31</td>
                <td>33</td>
              </tr>
              <tr>
                <th scope="row">残高</th>
                <td>90</td>
                <td>62</td>
                <td>30</td>
              </tr>
            </tbody>
          </table>
          <svg className="sheet-bars" viewBox="0 0 240 78" role="img" aria-label="見本の棒グラフ。売上の棒が1年、3年、5年の順に少しずつ高くなる">
            <rect x="22" y="38" width="40" height="22" rx="4" fill="#c8bfb2" />
            <rect x="100" y="24" width="40" height="36" rx="4" fill="#c4a46a" />
            <rect x="178" y="10" width="40" height="50" rx="4" fill="#12263a" />
            <text x="28" y="74" fill="#5c564c" fontSize="12">
              1年
            </text>
            <text x="106" y="74" fill="#5c564c" fontSize="12">
              3年
            </text>
            <text x="184" y="74" fill="#5c564c" fontSize="12">
              5年
            </text>
          </svg>
        </div>
      </article>

      <article className="sheet">
        <p className="sheet-tag">作成イメージ（サンプル）</p>
        <p className="sheet-no">{SAMPLES[2].no}</p>
        <h3>{SAMPLES[2].title}</h3>
        <div className="sheet-page sheet-spread">
          <div>
            <p className="sheet-label">左ページ</p>
            <p>
              借入希望額
              <strong>――万円</strong>
            </p>
            <p>
              自己資金
              <strong>――万円</strong>
            </p>
            <p className="sheet-label">使途内訳</p>
            <ul>
              <li>物件の代金</li>
              <li>諸費用</li>
              <li>予備</li>
            </ul>
          </div>
          <div>
            <p className="sheet-label">右ページ</p>
            <p>
              月次返済額
              <strong>――万円</strong>
            </p>
            <p className="sheet-label">返済の見方</p>
            <ul>
              <li>満室のとき</li>
              <li>空室が出たとき</li>
              <li>返済後の残り</li>
            </ul>
          </div>
        </div>
      </article>

      <article className="sheet">
        <p className="sheet-tag">作成イメージ（サンプル）</p>
        <p className="sheet-no">{SAMPLES[3].no}</p>
        <h3>
          金融機関提出チェックリスト＆
          <br />
          面談メモ
        </h3>
        <div className="sheet-page">
          <ul className="sheet-check">
            <li>登記簿</li>
            <li>決算書・試算表</li>
            <li>レントロール</li>
            <li>物件の概要</li>
          </ul>
          <p className="sheet-memo">
            面談メモ
            <span>空室のとき、返済はどの数字で見るか。聞かれそうな点を先に書いておく。</span>
          </p>
        </div>
      </article>
    </div>
  );
}
