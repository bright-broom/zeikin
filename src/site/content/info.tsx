import { embedPath } from '../embeds';
import { SITE_NAME } from '../config';
import { Breadcrumb, FaqList, Intro, Section, LinkList } from '../blocks';
import type { Faq } from '../blocks';
import { SHIENKIN_PATH, SEISAKU_PATH, EMBED_PATH, HOME_BUDGET_PATH, HOUSING_LOAN_PATH, METHOD_PATH, TENSHOKU_PATH, POLICY_PATH, QA_PATH, CALC_PATH, NAVI_PATH, TAISHOKU_PATH, KAKUTEI_HUB_PATH, KAKUTEI_HOUSING_PATH, KOGAKU_PATH, taxDetailPath } from '../pages';
import { qaGroups } from '../qa';
import type { PageSpec } from './types';
import { YEAR, breadcrumbLd, faqLd } from './shared';

/** 相談を受け付ける Google フォーム。回答は運営者にメールで届く */
const SEISAKU_FORM_URL = 'https://docs.google.com/forms/d/e/1FAIpQLSdYtseXyy1o_Uuf85Iofs3Yw9EszEKnjhqwHVPEdw-9CRtmTg/viewform';

const PriceTable = ({ caption, rows }: { caption: string; rows: { name: string; price: string; body: string }[] }) => (
  <div className="doc__scroll">
    <table className="doc__table tax-nonstat">
      <caption>{caption}</caption>
      <thead>
        <tr>
          <th scope="col">内容</th>
          <th scope="col">料金</th>
          <th scope="col">含むもの</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.name}>
            <th scope="row">{r.name}</th>
            <td>{r.price}</td>
            <td>{r.body}</td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

