import { useEffect, useRef, useState } from 'react';
import { Button } from 'react-aria-components';
import { ArrowRight, RefreshCw } from '@icons';
import { SITUATIONS } from '../situations';
import type { Answers } from '../situations';

/** 状況を選び、質問に1つずつ答えると、することが期限つきで出る。答えはこの画面の中だけで使い、送らない */
export const SituationGuide = () => {
  const [situationId, setSituationId] = useState<string | null>(null);
  const [answers, setAnswers] = useState<Answers>({});
  const heading = useRef<HTMLHeadingElement>(null);
  const touched = useRef(false);

  const situation = SITUATIONS.find((s) => s.id === situationId);
  const questions = situation?.questions(answers) ?? [];
  const answered = questions.filter((q) => answers[q.id]);
  const current = questions.find((q) => !answers[q.id]);
  const done = Boolean(situation) && !current;

  // 次の質問か結果が出たら、見出しへ移る。読み上げでも、いまどこかが分かる
  useEffect(() => {
    if (!touched.current) return;
    heading.current?.focus({ preventScroll: true });
    heading.current?.scrollIntoView({ block: 'nearest' });
  }, [situationId, current?.id]);

  // トップなどから /navi/#taishoku で来たら、その状況の質問から始める
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (SITUATIONS.some((s) => s.id === id)) setSituationId(id);
  }, []);

  const choose = (id: string | null) => { touched.current = true; setSituationId(id); setAnswers({}); };
  const answer = (id: string, value: string) => { touched.current = true; setAnswers({ ...answers, [id]: value }); };
  /** 選び直すと、その質問より後の答えは消す（後の質問は、前の答えで変わるため） */
  const reopen = (index: number) => {
    touched.current = true;
    setAnswers(Object.fromEntries(answered.slice(0, index).map((q) => [q.id, answers[q.id]])));
  };

  return (
    <div className="navi">
      <section className="navi__talk" aria-label="質問">
        {situation && (
          <ol className="navi__log">
            <li>
              <span className="navi__asked">どうしましたか</span>
              <Button className="navi__answer" aria-label={`${situation.label}。選び直す`} onPress={() => choose(null)}>{situation.label}</Button>
            </li>
            {answered.map((q, i) => (
              <li key={q.id}>
                <span className="navi__asked">{q.q}</span>
                <Button
                  className="navi__answer"
                  aria-label={`${q.options.find((o) => o.id === answers[q.id])?.label}。選び直す`}
                  onPress={() => reopen(i)}
                >
                  {q.options.find((o) => o.id === answers[q.id])?.label}
                </Button>
              </li>
            ))}
          </ol>
        )}
        {!situation && (
          <>
            <h2 className="navi__q" ref={heading} tabIndex={-1}>どうしましたか</h2>
            <div className="navi__situations">
              {SITUATIONS.map(({ id, label, Icon }) => (
                <Button key={id} className="navi__situation" onPress={() => choose(id)}>
                  <Icon size={26} aria-hidden="true" />
                  <span>{label}</span>
                </Button>
              ))}
            </div>
          </>
        )}
        {current && (
          <>
            <h2 className="navi__q" ref={heading} tabIndex={-1}>{current.q}</h2>
            {current.hint && <p className="navi__hint">{current.hint}</p>}
            <div className="navi__options">
              {current.options.map((o) => (
                <Button key={o.id} className="navi__option" onPress={() => answer(current.id, o.id)}>{o.label}</Button>
              ))}
            </div>
          </>
        )}
        {done && <p className="navi__hint">答えを押すと、そこから選び直せます。</p>}
      </section>

      {done && situation && (
        <section className="navi__result" aria-label="確かめること">
          <h2 className="navi__q" ref={heading} tabIndex={-1}>確かめること</h2>
          <ol className="navi__todos">
            {situation.todos(answers).map((t) => (
              <li key={t.title}>
                <span className="navi__when">{t.when}</span>
                <div>
                  <h3 className="navi__title">{t.title}</h3>
                  <p className="navi__text">{t.text}</p>
                  <a className="navi__link" href={t.href} {...(t.href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
                    <span>{t.link}</span>
                    <ArrowRight size={14} aria-hidden="true" />
                  </a>
                </div>
              </li>
            ))}
          </ol>
          <div className="navi__ask">
            <h3 className="navi__title">自分の場合の判断は：{situation.ask.who}</h3>
            <p className="navi__text">{situation.ask.text}</p>
          </div>
          <Button className="navi__reset" onPress={() => choose(null)}>
            <RefreshCw size={16} aria-hidden="true" />
            <span>ほかの状況を選ぶ</span>
          </Button>
        </section>
      )}
    </div>
  );
};
