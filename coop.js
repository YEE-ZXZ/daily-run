(() => {
  'use strict';

  const API_BASE = window.__COOP_API_BASE || 'https://daily-run-leaderboard.netlify.app/api/coop';
  const ICE_SERVERS = [
    { urls: ['stun:stun.l.google.com:19302', 'stun:stun1.l.google.com:19302'] }
  ];
  const POLL_INTERVAL_MS = 1200;
  const CONNECTED_POLL_INTERVAL_MS = 3000;
  const PING_INTERVAL_MS = 1500;
  const ICE_TIMEOUT_MS = 4000;
  const CODE_LENGTH = 5;
  const CODE_RE = /^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{5}$/;

  const $ = (id) => document.getElementById(id);
  const el = {
    coop: $('coop'),
    coopBtn: $('coopBtn'),
    closeCoopBtn: $('closeCoopBtn'),
    coopError: $('coopError'),
    coopHome: $('coopHome'),
    coopCreateBtn: $('coopCreateBtn'),
    coopCodeInput: $('coopCodeInput'),
    coopJoinBtn: $('coopJoinBtn'),
    coopLobby: $('coopLobby'),
    coopRoomCode: $('coopRoomCode'),
    coopLinkInput: $('coopLinkInput'),
    coopCopyBtn: $('coopCopyBtn'),
    coopPlayers: $('coopPlayers'),
    coopStatus: $('coopStatus'),
    coopLeaveBtn: $('coopLeaveBtn')
  };
  if (!el.coop || !el.coopBtn) return;

  let pollTimer = 0;
  let pingTimer = 0;
  let requestSeq = 0;
  const state = {
    active: false,
    busy: false,
    leaving: false,
    role: '',
    token: '',
    code: '',
    room: null,
    pc: null,
    channel: null,
    connected: false,
    failed: false,
    rtt: null,
    offerPublished: false,
    readyForOffer: false,
    guestSeen: false,
    polling: false,
    pollFailures: 0,
    pingSeq: 0,
    pendingPings: new Map()
  };

  function escapeHtml(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, (ch) => (
      { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]
    ));
  }

  function getPlayerName() {
    try {
      const saved = JSON.parse(localStorage.getItem('daily-run-v1') || '{}');
      if (saved && typeof saved.playerName === 'string' && saved.playerName.trim()) {
        return saved.playerName.trim();
      }
      if (saved && typeof saved.playerId === 'string' && saved.playerId) {
        return `玩家${saved.playerId.replace(/[^a-zA-Z0-9]/g, '').slice(-4).toUpperCase() || '0000'}`;
      }
    } catch (err) {
      // Fall through to a local-only name.
    }
    return `玩家${Math.floor(1000 + Math.random() * 9000)}`;
  }

  function normalizeCode(value) {
    return String(value || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, CODE_LENGTH);
  }

  function showError(message) {
    if (!el.coopError) return;
    if (!message) {
      el.coopError.textContent = '';
      el.coopError.classList.add('hidden');
      return;
    }
    el.coopError.textContent = message;
    el.coopError.classList.remove('hidden');
  }

  function setStatus(text, tone) {
    if (!el.coopStatus) return;
    el.coopStatus.textContent = text;
    el.coopStatus.classList.toggle('is-ok', tone === 'ok');
    el.coopStatus.classList.toggle('is-error', tone === 'error');
  }

  function setBusy(busy) {
    state.busy = Boolean(busy);
    if (el.coopCreateBtn) el.coopCreateBtn.disabled = state.busy;
    if (el.coopJoinBtn) el.coopJoinBtn.disabled = state.busy;
    if (el.coopCodeInput) el.coopCodeInput.disabled = state.busy;
  }

  function showHomeStage() {
    if (el.coopHome) el.coopHome.classList.remove('hidden');
    if (el.coopLobby) el.coopLobby.classList.add('hidden');
  }

  function showLobbyStage() {
    if (el.coopHome) el.coopHome.classList.add('hidden');
    if (el.coopLobby) el.coopLobby.classList.remove('hidden');
  }

  function buildInviteLink(code) {
    try {
      const url = new URL(location.href);
      url.search = '';
      url.hash = '';
      url.searchParams.set('coop', code);
      return url.toString();
    } catch (err) {
      return `${location.href.split('?')[0]}?coop=${code}`;
    }
  }

  function renderPlayers(room) {
    if (!el.coopPlayers) return;
    const hostName = room && room.host && room.host.name ? room.host.name : '房主';
    const guestName = room && room.guest && room.guest.name ? room.guest.name : '等待加入';
    const rows = [
      { role: 'host', label: '房主', name: hostName, waiting: false },
      { role: 'guest', label: '队友', name: guestName, waiting: !(room && room.guest) }
    ];
    el.coopPlayers.innerHTML = rows.map((row) => {
      const self = row.role === state.role;
      return `<div class="coop-player${row.waiting ? ' is-waiting' : ''}">
        <span class="coop-role">${row.label}</span>
        <strong>${escapeHtml(row.name)}</strong>
        <em>${self ? '你' : ''}</em>
      </div>`;
    }).join('');
  }

  function updateRoomUI(room) {
    state.room = room;
    if (el.coopRoomCode) el.coopRoomCode.textContent = room.code || state.code;
    if (el.coopLinkInput) el.coopLinkInput.value = buildInviteLink(room.code || state.code);
    renderPlayers(room);
  }

  function errorText(error) {
    if (!error) return '操作失败，请稍后再试';
    if (error.code === 'room_not_found') return '房间不存在或已过期';
    if (error.code === 'room_full') return '房间已经有两名玩家了';
    return error.message || '操作失败，请稍后再试';
  }

  async function apiRequest(method, suffix, body) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);
    try {
      const res = await fetch(API_BASE + suffix, {
        method,
        headers: body ? { 'Content-Type': 'application/json' } : undefined,
        body: body ? JSON.stringify(body) : undefined,
        signal: controller.signal
      });
      let payload = null;
      try {
        payload = await res.json();
      } catch (err) {
        payload = null;
      }
      if (!res.ok || !payload || payload.ok === false) {
        const error = new Error((payload && (payload.message || payload.error)) || `请求失败（${res.status}）`);
        error.code = (payload && payload.error) || '';
        error.status = res.status;
        throw error;
      }
      return payload;
    } catch (error) {
      if (error && error.code) throw error;
      if (error && error.name === 'AbortError') {
        const timeout = new Error('连接服务超时，请稍后再试');
        timeout.code = 'timeout';
        throw timeout;
      }
      const network = new Error('连接服务失败，请检查网络后再试');
      network.code = 'network';
      throw network;
    } finally {
      clearTimeout(timer);
    }
  }

  function apiCreate(name) {
    return apiRequest('POST', '', { action: 'create', name });
  }

  function apiJoin(code, name) {
    return apiRequest('POST', '', { action: 'join', code, name });
  }

  function apiPoll() {
    const query = new URLSearchParams({
      code: state.code,
      role: state.role,
      token: state.token
    });
    return apiRequest('GET', `?${query.toString()}`);
  }

  function apiSignal(description) {
    return apiRequest('POST', '', {
      action: 'signal',
      code: state.code,
      role: state.role,
      token: state.token,
      description
    });
  }

  function notifyLeave(info) {
    if (!info || !info.active || !info.code || !info.token) return;
    try {
      fetch(API_BASE, {
        method: 'POST',
        keepalive: true,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'leave',
          code: info.code,
          role: info.role,
          token: info.token
        })
      }).catch(() => {});
    } catch (err) {
      // The room will expire on its own if this fire-and-forget request fails.
    }
  }

  function stopPolling() {
    if (pollTimer) clearTimeout(pollTimer);
    pollTimer = 0;
  }

  function stopPings() {
    if (pingTimer) clearInterval(pingTimer);
    pingTimer = 0;
    state.pendingPings.clear();
  }

  function closePeer() {
    if (state.channel) {
      try { state.channel.close(); } catch (err) { /* ignore */ }
    }
    if (state.pc) {
      try { state.pc.close(); } catch (err) { /* ignore */ }
    }
    state.channel = null;
    state.pc = null;
  }

  function resetSession() {
    stopPolling();
    stopPings();
    closePeer();
    state.active = false;
    state.busy = false;
    state.role = '';
    state.token = '';
    state.code = '';
    state.room = null;
    state.connected = false;
    state.failed = false;
    state.rtt = null;
    state.offerPublished = false;
    state.readyForOffer = false;
    state.guestSeen = false;
    state.polling = false;
    state.pollFailures = 0;
    state.pingSeq = 0;
    state.pendingPings.clear();
  }

  function leaveRoom(options) {
    if (state.leaving) return;
    state.leaving = true;
    requestSeq += 1;
    const info = {
      active: state.active,
      code: state.code,
      role: state.role,
      token: state.token
    };
    resetSession();
    setBusy(false);
    if (options && options.hide) {
      el.coop.classList.add('hidden');
      showError('');
    } else {
      showHomeStage();
      if (options && options.message) showError(options.message);
      else showError('');
    }
    notifyLeave(info);
    state.leaving = false;
  }

  function closeCoop() {
    if (state.active) {
      leaveRoom({ hide: true });
    } else {
      el.coop.classList.add('hidden');
      showHomeStage();
      showError('');
    }
  }

  function openCoop(prefillCode) {
    if (prefillCode) el.coopCodeInput.value = normalizeCode(prefillCode);
    showError('');
    if (state.active) showLobbyStage();
    else showHomeStage();
    el.coop.classList.remove('hidden');
  }

  function remoteGone(message) {
    if (!state.active) return;
    leaveRoom({ hide: false, message: message || '对方已离开房间' });
  }

  function failRoom(message) {
    if (!state.active) {
      showError(message);
      return;
    }
    leaveRoom({ hide: false, message });
  }

  function startPolling() {
    stopPolling();
    pollTimer = setTimeout(pollOnce, 0);
  }

  async function pollOnce() {
    if (!state.active || state.polling) return;
    state.polling = true;
    try {
      const room = await apiPoll();
      if (!state.active) return;
      state.pollFailures = 0;
      updateRoomUI(room);
      await handleRoom(room);
    } catch (error) {
      if (state.active) {
        if (error.code === 'room_not_found' || error.code === 'invalid_token') {
          remoteGone(state.role === 'host' ? '房间已过期，请重新创建。' : '房主已离开，房间已关闭。');
        } else if (!state.connected) {
          state.pollFailures += 1;
          if (state.pollFailures >= 2) setStatus('信令服务网络不稳定，正在重试…', 'error');
        }
      }
    } finally {
      state.polling = false;
      if (state.active) {
        pollTimer = setTimeout(pollOnce, state.connected ? CONNECTED_POLL_INTERVAL_MS : POLL_INTERVAL_MS);
      }
    }
  }

  function waitForIceGathering(pc, timeoutMs) {
    if (pc.iceGatheringState === 'complete') return Promise.resolve();
    return new Promise((resolve) => {
      let finished = false;
      const finish = () => {
        if (finished) return;
        finished = true;
        clearTimeout(timer);
        pc.removeEventListener('icegatheringstatechange', onState);
        resolve();
      };
      const onState = () => {
        if (pc.iceGatheringState === 'complete') finish();
      };
      const timer = setTimeout(finish, timeoutMs);
      pc.addEventListener('icegatheringstatechange', onState);
    });
  }

  function sendChannelMessage(payload) {
    const channel = state.channel;
    if (!channel || channel.readyState !== 'open') return;
    try {
      channel.send(JSON.stringify(payload));
    } catch (err) {
      // The close event will update the UI if the channel is gone.
    }
  }

  function updateConnectionStatus() {
    if (!state.connected) return;
    const text = state.rtt == null
      ? '连接成功 · 正在测延迟…'
      : `连接成功 · 延迟 ${state.rtt} ms`;
    setStatus(text, 'ok');
  }

  function sendPing() {
    if (!state.connected) return;
    const id = ++state.pingSeq;
    const ts = performance.now();
    state.pendingPings.set(id, ts);
    if (state.pendingPings.size > 12) {
      const first = state.pendingPings.keys().next().value;
      state.pendingPings.delete(first);
    }
    sendChannelMessage({ type: 'ping', id, ts });
  }

  function startPings() {
    stopPings();
    if (!state.connected) return;
    sendPing();
    pingTimer = setInterval(sendPing, PING_INTERVAL_MS);
  }

  function handleChannelOpen() {
    if (state.leaving || !state.active) return;
    state.connected = true;
    state.failed = false;
    state.rtt = null;
    updateConnectionStatus();
    startPings();
  }

  function handleChannelClose() {
    if (state.leaving) return;
    state.connected = false;
    state.rtt = null;
    state.failed = true;
    stopPings();
    if (state.active) setStatus('连接已断开，请离开房间后重新创建。', 'error');
  }

  function handleChannelMessage(event) {
    let message;
    try {
      message = JSON.parse(event.data);
    } catch (err) {
      return;
    }
    if (!message || typeof message !== 'object') return;
    if (message.type === 'ping') {
      sendChannelMessage({ type: 'pong', id: message.id, ts: message.ts });
    } else if (message.type === 'pong') {
      const sent = state.pendingPings.get(message.id);
      if (typeof sent !== 'number') return;
      state.pendingPings.delete(message.id);
      state.rtt = Math.max(0, Math.round(performance.now() - sent));
      updateConnectionStatus();
    }
  }

  function attachChannel(channel) {
    if (!channel) return;
    if (state.channel === channel) {
      if (channel.readyState === 'open') handleChannelOpen();
      return;
    }
    state.channel = channel;
    channel.addEventListener('open', handleChannelOpen);
    channel.addEventListener('close', handleChannelClose);
    channel.addEventListener('message', handleChannelMessage);
    if (channel.readyState === 'open') handleChannelOpen();
  }

  function handlePeerState(pc) {
    if (state.leaving || state.pc !== pc) return;
    const failed = pc.connectionState === 'failed' || pc.iceConnectionState === 'failed';
    if (!failed) return;
    state.connected = false;
    state.failed = true;
    state.rtt = null;
    stopPings();
    if (state.active) {
      setStatus('直连失败：请尝试同一 WiFi，或换网络后重新创建房间。', 'error');
    }
  }

  function createPeer(isHost) {
    if (typeof window.RTCPeerConnection !== 'function') {
      throw new Error('当前浏览器不支持 WebRTC');
    }
    const pc = new RTCPeerConnection({ iceServers: ICE_SERVERS, bundlePolicy: 'max-bundle' });
    pc.addEventListener('datachannel', (event) => attachChannel(event.channel));
    pc.addEventListener('connectionstatechange', () => handlePeerState(pc));
    pc.addEventListener('iceconnectionstatechange', () => handlePeerState(pc));
    state.pc = pc;
    if (isHost) attachChannel(pc.createDataChannel('coop-lobby', { ordered: true }));
    return pc;
  }

  async function prepareHostOffer() {
    const pc = createPeer(true);
    state.readyForOffer = false;
    const offer = await pc.createOffer();
    await pc.setLocalDescription(offer);
    await waitForIceGathering(pc, ICE_TIMEOUT_MS);
    if (!state.active || state.pc !== pc) return;
    const description = pc.localDescription;
    if (!description) throw new Error('无法生成连接信息');
    await apiSignal({ type: description.type, sdp: description.sdp });
    if (!state.active || state.pc !== pc) return;
    state.readyForOffer = true;
    if (!state.connected && !state.failed) {
      setStatus(state.guestSeen ? '队友已加入，正在建立连接…' : '等待队友加入…');
    }
  }

  async function prepareGuestAnswer(offer) {
    const pc = createPeer(false);
    await pc.setRemoteDescription(offer);
    const answer = await pc.createAnswer();
    await pc.setLocalDescription(answer);
    await waitForIceGathering(pc, ICE_TIMEOUT_MS);
    if (!state.active || state.pc !== pc) return;
    const description = pc.localDescription;
    if (!description) throw new Error('无法生成连接信息');
    await apiSignal({ type: description.type, sdp: description.sdp });
    if (!state.active || state.pc !== pc) return;
    state.readyForOffer = true;
    if (!state.connected && !state.failed) setStatus('正在建立直连…');
  }

  async function handleRoom(room) {
    if (!state.active) return;
    if (state.role === 'host') {
      if (!room.guest) {
        if (state.guestSeen) {
          remoteGone('队友已离开，房间已关闭。');
          return;
        }
        if (!state.connected && !state.failed) {
          setStatus(state.readyForOffer ? '等待队友加入…' : '正在准备连接…');
        }
        return;
      }
      state.guestSeen = true;
      if (state.connected || state.failed) return;
      if (state.offerPublished === false) return;
      if (room.guest.answer && state.pc && !state.remoteDescSet && state.pc.signalingState === 'have-local-offer') {
        try {
          await state.pc.setRemoteDescription(room.guest.answer);
          if (!state.active) return;
          state.remoteDescSet = true;
          if (!state.connected && !state.failed) setStatus('正在建立直连…');
        } catch (err) {
          failRoom('无法建立直连：' + errorText(err));
        }
        return;
      }
      if (!state.remoteDescSet) {
        setStatus(state.readyForOffer ? '队友已加入，正在等待连接响应…' : '正在准备连接…');
      }
      return;
    }

    if (state.connected || state.failed) return;
    if (room.host.offer && !state.pc) {
      try {
        await prepareGuestAnswer(room.host.offer);
      } catch (err) {
        failRoom('无法建立直连：' + errorText(err));
      }
      return;
    }
    if (!state.pc) setStatus('正在等待房主准备连接…');
    else if (!state.connected && !state.failed) setStatus('正在建立直连…');
  }

  async function createRoom() {
    if (state.active || state.busy) return;
    const seq = ++requestSeq;
    showError('');
    setBusy(true);
    try {
      const data = await apiCreate(getPlayerName());
      if (seq !== requestSeq) {
        notifyLeave({ active: true, code: data.code, role: data.role, token: data.token });
        return;
      }
      state.active = true;
      state.role = 'host';
      state.token = data.token;
      state.code = data.code;
      state.failed = false;
      state.connected = false;
      state.rtt = null;
      state.remoteDescSet = false;
      state.readyForOffer = false;
      state.offerPublished = false;
      state.guestSeen = false;
      showLobbyStage();
      updateRoomUI(data);
      setStatus('正在准备连接…');
      startPolling();
      setBusy(false);
      try {
        await prepareHostOffer();
        if (state.active && state.role === 'host') state.offerPublished = true;
      } catch (err) {
        if (state.active) failRoom('无法创建直连：' + errorText(err));
      }
    } catch (err) {
      if (state.active) failRoom(errorText(err));
      else showError(errorText(err));
    } finally {
      setBusy(false);
    }
  }

  async function joinRoom(explicitCode) {
    if (state.active || state.busy) return;
    const code = normalizeCode(explicitCode || (el.coopCodeInput && el.coopCodeInput.value));
    if (!CODE_RE.test(code)) {
      showError('请输入正确的 5 位房间码');
      return;
    }
    if (el.coopCodeInput) el.coopCodeInput.value = code;
    showError('');
    const seq = ++requestSeq;
    setBusy(true);
    try {
      const data = await apiJoin(code, getPlayerName());
      if (seq !== requestSeq) {
        notifyLeave({ active: true, code: data.code, role: data.role, token: data.token });
        return;
      }
      state.active = true;
      state.role = 'guest';
      state.token = data.token;
      state.code = data.code;
      state.failed = false;
      state.connected = false;
      state.rtt = null;
      state.remoteDescSet = false;
      state.readyForOffer = false;
      state.guestSeen = false;
      showLobbyStage();
      updateRoomUI(data);
      setStatus('正在等待房主准备连接…');
      startPolling();
    } catch (err) {
      if (state.active) failRoom(errorText(err));
      else showError(errorText(err));
    } finally {
      setBusy(false);
    }
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise((resolve, reject) => {
      try {
        const input = document.createElement('textarea');
        input.value = text;
        input.setAttribute('readonly', '');
        input.style.position = 'fixed';
        input.style.left = '-9999px';
        document.body.appendChild(input);
        input.select();
        const ok = document.execCommand('copy');
        document.body.removeChild(input);
        if (ok) resolve();
        else reject(new Error('copy failed'));
      } catch (err) {
        reject(err);
      }
    });
  }

  el.coopBtn.addEventListener('click', () => openCoop());
  el.closeCoopBtn.addEventListener('click', closeCoop);
  el.coopLeaveBtn.addEventListener('click', () => leaveRoom({ hide: true }));
  el.coopCreateBtn.addEventListener('click', createRoom);
  el.coopJoinBtn.addEventListener('click', () => joinRoom());
  el.coopCodeInput.addEventListener('input', () => {
    const clean = normalizeCode(el.coopCodeInput.value);
    if (el.coopCodeInput.value !== clean) el.coopCodeInput.value = clean;
  });
  el.coopCodeInput.addEventListener('keydown', (event) => {
    if (event.code === 'Enter') {
      event.preventDefault();
      joinRoom();
    }
  });
  el.coopLinkInput.addEventListener('focus', () => el.coopLinkInput.select());
  el.coopLinkInput.addEventListener('click', () => el.coopLinkInput.select());
  el.coopCopyBtn.addEventListener('click', () => {
    const text = el.coopLinkInput.value || buildInviteLink(state.code);
    copyText(text).then(() => {
      const original = el.coopCopyBtn.textContent;
      el.coopCopyBtn.textContent = '已复制';
      setTimeout(() => { el.coopCopyBtn.textContent = original; }, 1500);
    }).catch(() => {
      el.coopLinkInput.focus();
      el.coopLinkInput.select();
      showError('复制失败，请手动长按链接复制。');
    });
  });

  window.addEventListener('keydown', (event) => {
    if (event.code === 'Escape' && !el.coop.classList.contains('hidden')) closeCoop();
  });

  window.addEventListener('pagehide', () => {
    if (!state.active) return;
    try {
      const body = JSON.stringify({
        action: 'leave',
        code: state.code,
        role: state.role,
        token: state.token
      });
      if (navigator.sendBeacon) {
        navigator.sendBeacon(API_BASE, new Blob([body], { type: 'text/plain;charset=UTF-8' }));
      }
    } catch (err) {
      // Ignore unload cleanup failures.
    }
  });

  window.__dailyRunCoop = {
    open: openCoop,
    close: closeCoop,
    create: createRoom,
    join: joinRoom,
    leave: () => leaveRoom({ hide: true }),
    state: () => ({
      active: state.active,
      role: state.role,
      code: state.code,
      connected: state.connected,
      rtt: state.rtt
    })
  };

  const invite = normalizeCode(new URLSearchParams(location.search).get('coop'));
  if (invite && CODE_RE.test(invite)) {
    try {
      history.replaceState(null, '', location.pathname + location.hash);
    } catch (err) {
      // Keep the query string if history is unavailable.
    }
    openCoop();
    el.coopCodeInput.value = invite;
    joinRoom(invite);
  }
})();
