'use strict';
// 관리자 주문 추가·편집·삭제 (app.js의 menus, orders, request, readLocal 등을 사용합니다)
(function () {
  let draft = null; // { orderId, nickname, items: [{id,temp,size,shots,decaf,qty}] }

  const menuById = id => menus.find(m => m.id === id);
  const defaults = m => ({ id: m.id, temp: m.ice ? 'ICE' : m.hot ? 'HOT' : '', size: m.size ? 'regular' : '', shots: 0, decaf: false, qty: 1 });
  const normalize = (i, m) => ({
    id: m.id,
    temp: (i.temp === 'HOT' && m.hot) || (i.temp === 'ICE' && m.ice) ? i.temp : (m.ice ? 'ICE' : m.hot ? 'HOT' : ''),
    size: m.size ? (i.size === 'large' ? 'large' : 'regular') : '',
    shots: m.shot ? Math.min(2, Math.max(0, +i.shots || 0)) : 0,
    decaf: m.decaf ? !!i.decaf : false,
    qty: Math.min(99, Math.max(1, Math.floor(+i.qty) || 1)),
  });

  function menuOptions(selected) {
    const cats = [...new Set(menus.map(m => m.category))];
    return cats.map(c => `<optgroup label="${esc(c)}">${menus.filter(m => m.category === c).map(m =>
      `<option value="${esc(m.id)}" ${m.id === selected ? 'selected' : ''}>${esc(m.name)} (${money(m.price)})</option>`).join('')}</optgroup>`).join('');
  }

  function lineHTML(i, n) {
    const m = menuById(i.id);
    const sel = (name, opts) => `<label>${name}<select data-f="${name}" data-n="${n}">${opts}</select></label>`;
    const fields = [];
    if (m.hot || m.ice) fields.push(sel('온도', `${m.ice ? `<option value="ICE" ${i.temp === 'ICE' ? 'selected' : ''}>ICE</option>` : ''}${m.hot ? `<option value="HOT" ${i.temp === 'HOT' ? 'selected' : ''}>HOT</option>` : ''}`));
    if (m.size) fields.push(sel('사이즈', `<option value="regular">레귤러</option><option value="large" ${i.size === 'large' ? 'selected' : ''}>라지 (+600원)</option>`));
    if (m.shot) fields.push(sel('샷 추가', [0, 1, 2].map(v => `<option value="${v}" ${i.shots === v ? 'selected' : ''}>${v ? v + '샷 (+' + money(v * 500) + ')' : '없음'}</option>`).join('')));
    if (m.decaf) fields.push(`<label>디카페인<select data-f="디카페인" data-n="${n}"><option value="">아니오</option><option value="1" ${i.decaf ? 'selected' : ''}>예 (+500원)</option></select></label>`);
    fields.push(`<label>수량<input type="number" min="1" max="99" value="${i.qty}" data-f="수량" data-n="${n}"></label>`);
    return `<div class="edit-line"><label>메뉴<select data-f="메뉴" data-n="${n}">${menuOptions(i.id)}</select></label>
      <div class="grid2">${fields.join('')}</div>
      <div class="line-foot"><b>${money(unitPrice(m, i) * i.qty)}</b><button type="button" class="danger sm" data-drop="${n}">이 품목 빼기</button></div></div>`;
  }

  function render() {
    const total = draft.items.reduce((s, i) => s + unitPrice(menuById(i.id), i) * i.qty, 0);
    modal(draft.orderId ? `주문 편집 · ${draft.orderId}` : '주문 추가', `
      <form id="editForm">
        <div class="field"><label for="editName">주문자 이름</label><input id="editName" maxlength="30" required value="${esc(draft.nickname)}" placeholder="이름 또는 닉네임"></div>
        ${draft.orderId ? '' : `<p class="muted">${esc($('#orderDate').value)} 날짜의 주문으로 추가됩니다.</p>`}
        <div id="editLines">${draft.items.map(lineHTML).join('')}</div>
        <button type="button" class="secondary wide" id="addLine">➕ 품목 추가</button>
        <div class="row total"><b>합계</b><b>${money(total)}</b></div>
        <button class="wide">${draft.orderId ? '수정 저장' : '주문 추가'}</button>
      </form>`);
    $('#editName').oninput = e => (draft.nickname = e.target.value);
    $('#addLine').onclick = () => { draft.items.push(defaults(menus[0])); render(); };
    $('#editLines').onchange = onChange;
    $('#editLines').onclick = e => {
      const b = e.target.closest('[data-drop]');
      if (!b) return;
      if (draft.items.length === 1) return toast('품목이 하나 이상 있어야 해요. 주문을 없애려면 삭제를 눌러 주세요.');
      draft.items.splice(+b.dataset.drop, 1); render();
    };
    $('#editForm').onsubmit = save;
  }

  function onChange(e) {
    const f = e.target.dataset.f, n = +e.target.dataset.n, i = draft.items[n], v = e.target.value;
    if (f === '메뉴') { const m = menuById(v); draft.items[n] = normalize({ ...i, id: v }, m); }
    if (f === '온도') i.temp = v;
    if (f === '사이즈') i.size = v;
    if (f === '샷 추가') i.shots = +v;
    if (f === '디카페인') i.decaf = v === '1';
    if (f === '수량') i.qty = Math.min(99, Math.max(1, Math.floor(+v) || 1));
    const name = draft.nickname; render(); draft.nickname = name;
  }

  function openEditor(order) {
    if (!menus.length) return toast('메뉴를 불러오지 못해 편집할 수 없어요.');
    if (order) {
      const missing = order.items.filter(i => !menuById(i.id));
      if (missing.length) return toast(`판매 중지된 메뉴(${missing.map(i => i.name).join(', ')})가 있어 편집할 수 없어요.`);
      draft = { orderId: order.orderId, nickname: order.nickname, items: order.items.map(i => normalize(i, menuById(i.id))) };
    } else draft = { orderId: '', nickname: '', items: [defaults(menus[0])] };
    render();
  }

  function fullItems(items) {
    return items.map(i => { const m = menuById(i.id); return { id: m.id, name: m.name, temp: i.temp, size: i.size, shots: i.shots, decaf: i.decaf, qty: i.qty, unit: unitPrice(m, i) }; });
  }

  async function save(e) {
    e.preventDefault();
    const nickname = $('#editName').value.trim();
    if (!nickname) return toast('주문자 이름을 입력해 주세요.');
    if (!demo && !$('#adminToken').value) return toast('관리자 비밀번호를 먼저 입력해 주세요.');
    const date = $('#orderDate').value;
    busy(true, '주문을 저장하고 있어요...');
    try {
      if (demo) {
        const rows = readLocal(), items = fullItems(draft.items), total = items.reduce((s, i) => s + i.unit * i.qty, 0);
        if (draft.orderId) Object.assign(rows.find(r => r.orderId === draft.orderId), { nickname, items, total });
        else rows.push({ orderId: `${date.replaceAll('-', '')}-${uid().slice(0, 4).toUpperCase()}`, time: (date === today() ? new Date() : new Date(date + 'T12:00:00+09:00')).toISOString(), nickname, items, total, status: '접수' });
        saveLocal(rows);
      } else {
        await request({ action: 'adminSave', adminToken: $('#adminToken').value, date, order: { orderId: draft.orderId, nickname, items: draft.items.map(({ id, temp, size, shots, decaf, qty }) => ({ id, temp, size, shots, decaf, qty })) } });
      }
      const wasEdit = !!draft.orderId;
      $('#modal').close();
      await loadOrders();
      toast(wasEdit ? '주문을 수정했어요.' : '주문을 추가했어요.');
    } catch (err) { toast(err.message); } finally { busy(false); }
  }

  async function remove(order) {
    if (!confirm(`${order.nickname} 님의 주문(${order.orderId})을 삭제할까요?\n삭제하면 되돌릴 수 없습니다. 기록을 남기려면 상태를 '취소'로 바꾸세요.`)) return;
    if (!demo && !$('#adminToken').value) return toast('관리자 비밀번호를 먼저 입력해 주세요.');
    busy(true, '주문을 삭제하고 있어요...');
    try {
      if (demo) saveLocal(readLocal().filter(r => r.orderId !== order.orderId));
      else await request({ action: 'delete', adminToken: $('#adminToken').value, orderId: order.orderId });
      await loadOrders();
      toast('주문을 삭제했어요.');
    } catch (err) { toast(err.message); } finally { busy(false); }
  }

  $('#addOrder').onclick = () => openEditor(null);
  $('#orders').addEventListener('click', e => {
    const ed = e.target.closest('[data-edit]'), del = e.target.closest('[data-del]');
    if (ed) openEditor(orders.find(o => o.orderId === ed.dataset.edit));
    if (del) remove(orders.find(o => o.orderId === del.dataset.del));
  });
})();