export const seisakuPage = (): PageSpec => {
  const crumbs = [
    { name: SITE_NAME, path: '/' },
    { name: '制作のご相談', path: SEISAKU_PATH },
  ];
  const faqs: Faq[] = [
    { q: '相談だけでもよいですか', a: 'はい。作らないほうがよい場合や、既製のサービスで足りる場合は、そうお伝えします。相談と概算の見積もりは無料です。' },
    { q: '仕様が決まっていなくても頼めますか', a: '頼めます。いま手作業や表計算で行っていることを教えてください。作る範囲を一緒に決めてから、見積もりを出します。' },
    { q: '支払いはいつですか', a: '着手のときに半分、確認が終わって納品するときに残りの半分です。' },
    { q: '税金の相談もできますか', a: 'できません。税務の相談と申告書の作成は、税理士だけが行えます。計算の根拠になる公的資料の確認と、道具づくりを担当します。' },
  ];
  return {
    path: SEISAKU_PATH,
    title: `計算ツール・業務用Webアプリの制作のご相談｜${SITE_NAME}`,
    description: '見積もりや料金の計算ツール、表計算で行っている業務のWebアプリ化を、設計から公開まで1人のエンジニアが担当します。制作例は、この手取り・税金計算サイトです。料金の目安と進め方を載せています。',
    jsonLd: [breadcrumbLd(crumbs), faqLd(faqs)],
    priority: 0.6,
    top: (
      <>
        <Breadcrumb items={[crumbs[0], { name: crumbs[1].name }]} />
        <Intro title="計算ツールと業務用Webアプリの制作">
          <p className="intro__lead">見積もり、シミュレーション、表計算の作業を、ブラウザの道具にします。このサイトを作ったエンジニアが、設計から公開まで担当します。</p>
        </Intro>
      </>
    ),
    bottom: (
      <article className="doc">
        <Section title="作れるもの">
          <PriceTable
            caption="料金の目安（税別）。内容を聞いてから、正式な見積もりを出します"
            rows={[
              { name: '計算・見積もりツール', price: '15万円から', body: '自社サイトに置く計算機1つ。スマホ対応、計算の検査、公開まで' },
              { name: '業務用の小さなWebアプリ', price: '30万円から', body: '入力、一覧、書き出しなど。表計算からの置き換え' },
              { name: '小規模事業者のホームページ', price: '10万円から', body: '1ページ10万円、6ページ25万円。制作サービス「紬」で受けます' },
            ]}
          />
          <p>
            <a href="https://tsumugi-six.vercel.app/price.html" target="_blank" rel="noopener noreferrer">紬の料金と、作るものの一覧を見る</a>
          </p>
        </Section>
        <Section title="制作例：このサイト">
          <p>ZEIKIN は、企画、設計、計算、デザイン、公開後の更新まで、すべて自分で行っています。</p>
          <ul>
            <li>手取りと税金の計算機が約20種類。47都道府県の保険料率に対応</li>
            <li>税率や保険料は、国税庁や協会けんぽなどの資料で確かめ、出典を載せる</li>
            <li>計算の結果は、国税庁の計算例などと照らし合わせる検査を、更新のたびに自動で行う</li>
          </ul>
          <LinkList
            items={[
              { href: CALC_PATH, label: '手取り計算を使ってみる' },
              { href: SHIENKIN_PATH, label: '新しい制度の計算機（法律の成立から10日で公開）' },
              { href: METHOD_PATH, label: '計算の方法と出典' },
            ]}
          />
        </Section>
        <Section title="進め方">
          <ol>
            <li>相談：困っていることと、いまのやり方を教えてください。</li>
            <li>見積もり：作る範囲、料金、納期を書面で出します。ここまで無料です。</li>
            <li>制作：途中の画面を実際に触って確かめてもらいながら作ります。</li>
            <li>公開：確認が終わったら公開します。作ったもののデータは、すべてお渡しします。</li>
          </ol>
        </Section>
        <Section title="相談する" id="contact">
          <p>フォームに、次の4つを書いて送ってください。3営業日以内に返信します。</p>
          <ul>
            <li>お名前と会社名</li>
            <li>返信先のメールアドレス</li>
            <li>作りたいもの、困っていること</li>
            <li>希望の時期と予算（決まっていれば）</li>
          </ul>
          <p>
            <a href={SEISAKU_FORM_URL} target="_blank" rel="noopener noreferrer" className="affiliate__cta">
              相談フォームを開く
            </a>
          </p>
          <p>Googleフォームが開きます。書いた内容は、返信と見積もりのためだけに使います。</p>
          <LinkList items={[{ href: EMBED_PATH, label: 'ZEIKINの計算機をそのまま自社サイトに置く' }]} />
        </Section>
        <Section title="よくある質問">
          <FaqList faqs={faqs} />
        </Section>
      </article>
    ),
  };
};

