'use strict';
// 주문자 본인의 주문 보기·수정·취소 (app.js, admin-edit.js 다음에 불러옵니다)
const MINE_KEY = 'twosome-my-orders-v1';
function readMine() { try { return JSON.parse(localStorage.getItem(MINE_KEY) || '[]'); } catch { return []; } }
function saveMine(list) { try { localStorage.setItem(MINE_KEY, JSON.stringify(list.slice(-30))); } catch {} }
function rememberMine(order) {
  if (!order || !order.editKey) return;
  const list = readMine().filter(x => x.orderId !== order.orderId);
  list.push({ orderId: order.orderId, editKey: order.editKey, time: order.time });
  saveMine(list);
}

(function () {
  if (isAdmin) return;
  const recent = () => readMine().filter(x => Date.now() - new Date(x.time).getTime() < 7 * 864e5);

  async function fetchMine() {
    const mine = recent();
    if (demo) {
      const rows = readLocal();
      return mine.map(m => rows.find(r => r.orderId === m.orderId && r.editKey === m.editKey)).filter(Boolean).map(o => ({ ...o, editKey: o.editKey }));
    }
    const out = [];
    for (const m of mine) {
      try { const o = (await request({ action: 'myOrder', orderId: m.orderId, editKey: m.editKey })).order; out.push({ ...o, editKey: m.editKey }); }
      catch { /* 삭제된 주문 등은 건너뜀 */ }
    }
    return out;
  }

  function card(o) {
    const open = o.status === '접수' && !orderClosed;
    return `<div class="mine-card">
      <div class="row"><b>${esc(o.nickname)} <small class="muted">${esc(o.orderId)}</small></b><span class="badge s-${esc(o.status)}">${esc(o.status)}</span></div>
      <ul>${o.items.map(i => `<li>${esc(i.name)} · ${esc(optionText(i))} × ${i.qty}</li>`).join('')}</ul>
      <div class="row"><b>${money(o.total)}</b>${open
        ? `<span class="row-actions"><button class="secondary sm" data-medit="${esc(o.orderId)}">✏️ 수정</button><button class="danger sm" data-mcancel="${esc(o.orderId)}">주문 취소</button></span>`
        : `<small class="muted">${o.status === '취소' ? '취소된 주문입니다.' : orderClosed && o.status === '접수' ? '주문이 마감되어 수정할 수 없어요.' : '담당자가 준비를 시작해 수정할 수 없어요.'}</small>`}</div>
    </div>`;
  }

  let shown = [];
  async function openMine() {
    busy(true, '내 주문을 불러오는 중...');
    try { shown = (await fetchMine()).sort((a, b) => b.time.localeCompare(a.time)); }
    catch (e) { shown = []; toast(e.message); }
    finally { busy(false); }
    modal('🙋 내 주문', `
      ${shown.length ? shown.map(card).join('') : '<p class="empty">이 기기에서 접수한 주문이 없어요.</p>'}
      <form id="findMine" class="find-mine">
        <h3>다른 기기에서 주문했나요?</h3>
        <p class="muted">주문할 때 쓴 이름과 PIN 4자리로 오늘 주문을 찾습니다. 5번 틀리면 10분 동안 잠겨요.</p>
        <div class="grid2"><input id="fmName" maxlength="30" required placeholder="이름"><input id="fmPin" inputmode="numeric" pattern="[0-9]{4}" maxlength="4" required autocomplete="off" placeholder="PIN 4자리"></div>
        <button class="wide">내 주문 찾기</button>
      </form>`);
    $('#findMine').onsubmit = findMine;
  }

  async function findMine(e) {
    e.preventDefault();
    const nickname = $('#fmName').value.trim(), pin = $('#fmPin').value.trim();
    if (!/^\d{4}$/.test(pin)) return toast('PIN은 숫자 4자리로 입력해 주세요.');
    busy(true, '주문을 찾는 중...');
    try {
      let found;
      if (demo) {
        found = readLocal().filter(o => o.nickname === nickname && o.pin === pin && new Date(o.time).toLocaleDateString('sv-SE', { timeZone: 'Asia/Seoul' }) === today());
        if (!found.length) throw Error('오늘 주문 중 이름과 PIN이 맞는 주문이 없습니다.');
      } else found = (await request({ action: 'findMine', nickname, pin })).orders;
      found.forEach(rememberMine);
      busy(false);
      toast(`주문 ${found.length}건을 찾았어요.`);
      await openMine();
    } catch (err) { toast(err.message); } finally { busy(false); }
  }

  async function cancelMine(o) {
    if (!confirm(`${o.orderId} 주문을 취소할까요?`)) return;
    busy(true, '주문을 취소하는 중...');
    try {
      if (demo) {
        const rows = readLocal(), r = rows.find(x => x.orderId === o.orderId && x.editKey === o.editKey);
        if (!r || r.status !== '접수') throw Error('담당자가 이미 준비를 시작해 취소할 수 없습니다.');
        r.status = '취소'; saveLocal(rows);
      } else await request({ action: 'myCancel', orderId: o.orderId, editKey: o.editKey });
      busy(false); toast('주문을 취소했어요.'); await openMine();
    } catch (err) { toast(err.message); } finally { busy(false); }
  }

  $('#myOrdersBtn').hidden = false;
  $('#myOrdersBtn').onclick = openMine;
  $('#modalBody').addEventListener('click', e => {
    const ed = e.target.closest('[data-medit]'), cc = e.target.closest('[data-mcancel]');
    const o = shown.find(x => x.orderId === (ed || cc)?.dataset[ed ? 'medit' : 'mcancel']);
    if (!o) return;
    if (ed) window.openOrderEditor(o, { mode: 'self', editKey: o.editKey, onDone: openMine });
    if (cc) cancelMine(o);
  });
})();
