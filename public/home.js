/* 以前はトップが計算機だった。条件の付いた古いリンク（/#s=45 や /?s=45）は、計算機のページへ送る */
if (/[#&?](s|b|pref|age|w|m)=/.test(location.search + location.hash) && !/[?&]utm_/.test(location.search)) {
  location.replace('/keisan/' + location.search + location.hash);
}