export const embedPage = (): PageSpec => {
  const crumbs = [
    { name: SITE_NAME, path: '/' },
    { name: '計算機をあなたのサイトに', path: EMBED_PATH },
  ];
  const faqs: Faq[] = [
    { q: '税率が変わったらどうなりますか', a: 'こちらで直します。貼り付けたコードを変える必要はありません。' },
    { q: '計算結果に責任を持ってもらえますか', a: '結果は一般的な条件での目安で、個別の税額を保証するものではありません。計算機の下に、その旨を表示します。誤りが見つかったときは、直してお知らせします。' },
    { q: '入力された年収などは保存されますか', a: '保存しません。計算は見ている人の端末の中で行い、入力した金額をこちらに送りません。' },
    { q: '途中でやめられますか', a: '月末までに連絡をもらえれば、翌月から止まります。最低の契約期間はありません。' },
  ];
  return {
    path: EMBED_PATH,
    title: `手取り・税金の計算機を自社サイトに設置（月額5,000円から・税制改正の更新込み）｜${SITE_NAME}`,
    description: '住宅ローン控除、相続税、確定申告の要否、転職後の手取りなどの計算機を、税理士・社労士事務所、住宅会社、人材会社のサイトに設置できます。税率や保険料率の改正はこちらで更新します。',
    jsonLd: [breadcrumbLd(crumbs), faqLd(faqs)],
    priority: 0.6,
    top: (
      <>
        <Breadcrumb items={[crumbs[0], { name: crumbs[1].name }]} />
        <Intro title="手取り・税金の計算機を、あなたのサイトに">
          <p className="intro__lead">1行のコードで、計算機を自社サイトに置けます。税率や保険料率の更新はこちらで行います。月額<strong className="num">5,000円</strong>から。</p>
        </Intro>
      </>
    ),
    bottom: (
      <article className="doc">
        <Section title="どんなサイトに向いているか">
          <div className="doc__scroll">
            <table className="doc__table tax-nonstat">
              <caption>業種と、置くとよい計算機</caption>
              <thead>
                <tr>
                  <th scope="col">業種</th>
                  <th scope="col">計算機</th>
                  <th scope="col">使いどころ</th>
                </tr>
              </thead>
              <tbody>
                <tr><th scope="row">税理士・会計事務所</th><td>確定申告の要否、相続税、贈与税、消費税</td><td>相談の前に、目安を自分で確かめてもらう</td></tr>
                <tr><th scope="row">社労士・給与の代行</th><td>2027年の手取りの変化、源泉徴収票の読み取り、退職金の税金</td><td>昇給や制度の変更を説明する</td></tr>
                <tr><th scope="row">住宅会社・不動産会社</th><td>手取りから考える住宅ローン、住宅ローン控除、不動産取得税、登録免許税、固定資産税</td><td>無理のない借入額と、購入後に戻る税金を、商談の場で見せる</td></tr>
                <tr><th scope="row">人材会社・求人サイト</th><td>転職後の手取り、2027年の手取りの変化</td><td>求人の年収を、手取りに直して見せる</td></tr>
              </tbody>
            </table>
          </div>
          <LinkList
            items={[
              { href: HOME_BUDGET_PATH, label: '手取りから考える住宅ローンの計算機を試す' },
              { href: HOUSING_LOAN_PATH, label: '住宅ローン控除の計算機を試す' },
              { href: TENSHOKU_PATH, label: '転職後の手取りの計算機を試す' },
              { href: embedPath('demo', 'housing-loan'), label: '設置したときの見え方を見る' },
            ]}
          />
        </Section>
        <Section title="料金">
          <PriceTable
            caption="月額（税別）。初期費用はなし"
            rows={[
              { name: '基本', price: '月5,000円', body: '計算機1つ、1サイト。計算機の下に「提供：ZEIKIN」と表示' },
              { name: '自社の見た目', price: '月10,000円', body: '計算機3つまで、1サイト。色とロゴを合わせ、提供の表示なし。相談フォームへのボタン付き' },
              { name: '自社専用の計算機', price: '15万円から＋月額', body: '自社の料金や商品に合わせて新しく作る' },
            ]}
          />
          <p>どのプランでも、広告は表示しません。税率・保険料率の改正と、不具合の修正を含みます。</p>
        </Section>
        <Section title="始めるまで">
          <ol>
            <li>置きたい計算機とサイトの URL を、フォームで送ってください。</li>
            <li>試し用のコードを送ります。2週間は無料です。</li>
            <li>続けるときは連絡をください。月額の契約に切り替えます。連絡がなければ、試用は自動で終わり、計算機は表示されなくなります。</li>
          </ol>
          <p>
            <a href={SEISAKU_FORM_URL} target="_blank" rel="noopener noreferrer" className="affiliate__cta">設置を相談する</a>
          </p>
        </Section>
        <Section title="利用条件" id="joken">
          <h3>料金と支払い</h3>
          <ul>
            <li>毎月1日に、その月の請求書をメールで送ります。その月の末日までに、銀行振込で支払ってください。振込手数料は負担をお願いします。</li>
            <li>月の途中で始めるときは、翌月分から請求します。</li>
            <li>支払いが1か月遅れたら、連絡したうえで計算機の表示を止めます。支払いを確認したら、表示を戻します。</li>
            <li>料金を変えるときは、2か月前までにメールで知らせます。</li>
          </ul>
          <h3>使える範囲</h3>
          <ul>
            <li>申し込みのときに決めた1つのサイトで使えます。ほかのサイトには表示されません。</li>
            <li>計算機のプログラムを写して使うこと、ほかの人に貸したり売ったりすることはできません。</li>
            <li>計算機の下に出る「目安です」という注意書きは、消したり隠したりしないでください。</li>
          </ul>
          <h3>計算結果と責任</h3>
          <ul>
            <li>計算結果は一般的な条件での目安で、税額を保証しません。個別の税務の相談には答えられません。</li>
            <li>制度の改正への対応と不具合の修正は、月額料金に含みます。</li>
            <li>点検や、配信に使っている外部サービスの障害で、表示が止まることがあります。</li>
            <li>計算機の利用で損害が出たときの賠償は、直前の12か月に受け取った料金の合計を上限とします。故意または重い過失による場合は除きます。</li>
          </ul>
          <h3>やめるとき</h3>
          <ul>
            <li>月末までにメールで連絡をもらえれば、翌月から止まります。解約金はありません。</li>
            <li>ZEIKIN がこのサービスを終えるときは、2か月前までにメールで知らせます。</li>
          </ul>
        </Section>
        <Section title="よくある質問">
          <FaqList faqs={faqs} />
        </Section>
      </article>
    ),
  };
};

