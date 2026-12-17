'use strict';
// 메뉴 이름으로 어울리는 일러스트(SVG)를 그립니다. 시트에 image 주소가 있으면 그 그림을 우선 사용합니다.
(function () {
  const COLORS = [
    [/뱅쇼/, '#8e2443'],
    [/흑임자/, '#4a4444'],
    [/쑥/, '#86a35d'],
    [/율무|미숫가루|식혜/, '#dcc49c'],
    [/수정과|생강차/, '#a5552a'],
    [/블루베리/, '#8a7be0'],
    [/청포도/, '#b6e27a'],
    [/딸기|스트로베리/, '#ff8fa3'],
    [/피나콜라다|골든/, '#ffe08a'],
    [/카모마일|크림 카라멜/, '#e7c27a'],
    [/얼그레이|블랙티/, '#9b5a2e'],
    [/자바칩/, '#6b4a3a'],
    [/에스프레소|롱블랙|아메리카노|콜드브루$|아샷추/, '#6b3f24'],
    [/모카|초콜릿|가토|브라우니|쇼콜라|초코/, '#5b3423'],
    [/카라멜/, '#c98a3d'],
    [/연유|바닐라|라떼|카푸치노|생크림|숏/, '#c99a6b'],
    [/우베/, '#a67be0'],
    [/말차|그린티/, '#86b85f'],
    [/밀크티/, '#c9a27b'],
    [/아이스티|허브티/, '#d08a3a'],
    [/고구마/, '#e0a35b'],
    [/레몬/, '#ffd85c'],
    [/자몽|수박|레드벨벳/, '#ff7a86'],
    [/오렌지|애플망고|망고/, '#ffb340'],
    [/멜론|민트/, '#9fdc86'],
    [/피치/, '#ffb08f'],
    [/요거트|쉐이크|아이스크림|아포가토|빙수|티라미수|아박/, '#fff3dc'],
    [/치즈/, '#ffd77a'],
  ];
  const pick = (name, fallback) => (COLORS.find(([re]) => re.test(name)) || [0, fallback])[1];
  const BG = { 커피: '#fff1d6', 음료: '#e3f7f2', '간식·디저트': '#ffe6ec' };

  function kind(m) {
    const n = m.name;
    if (/에스프레소/.test(n)) return 'demitasse';
    if (/빙수|눈꽃컵/.test(n)) return 'bingsu';
    if (/모나카 \(/.test(n)) return 'bar';
    if (/소프트아이스크림/.test(n)) return 'cone';
    if (/아포가토/.test(n)) return 'affogato';
    if (/프라페|쉐이크/.test(n)) return 'frappe';
    if (/아박|티라미수/.test(n)) return 'cupdessert';
    if (/조각|브라우니/.test(n)) return 'cake';
    if (/마카롱/.test(n)) return 'macaron';
    if (/샌드위치/.test(n)) return 'sandwich';
    if (/파니니|크로크무슈|머핀/.test(n)) return 'toast';
    if (/베이글/.test(n)) return 'bagel';
    if (/반숙란/.test(n)) return 'egg';
    if (/찐밤/.test(n)) return 'chestnut';
    if (/바$/.test(n)) return 'bar';
    if (m.category === '간식·디저트') return 'cake';
    if (!m.hot) return 'iced';
    return 'hot';
  }

  const steam = '<path d="M50 22c-4-5 4-8 0-13M60 22c-4-5 4-8 0-13M70 22c-4-5 4-8 0-13" stroke="#c7cfdd" stroke-width="3" fill="none" stroke-linecap="round"/>';
  const SHAPES = {
    hot: c => `${steam}<ellipse cx="60" cy="98" rx="40" ry="8" fill="#e6ebf5"/><path d="M84 52h6a12 12 0 0 1 0 24h-8" stroke="#fff" stroke-width="7" fill="none"/><path d="M34 34h52l-6 58a6 6 0 0 1-6 5H46a6 6 0 0 1-6-5z" fill="#fff" stroke="#dfe5f0" stroke-width="2"/><ellipse cx="60" cy="36" rx="25" ry="5" fill="${c}"/><path d="M38 60h44" stroke="#3b63f6" stroke-opacity=".18" stroke-width="8"/>`,
    demitasse: c => `${steam}<ellipse cx="60" cy="94" rx="34" ry="7" fill="#e6ebf5"/><path d="M74 62h5a8 8 0 0 1 0 16h-6" stroke="#fff" stroke-width="6" fill="none"/><path d="M42 56h36l-4 30a5 5 0 0 1-5 4H51a5 5 0 0 1-5-4z" fill="#fff" stroke="#dfe5f0" stroke-width="2"/><ellipse cx="60" cy="58" rx="17" ry="4" fill="${c}"/>`,
    iced: c => `<path d="M68 8l-6 40" stroke="#3b63f6" stroke-width="5" stroke-linecap="round"/><path d="M36 30h48l-6 66a5 5 0 0 1-5 4H47a5 5 0 0 1-5-4z" fill="#ffffff" fill-opacity=".7" stroke="#dfe5f0" stroke-width="2"/><path d="M39 52h42l-4 43a4 4 0 0 1-4 3H47a4 4 0 0 1-4-3z" fill="${c}"/><rect x="45" y="56" width="11" height="11" rx="3" fill="#fff" fill-opacity=".75"/><rect x="62" y="62" width="11" height="11" rx="3" fill="#fff" fill-opacity=".75"/><rect x="34" y="27" width="52" height="6" rx="3" fill="#e6ebf5"/>`,
    frappe: c => `<path d="M64 4l-4 30" stroke="#3b63f6" stroke-width="5" stroke-linecap="round"/><path d="M38 34q22-24 44 0z" fill="#fffaf0" stroke="#eee3cf" stroke-width="2"/><path d="M36 36h48l-6 60a5 5 0 0 1-5 4H47a5 5 0 0 1-5-4z" fill="${c}" stroke="#e8dcc8" stroke-width="2"/><path d="M40 58h40" stroke="#fff" stroke-opacity=".6" stroke-width="5"/>`,
    bingsu: c => `<path d="M30 60q30-48 60 0z" fill="#fffdf6" stroke="#eee3cf" stroke-width="2"/><circle cx="52" cy="40" r="6" fill="#ffb340"/><circle cx="66" cy="36" r="6" fill="#ffc96b"/><circle cx="60" cy="48" r="5" fill="#ff9fb5"/><path d="M24 60h72l-10 30H34z" fill="#fff" stroke="#dfe5f0" stroke-width="2"/><rect x="44" y="90" width="32" height="7" rx="3" fill="#e6ebf5"/>`,
    cone: c => `<path d="M46 56l14 44 14-44z" fill="#e8b46a" stroke="#d39a4a" stroke-width="2"/><path d="M44 58q-6-14 8-18q0-16 16-12q14 2 10 16q10 8 0 14z" fill="#fffaf0" stroke="#eee3cf" stroke-width="2"/>`,
    affogato: c => `<path d="M34 46h52l-8 46a6 6 0 0 1-6 5H48a6 6 0 0 1-6-5z" fill="#fff" fill-opacity=".8" stroke="#dfe5f0" stroke-width="2"/><circle cx="60" cy="50" r="17" fill="#fffaf0" stroke="#eee3cf" stroke-width="2"/><path d="M44 56q16 12 32 0l-3 34H47z" fill="#6b3f24" fill-opacity=".85"/>`,
    cupdessert: c => `<path d="M34 40h52l-5 52a6 6 0 0 1-6 5H45a6 6 0 0 1-6-5z" fill="#fff" fill-opacity=".85" stroke="#dfe5f0" stroke-width="2"/><rect x="38" y="44" width="44" height="12" fill="#8a5a3c"/><rect x="38.6" y="56" width="42.8" height="14" fill="${c}"/><rect x="39.6" y="70" width="40.8" height="10" fill="#a57452"/><rect x="40.6" y="80" width="38.8" height="12" fill="${c}"/><circle cx="60" cy="38" r="6" fill="#ff7a86"/>`,
    cake: c => `<ellipse cx="60" cy="96" rx="40" ry="7" fill="#e6ebf5"/><path d="M26 86V56l64-20v50z" fill="${c}" stroke="#00000014" stroke-width="2"/><path d="M26 56l64-20 4 6-68 22z" fill="#fff" fill-opacity=".55"/><path d="M26 72l64-14" stroke="#fff" stroke-opacity=".7" stroke-width="5"/><circle cx="76" cy="34" r="6" fill="#ff6f7d"/>`,
    macaron: c => `<ellipse cx="60" cy="96" rx="34" ry="6" fill="#e6ebf5"/><rect x="32" y="62" width="56" height="22" rx="11" fill="#ffb0c4"/><rect x="34" y="70" width="52" height="7" fill="#fff6ee"/><rect x="36" y="36" width="48" height="22" rx="11" fill="#b5e3d8"/><rect x="38" y="44" width="44" height="7" fill="#fff6ee"/>`,
    sandwich: c => `<path d="M22 88l38-60 38 60z" fill="#f3d7a2" stroke="#d9b678" stroke-width="3"/><path d="M30 80h60" stroke="#8bcf6a" stroke-width="6"/><path d="M33 74h54" stroke="#ff8f7a" stroke-width="5"/><path d="M37 68h46" stroke="#ffd77a" stroke-width="5"/>`,
    toast: c => `<ellipse cx="60" cy="94" rx="38" ry="6" fill="#e6ebf5"/><rect x="26" y="44" width="68" height="44" rx="12" fill="#e9b66e" stroke="#c99448" stroke-width="2"/><path d="M34 60h52M34 72h52" stroke="#c99448" stroke-width="3" stroke-dasharray="6 6"/><path d="M30 50q30-12 60 0" stroke="#ffd77a" stroke-width="6" fill="none"/>`,
    bagel: c => `<ellipse cx="60" cy="94" rx="38" ry="6" fill="#e6ebf5"/><ellipse cx="60" cy="64" rx="34" ry="24" fill="#d9a05b" stroke="#b97f3c" stroke-width="2"/><ellipse cx="60" cy="62" rx="10" ry="6" fill="#fff"/><path d="M40 52l3 2M52 46l3 1M70 48l2 2M78 58l2 1" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`,
    egg: c => `<ellipse cx="60" cy="94" rx="30" ry="6" fill="#e6ebf5"/><ellipse cx="60" cy="62" rx="24" ry="30" fill="#fffaf0" stroke="#eee3cf" stroke-width="2"/><circle cx="60" cy="68" r="12" fill="#ffc542"/>`,
    chestnut: c => `<ellipse cx="60" cy="94" rx="34" ry="6" fill="#e6ebf5"/><path d="M34 78q-4-36 26-46q30 10 26 46q-26 12-52 0z" fill="#8a5232"/><path d="M36 76q24 10 48 0" stroke="#e8c48a" stroke-width="7" fill="none"/>`,
    bar: c => `<ellipse cx="60" cy="92" rx="38" ry="6" fill="#e6ebf5"/><rect x="24" y="54" width="72" height="30" rx="8" fill="${/고구마/.test(c) ? '#e0a35b' : '#d9b678'}" transform="rotate(-10 60 69)"/><path d="M30 64l60-10" stroke="#fff" stroke-opacity=".6" stroke-width="4" stroke-dasharray="3 7"/>`,
  };

  window.menuArt = function (m) {
    const k = kind(m);
    const fallback = m.category === '간식·디저트' ? '#f1c27d' : '#c99a6b';
    const color = k === 'bar' ? m.name : pick(m.name, fallback);
    const bg = BG[m.category] || '#eef3ff';
    return `<svg viewBox="0 0 120 110" role="img" aria-label="${m.name.replace(/[<>&"]/g, '')} 그림"><circle cx="60" cy="60" r="50" fill="${bg}"/>${SHAPES[k](color)}</svg>`;
  };
})();
