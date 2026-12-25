/* 以前はトップが計算機だった。条件の付いた古いリンク（/#s=45 や /?s=45）は、計算機のページへ送る */
if (/[#&?](s|b|pref|age|w|m)=/.test(location.search + location.hash) && !/[?&]utm_/.test(location.search)) {
  location.replace('/keisan/' + location.search + location.hash);
}

/* トップの金額の欄。条件は # より後ろに付けて、計算機のページへ進む（# より後ろはサーバーに送られない） */
document.addEventListener('submit', (event) => {
  const form = event.target;
  if (!(form instanceof HTMLFormElement) || !form.matches('[data-quick]')) return;
  event.preventDefault();
  const raw = form.querySelector('[data-amount]').value.normalize('NFKC').replace(/[^\d.]/g, '');
  // 10万以上の数は、万円ではなく円で入れたとみなす
  const value = Number(raw) >= 100000 ? Number(raw) / 10000 : Number(raw);
  const man = Math.round(value);
  if (!(man >= 1)) {
    location.href = '/keisan/';
    return;
  }
  const annual = form.querySelector('input[type="radio"]:checked').value === 'a';
  location.href = `/keisan/#s=${man}&pref=${encodeURIComponent('東京都')}${annual ? '&im=a' : ''}`;
});