export const qaPage = (): PageSpec => {
  const groups = qaGroups();
  const items = groups.flatMap((g) => g.items);
  const crumbs = [
    { name: SITE_NAME, path: '/' },
    { name: 'よくある質問', path: QA_PATH },
  ];
  return {
    path: QA_PATH,
    title: `税金・手取り・金利のよくある質問${items.length}（${YEAR}1月）｜${SITE_NAME}`,
    description: `年収別の手取り、年収の壁、税率、確定申告の期限、預金や住宅ローンの金利。よく聞かれる${items.length}の質問に、結論と条件を短く答えます。計算機と出典のあるページへのリンク付き。`,
    jsonLd: [breadcrumbLd(crumbs), faqLd(items)],
    priority: 0.9,
    top: (
      <>
        <Breadcrumb items={[crumbs[0], { name: crumbs[1].name }]} />
        <Intro title="税金・手取り・金利のよくある質問">
          <p className="intro__lead">{items.length}の質問に、結論から短く答えます。{YEAR}の制度の金額です。</p>
        </Intro>
      </>
    ),
    bottom: (
      <article className="doc">
        <Section title="分野から探す">
          <LinkList items={groups.map((g) => ({ href: `#${g.id}`, label: g.title }))} />
        </Section>
        {groups.map((g) => (
          <Section key={g.id} id={g.id} title={g.title}>
            {g.items.map((item) => (
              <div key={item.q} className="qa">
                <h3 className="qa__q">{item.q}</h3>
                <p>{item.a}</p>
                <p className="qa__more"><a href={item.href}>{item.more}</a></p>
              </div>
            ))}
          </Section>
        ))}
        <Section title="計算の方法と、数字の確かめ方">
          <LinkList
            items={[
              { href: METHOD_PATH, label: '計算の方法と出典' },
              { href: POLICY_PATH, label: '運営と編集の方針' },
            ]}
          />
        </Section>
      </article>
    ),
  };
};

export const textPage = (path: string, name: string, title: string, description: string, html: string): PageSpec => {
  const crumbs = [
    { name: SITE_NAME, path: '/' },
    { name, path },
  ];
  return {
    path,
    title: `${title}｜${SITE_NAME}`,
    description,
    jsonLd: [breadcrumbLd(crumbs)],
    priority: 0.5,
    top: (
      <>
        <Breadcrumb items={[crumbs[0], { name }]} />
        <Intro title={title} />
      </>
    ),
    bottom: <article className="doc doc--text" dangerouslySetInnerHTML={{ __html: html }} />,
  };
};

/** 状況別ナビ。質問と答えの文は src/features/situation-guide/situations.ts */
export const naviPage = (): PageSpec => ({
  path: NAVI_PATH,
  title: `こんなとき、どうする｜状況から探す税金と手続き｜${SITE_NAME}`,
  description: '会社を辞めた、副業を始めた、家を買ったなど、いまの状況を選んで質問に答えると、確かめる手続きと期限、くわしいページが出ます。',
  jsonLd: [breadcrumbLd([{ name: SITE_NAME, path: '/' }, { name: '状況から探す', path: NAVI_PATH }])],
  priority: 0.9,
  navi: true,
  top: (
    <>
      <Breadcrumb items={[{ name: SITE_NAME, path: '/' }, { name: '状況から探す' }]} />
      <Intro title="こんなとき、どうする">
        <p className="intro__lead">状況を選んで質問に答えると、確かめることと期限が出ます。</p>
      </Intro>
    </>
  ),
  bottom: (
    <article className="doc">
      <Section title="状況ごとの、早い期限">
        <div className="doc__scroll">
          <table className="doc__table tax-nonstat">
            <thead><tr><th scope="col">状況</th><th scope="col">早い期限</th><th scope="col">すること</th></tr></thead>
            <tbody>
              <tr><th scope="row">会社を辞めた</th><td>14日以内</td><td><a href={TAISHOKU_PATH}>国民健康保険と国民年金の手続き</a>（任意継続は20日以内）</td></tr>
              <tr><th scope="row">副業を始めた</th><td>翌年3月15日</td><td><a href={KAKUTEI_HUB_PATH}>所得税の確定申告</a>（所得が年20万円を超えたとき）</td></tr>
              <tr><th scope="row">家を買った</th><td>翌年1月1日から</td><td><a href={KAKUTEI_HOUSING_PATH}>住宅ローン控除の1年目の申告</a></td></tr>
              <tr><th scope="row">子どもが生まれた</th><td>翌日から15日以内</td><td>児童手当の申請（市区町村。公務員は勤務先）</td></tr>
              <tr><th scope="row">医療費が多くかかった</th><td>翌月1日から2年以内</td><td><a href={KOGAKU_PATH}>高額療養費の申請</a></td></tr>
              <tr><th scope="row">家族が亡くなった</th><td>3か月以内</td><td>相続するか、放棄するかを決める（<a href={taxDetailPath('sozokuzei')}>相続税</a>は10か月以内）</td></tr>
            </tbody>
          </table>
        </div>
        <p className="doc__note">
          出典：<a href="https://www.cfa.go.jp/policies/kokoseido/jidouteate/annai" target="_blank" rel="noopener noreferrer">こども家庭庁「児童手当制度のご案内」</a>、
          <a href="https://www.courts.go.jp/saiban/syurui/syurui_kazi/kazi_06_13/index.html" target="_blank" rel="noopener noreferrer">裁判所「相続の放棄の申述」</a>、
          <a href="https://houmukyoku.moj.go.jp/tokyo/page000275.html" target="_blank" rel="noopener noreferrer">東京法務局「相続登記が義務化されました」</a>、
          <a href="https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/2022.htm" target="_blank" rel="noopener noreferrer">国税庁 No.2022 準確定申告</a>。ほかは、各ページに出典があります。
        </p>
      </Section>
      <Section title="この案内について">
        <ul>
          <li>一般的な制度の案内です。あなたの税額や、申告が必要かどうかを判断するものではありません。</li>
          <li>答えは画面の中だけで使います。送信も保存もしません。</li>
        </ul>
      </Section>
    </article>
  ),
});
