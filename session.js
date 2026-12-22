/************************************************************
 * TAX404 shared sessions
 * Each phone keeps one player's sheet. A short code puts those
 * phones in the same game, and edits show up for everyone.
 *
 * Rooms ride on a public MQTT broker. Payloads are encrypted
 * with the room code, so the code is what lets a phone in.
 ************************************************************/
(function () {
  const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const CODE_LEN = 5;
  const BROKERS = [
    "wss://broker.emqx.io:8084/mqtt",
    "wss://broker.hivemq.com:8884/mqtt"
  ];
  const TOPIC_PREFIX = "haggleoff/tax404/r/";
  const SEAT_KEY = "tax404.sharedSeat";
  const MAX_PLAYERS = 7;
  const CREATE_PROBE_MS = 1100;
  const JOIN_WAIT_MS = 4500;

  const textEncoder = new TextEncoder();
  const textDecoder = new TextDecoder();

  function concatBytes(parts) {
    let n = 0;
    for (let i = 0; i < parts.length; i++) n += parts[i].length;
    const out = new Uint8Array(n);
    let o = 0;
    for (let i = 0; i < parts.length; i++) {
      out.set(parts[i], o);
      o += parts[i].length;
    }
    return out;
  }

  function encodeRemaining(n) {
    const bytes = [];
    do {
      let d = n % 128;
      n = Math.floor(n / 128);
      if (n > 0) d |= 128;
      bytes.push(d);
    } while (n > 0);
    return new Uint8Array(bytes);
  }

  function mqttStr(s) {
    const b = textEncoder.encode(s);
    const out = new Uint8Array(2 + b.length);
    out[0] = (b.length >> 8) & 255;
    out[1] = b.length & 255;
    out.set(b, 2);
    return out;
  }

  function mqttBytes(b) {
    const out = new Uint8Array(2 + b.length);
    out[0] = (b.length >> 8) & 255;
    out[1] = b.length & 255;
    out.set(b, 2);
    return out;
  }

  function hex(bytes) {
    let s = "";
    for (let i = 0; i < bytes.length; i++) s += bytes[i].toString(16).padStart(2, "0");
    return s;
  }

  function randomFromAlphabet(len) {
    const buf = new Uint8Array(len);
    crypto.getRandomValues(buf);
    let s = "";
    for (let i = 0; i < len; i++) s += ALPHABET[buf[i] % ALPHABET.length];
    return s;
  }

  function parsePackets(bytes) {
    const out = [];
    let o = 0;
    while (o < bytes.length) {
      const type = bytes[o] >> 4;
      let i = o + 1;
      let mult = 1;
      let rem = 0;
      let b = 0;
      let guard = 0;
      do {
        if (i >= bytes.length) return { packets: out, rest: bytes.slice(o) };
        b = bytes[i++];
        rem += (b & 127) * mult;
        mult *= 128;
        guard++;
      } while ((b & 128) && guard < 4);
      if (i + rem > bytes.length) return { packets: out, rest: bytes.slice(o) };
      out.push({ type: type, rest: bytes.slice(i, i + rem) });
      o = i + rem;
    }
    return { packets: out, rest: new Uint8Array(0) };
  }

  function decodePublish(rest) {
    const tl = (rest[0] << 8) | rest[1];
    const topic = textDecoder.decode(rest.slice(2, 2 + tl));
    return { topic: topic, payload: rest.slice(2 + tl) };
  }

  function MqttSocket() {
    this.ws = null;
    this.buf = new Uint8Array(0);
    this.queue = [];
    this.alive = false;
    this.intentional = false;
    this.brokerIndex = 0;
    this.url = BROKERS[0];
    this.clientId = "";
    this.willTopic = "";
    this.willPayload = new Uint8Array(0);
    this.packetId = 1;
    this.pingTimer = null;
    this.reconnectTimer = null;
    this.backoff = 800;
    this.onmessage = null;
    this.onstatus = null;
    this._opened = false;
  }

  MqttSocket.prototype.connect = function (opts) {
    this.clientId = opts.clientId;
    this.willTopic = opts.willTopic;
    this.willPayload = opts.willPayload || new Uint8Array(0);
    this.intentional = false;
    this._opened = false;
    this.brokerIndex = 0;
    this.url = BROKERS[0];
    this.open();
  };

  MqttSocket.prototype.open = function () {
    const self = this;
    if (this.ws && (this.ws.readyState === 0 || this.ws.readyState === 1)) return;
    let ws;
    try {
      ws = new WebSocket(this.url, ["mqtt"]);
    } catch (err) {
      this.failOver();
      return;
    }
    ws.binaryType = "arraybuffer";
    this.ws = ws;
    const failTimer = setTimeout(function () {
      if (!self.alive && self.ws === ws) {
        try { ws.close(); } catch (e) { /* ignore */ }
        self.failOver();
      }
    }, 7000);
    ws.onopen = function () {
      try { ws.send(self.connectPacket()); } catch (e) { /* ignore */ }
    };
    ws.onmessage = function (ev) {
      const chunk = new Uint8Array(ev.data);
      self.buf = concatBytes([self.buf, chunk]);
      const parsed = parsePackets(self.buf);
      self.buf = parsed.rest;
      for (let i = 0; i < parsed.packets.length; i++) {
        const pkt = parsed.packets[i];
        if (pkt.type === 2) {
          clearTimeout(failTimer);
          const code = pkt.rest[1] || 0;
          if (code !== 0) {
            self.alive = false;
            try { ws.close(); } catch (e) { /* ignore */ }
            self.failOver();
            return;
          }
          self.alive = true;
          self.backoff = 800;
          self._opened = true;
          if (self.onstatus) self.onstatus("open");
          self.flush();
          self.startPing();
        } else if (self.onmessage) {
          self.onmessage(pkt);
        }
      }
    };
    ws.onerror = function () { /* close handler retries */ };
    ws.onclose = function () {
      clearTimeout(failTimer);
      self.alive = false;
      self.stopPing();
      if (self.ws !== ws) return;
      if (self.intentional) {
        if (self.onstatus) self.onstatus("closed");
        return;
      }
      if (!self._opened) {
        self.failOver();
        return;
      }
      if (self.onstatus) self.onstatus("reconnecting");
      const wait = self.backoff;
      self.backoff = Math.min(8000, self.backoff * 2);
      self.reconnectTimer = setTimeout(function () { self.open(); }, wait);
    };
  };

  MqttSocket.prototype.failOver = function () {
    if (this.intentional) return;
    if (!this._opened && this.brokerIndex < BROKERS.length - 1) {
      this.brokerIndex += 1;
      this.url = BROKERS[this.brokerIndex];
      this.ws = null;
      this.open();
      return;
    }
    if (this.onstatus) this.onstatus(this._opened ? "reconnecting" : "error");
    if (this._opened) {
      const self = this;
      this.reconnectTimer = setTimeout(function () { self.open(); }, this.backoff);
    }
  };

  MqttSocket.prototype.connectPacket = function () {
    const flags = 0x02 | 0x04;
    const vh = concatBytes([
      mqttStr("MQTT"),
      new Uint8Array([4, flags, 0, 20])
    ]);
    const payload = concatBytes([
      mqttStr(this.clientId),
      mqttStr(this.willTopic),
      mqttBytes(this.willPayload)
    ]);
    const body = concatBytes([vh, payload]);
    return concatBytes([new Uint8Array([0x10]), encodeRemaining(body.length), body]);
  };

  MqttSocket.prototype.subscribe = function (topic) {
    const pid = this.packetId++;
    const body = concatBytes([
      new Uint8Array([(pid >> 8) & 255, pid & 255]),
      mqttStr(topic),
      new Uint8Array([0])
    ]);
    this.sendRaw(concatBytes([new Uint8Array([0x82]), encodeRemaining(body.length), body]));
  };

  MqttSocket.prototype.publish = function (topic, payload) {
    const body = concatBytes([mqttStr(topic), payload]);
    this.sendRaw(concatBytes([new Uint8Array([0x30]), encodeRemaining(body.length), body]));
  };

  MqttSocket.prototype.sendRaw = function (bytes) {
    if (this.alive && this.ws && this.ws.readyState === 1) this.ws.send(bytes);
    else this.queue.push(bytes);
  };

  MqttSocket.prototype.flush = function () {
    const q = this.queue;
    this.queue = [];
    for (let i = 0; i < q.length; i++) {
      if (this.ws && this.ws.readyState === 1) this.ws.send(q[i]);
    }
  };

  MqttSocket.prototype.startPing = function () {
    const self = this;
    this.stopPing();
    this.pingTimer = setInterval(function () {
      if (self.alive && self.ws && self.ws.readyState === 1) {
        try { self.ws.send(new Uint8Array([0xC0, 0x00])); } catch (e) { /* ignore */ }
      }
    }, 10000);
  };

  MqttSocket.prototype.stopPing = function () {
    if (this.pingTimer) clearInterval(this.pingTimer);
    this.pingTimer = null;
  };

  MqttSocket.prototype.close = function () {
    this.intentional = true;
    if (this.reconnectTimer) clearTimeout(this.reconnectTimer);
    this.stopPing();
    const ws = this.ws;
    this.ws = null;
    this.alive = false;
    if (ws && ws.readyState === 1) {
      try { ws.send(new Uint8Array([0xE0, 0x00])); } catch (e) { /* ignore */ }
      try { ws.close(); } catch (e) { /* ignore */ }
    } else if (ws) {
      try { ws.close(); } catch (e) { /* ignore */ }
    }
  };

  async function deriveRoom(code) {
    const roomHash = new Uint8Array(await crypto.subtle.digest("SHA-256", textEncoder.encode("tax404-topic:" + code)));
    const keyRaw = await crypto.subtle.digest("SHA-256", textEncoder.encode("tax404-room:" + code));
    const key = await crypto.subtle.importKey("raw", keyRaw, "AES-GCM", false, ["encrypt", "decrypt"]);
    return { roomId: hex(roomHash).slice(0, 20), key: key };
  }

  async function encryptJson(key, obj) {
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const pt = textEncoder.encode(JSON.stringify(obj));
    const ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv: iv }, key, pt));
    return concatBytes([iv, ct]);
  }

  async function decryptJson(key, bytes) {
    if (!bytes || bytes.length < 13) throw new Error("short");
    const iv = bytes.slice(0, 12);
    const ct = bytes.slice(12);
    const pt = await crypto.subtle.decrypt({ name: "AES-GCM", iv: iv }, key, ct);
    return JSON.parse(textDecoder.decode(pt));
  }

  function freshState() {
    return {
      phase: { v: "lobby", rev: 0 },
      price: { v: 5, rev: 0 },
      turn: null,
      direction: 1,
      directionRev: 0,
      seats: [],
      seatsRev: 0,
      hostId: null,
      ready: { v: false, rev: 0 },
      round: 0,
      players: new Map(),
      debts: new Map(),
      notice: null,
      endgame: null,
      filing: null
    };
  }

  function readJson(key) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  function cleanName(name) {
    return String(name || "").trim().slice(0, 10);
  }

  function cleanCode(code) {
    return String(code || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, CODE_LEN);
  }

  function createTaxSession() {
    const api = {
      active: false,
      playerId: null,
      name: "",
      joinedAt: 0,
      code: "",
      status: "idle",
      onUpdate: null
    };

    let mqtt = null;
    let key = null;
    let topic = "";
    let state = freshState();
    let presence = {};
    let connGen = 0;
    let probing = false;
    let collision = false;
    let gotSnapshot = false;
    let holdEmit = false;
    let sendChain = Promise.resolve();
    let heartTimer = null;
    let openedOnce = false;

    function cacheKey() {
      return "tax404.sharedCache." + api.code + "." + api.playerId;
    }

    function saveSeat() {
      try {
        localStorage.setItem(SEAT_KEY, JSON.stringify({
          code: api.code,
          playerId: api.playerId,
          name: api.name,
          joinedAt: api.joinedAt
        }));
      } catch (e) { /* ignore */ }
    }

    function saveCache() {
      if (!api.active || !api.code) return;
      try {
        localStorage.setItem(cacheKey(), JSON.stringify(snapshotObject()));
      } catch (e) { /* ignore */ }
    }

    function snapshotObject() {
      return {
        type: "snapshot",
        phase: state.phase,
        price: state.price,
        turn: state.turn,
        direction: state.direction === -1 ? -1 : 1,
        directionRev: state.directionRev || 0,
        seats: state.seats,
        seatsRev: state.seatsRev,
        hostId: state.hostId,
        ready: state.ready,
        round: state.round,
        players: Array.from(state.players.values()),
        debts: Array.from(state.debts.values()),
        endgame: copyGate(state.endgame),
        filing: copyFiling(state.filing)
      };
    }

    function livePlayers() {
      return Array.from(state.players.values()).filter(function (p) { return p && !p.left && p.id; });
    }

    function playOrder() {
      const byId = {};
      livePlayers().forEach(function (p) { byId[p.id] = p; });
      const ordered = [];
      (state.seats || []).forEach(function (id) {
        if (byId[id]) {
          ordered.push(byId[id]);
          delete byId[id];
        }
      });
      const rest = Object.keys(byId).map(function (id) { return byId[id]; }).sort(function (a, b) {
        return (a.joinedAt || 0) - (b.joinedAt || 0) || String(a.id).localeCompare(String(b.id));
      });
      return ordered.concat(rest);
    }

    function syncLobbySeats() {
      if (!api.active || api.playerId !== state.hostId) return;
      if (!state.phase || state.phase.v !== "lobby") return;
      const ordered = playOrder().map(function (p) { return p.id; });
      const cur = state.seats || [];
      const same = ordered.length === cur.length && ordered.every(function (id, i) { return id === cur[i]; });
      if (same) return;
      state.seats = ordered;
      state.seatsRev = (state.seatsRev || 0) + 1;
      send({ type: "order", seats: state.seats.slice(), seatsRev: state.seatsRev });
    }

    function view() {
      const now = Date.now();
      const rank = {};
      (state.seats || []).forEach(function (id, i) { rank[id] = i; });
      const players = livePlayers()
        .sort(function (a, b) {
          const ra = rank[a.id];
          const rb = rank[b.id];
          const aKnown = ra != null;
          const bKnown = rb != null;
          if (aKnown && bKnown) return ra - rb;
          if (aKnown) return -1;
          if (bKnown) return 1;
          return (a.joinedAt || 0) - (b.joinedAt || 0) || String(a.id).localeCompare(String(b.id));
        })
        .map(function (p) {
          const seen = presence[p.id] || 0;
          const online = p.id === api.playerId
            ? api.status === "connected"
            : (now - seen) < 28000;
          return Object.assign({}, p, { online: online });
        });
      return {
        code: api.code,
        playerId: api.playerId,
        hostId: state.hostId,
        ready: !!(state.ready && state.ready.v),
        status: api.status,
        phase: state.phase.v,
        price: state.price.v,
        turn: state.turn ? Object.assign({}, state.turn) : null,
        direction: state.direction === -1 ? -1 : 1,
        seats: state.seats.slice(),
        players: players,
        debts: Array.from(state.debts.values()).map(function (d) { return Object.assign({}, d); }),
        round: state.round,
        notice: state.notice ? Object.assign({}, state.notice) : null,
        endgame: copyGate(state.endgame),
        filing: copyFiling(state.filing)
      };
    }

    function emit(reason) {
      if (holdEmit || probing || !api.active) return;
      saveCache();
      if (typeof api.onUpdate === "function") {
        try { api.onUpdate(reason, view()); } catch (err) { console.error(err); }
      }
    }

    function mergePlayer(p) {
      if (!p || !p.id) return;
      const cur = state.players.get(p.id);
      if (cur && (p.rev || 0) <= (cur.rev || 0)) return;
      state.players.set(p.id, p);
      presence[p.id] = Date.now();
    }

    function mergeDebt(cell) {
      if (!cell || !cell.a || !cell.b || !cell.cat) return;
      const key = cell.a + "|" + cell.b + "|" + cell.cat;
      const cur = state.debts.get(key);
      if (cur && (cell.rev || 0) <= (cur.rev || 0)) return;
      state.debts.set(key, cell);
    }

    function applyDirection(direction, rev) {
      if ((rev || 0) <= (state.directionRev || 0)) return false;
      state.direction = direction === -1 ? -1 : 1;
      state.directionRev = rev || 0;
      return true;
    }

    function mergeSnapshot(msg) {
      if (msg.phase && (msg.phase.rev || 0) > (state.phase.rev || 0)) state.phase = msg.phase;
      if (msg.price && (msg.price.rev || 0) > (state.price.rev || 0)) state.price = msg.price;
      if (msg.turn && (!state.turn || (msg.turn.rev || 0) > (state.turn.rev || 0))) state.turn = msg.turn;
      applyDirection(msg.direction, msg.directionRev);
      if ((msg.seatsRev || 0) > (state.seatsRev || 0)) {
        state.seats = msg.seats || [];
        state.seatsRev = msg.seatsRev || 0;
      }
      if (msg.hostId && !state.hostId) state.hostId = msg.hostId;
      if (msg.ready && (msg.ready.rev || 0) > ((state.ready && state.ready.rev) || 0)) state.ready = msg.ready;
      if ((msg.round || 0) > state.round) state.round = msg.round;
      (msg.players || []).forEach(mergePlayer);
      (msg.debts || []).forEach(mergeDebt);
      if (msg.endgame) mergeEndgame(msg.endgame);
      if (msg.filing) mergeFiling(msg.filing);
      syncLobbySeats();
    }

    function copyVote(entry) {
      if (entry === true) return { in: true, rev: 0 };
      if (!entry || typeof entry !== "object") return null;
      return { in: !!entry.in, rev: entry.rev || 0 };
    }

    function voteIn(entry) {
      return !!(entry && entry.in);
    }

    function voteRev(entry) {
      return entry && entry.rev ? entry.rev : 0;
    }

    function copyGate(g) {
      if (!g || !g.id) return null;
      const votes = {};
      const src = g.votes || {};
      Object.keys(src).forEach(function (id) {
        const vote = copyVote(src[id]);
        if (vote) votes[id] = vote;
      });
      return {
        id: String(g.id),
        startedAt: g.startedAt || 0,
        votes: votes,
        rev: g.rev || 0,
        closed: !!g.closed
      };
    }

    function gateStillOpen(g) {
      return !!(g && !g.closed);
    }

    function mergeEndgame(incoming) {
      const next = copyGate(incoming);
      if (!next) return false;
      const cur = state.endgame;
      if (!cur || cur.id !== next.id) {
        if (cur && gateStillOpen(cur)) {
          const curFirst = cur.startedAt < next.startedAt || (cur.startedAt === next.startedAt && String(cur.id) <= String(next.id));
          if (curFirst) return false;
        }
        state.endgame = next;
        return true;
      }
      const voteIds = {};
      Object.keys(cur.votes || {}).forEach(function (id) { voteIds[id] = true; });
      Object.keys(next.votes || {}).forEach(function (id) { voteIds[id] = true; });
      const votes = {};
      Object.keys(voteIds).forEach(function (id) {
        const a = cur.votes[id];
        const b = next.votes[id];
        if (!a) votes[id] = b;
        else if (!b) votes[id] = a;
        else votes[id] = voteRev(b) >= voteRev(a) ? b : a;
      });
      state.endgame = {
        id: cur.id,
        startedAt: Math.min(cur.startedAt || next.startedAt, next.startedAt || cur.startedAt),
        votes: votes,
        rev: Math.max(cur.rev || 0, next.rev || 0),
        closed: !!(cur.closed || next.closed)
      };
      return true;
    }

    function copyFiling(f) {
      if (!f) return null;
      const votes = {};
      const src = f.votes || {};
      Object.keys(src).forEach(function (id) {
        if (src[id]) votes[id] = true;
      });
      return { votes: votes, rev: f.rev || 0, closed: !!f.closed };
    }

    function mergeFiling(incoming) {
      const next = copyFiling(incoming);
      if (!next) return false;
      const cur = state.filing;
      if (!cur) {
        state.filing = next;
        return true;
      }
      state.filing = {
        votes: Object.assign({}, cur.votes, next.votes),
        rev: Math.max(cur.rev || 0, next.rev || 0),
        closed: !!(cur.closed || next.closed)
      };
      return true;
    }

    function closeFiling() {
      if (!state.filing || state.filing.closed) return false;
      const next = copyFiling(state.filing);
      next.closed = true;
      next.rev = (state.filing.rev || 0) + 1;
      state.filing = next;
      send({ type: "filing", filing: copyFiling(next) });
      return true;
    }

    function closeEndgame() {
      if (!state.endgame || state.endgame.closed) return false;
      const next = copyGate(state.endgame);
      next.closed = true;
      next.rev = (state.endgame.rev || 0) + 1;
      state.endgame = next;
      send({ type: "endgame", gate: copyGate(next) });
      return true;
    }

    function send(obj) {
      const gen = connGen;
      let body;
      try {
        body = JSON.parse(JSON.stringify(Object.assign({ v: 1, from: api.playerId }, obj)));
      } catch (e) {
        return sendChain;
      }
      sendChain = sendChain.then(async function () {
        if (gen !== connGen || !key || !mqtt || !topic) return;
        const payload = await encryptJson(key, body);
        mqtt.publish(topic, payload);
      }).catch(function () { /* ignore encrypt/send failure */ });
      return sendChain;
    }

    function zeroSelf() {
      const me = state.players.get(api.playerId);
      if (!me) return;
      me.streaks = 0;
      me.powerCards = 0;
      me.progress = 0;
      me.normalDonated = 0;
      me.powerDonated = 0;
      me.tookCharity = false;
      me.coins = null;
      me.properties = null;
      me.left = false;
      me.rev = (me.rev || 0) + 1;
      send({ type: "player", player: Object.assign({}, me) });
    }

    function applyIncoming(msg) {
      if (!msg || msg.v !== 1) return;
      const from = msg.from || msg.id;
      if (probing && from && from !== api.playerId) {
        collision = true;
        return;
      }
      if (from === api.playerId && msg.type !== "snapshot") return;
      if (msg.type === "hello") {
        if (api.active && !probing) send(snapshotObject());
        return;
      }
      if (msg.type === "snapshot") {
        gotSnapshot = true;
        mergeSnapshot(msg);
        emit("snapshot");
        return;
      }
      if (msg.type === "bye") {
        presence[msg.id || from] = 0;
        emit("presence");
        return;
      }
      if (msg.type === "beat") {
        presence[msg.id || from] = Date.now();
        emit("presence");
        return;
      }
      if (msg.type === "player") {
        const kicked = msg.player && msg.player.left && msg.player.id && msg.player.id !== from;
        if (kicked && (from !== state.hostId || !state.phase || state.phase.v !== "lobby")) return;
        mergePlayer(msg.player);
        syncLobbySeats();
        emit("player");
        return;
      }
      if (msg.type === "debt") {
        mergeDebt(msg.cell);
        emit("debt");
        return;
      }
      if (msg.type === "notice") {
        if (!msg.notice || !msg.notice.id) return;
        if (state.notice && state.notice.id === msg.notice.id) return;
        state.notice = msg.notice;
        emit("notice");
        return;
      }
      if (msg.type === "phase") {
        if (msg.phase && (msg.phase.rev || 0) > (state.phase.rev || 0)) {
          const prevPhase = state.phase && state.phase.v;
          state.phase = msg.phase;
          if (msg.phase.v === "settle" && prevPhase !== "settle") state.filing = null;
          emit("phase");
        }
        return;
      }
      if (msg.type === "endgame") {
        if (state.phase && state.phase.v !== "playing") return;
        if (mergeEndgame(msg.gate)) emit("endgame");
        return;
      }
      if (msg.type === "filing") {
        if (state.phase && state.phase.v !== "settle") return;
        if (mergeFiling(msg.filing)) emit("filing");
        return;
      }
      if (msg.type === "price") {
        if (msg.price && (msg.price.rev || 0) > (state.price.rev || 0)) {
          state.price = msg.price;
          emit("price");
        }
        return;
      }
      if (msg.type === "turn") {
        if (msg.turn && (!state.turn || (msg.turn.rev || 0) > (state.turn.rev || 0))) {
          state.turn = msg.turn;
          emit("turn");
        }
        return;
      }
      if (msg.type === "flip") {
        if (!state.phase || state.phase.v !== "playing") return;
        if (!state.turn) return;
        const actor = state.players.get(from);
        if (!actor || actor.left) return;
        if (!msg.turn || !msg.turn.playerId) return;
        const target = state.players.get(msg.turn.playerId);
        if (!target || target.left) return;
        const samePlayer = msg.turn.playerId === state.turn.playerId;
        const wasMine = !samePlayer && state.turn.playerId === api.playerId;
        const restartMine = samePlayer && state.turn.playerId === api.playerId;
        const prevRev = state.turn.rev || 0;
        const prevDirRev = state.directionRev || 0;
        const prevStart = state.turn.startedAt || 0;
        const newerRev = (msg.turn.rev || 0) > prevRev;
        const newerClock = (msg.turn.startedAt || 0) + 15000 > prevStart;
        if (!newerRev && !newerClock) return;
        if (wasMine) emit("flip-away");
        state.turn = {
          playerId: msg.turn.playerId,
          startedAt: Date.now(),
          remain: 60,
          paused: false,
          rev: newerRev ? (msg.turn.rev || 0) : prevRev + 1
        };
        state.direction = msg.direction === -1 ? -1 : 1;
        state.directionRev = Math.max(msg.directionRev || 0, prevDirRev);
        if (restartMine) emit("flip-restart");
        emit("turn");
        return;
      }
      if (msg.type === "ready") {
        if (msg.ready && (msg.ready.rev || 0) > ((state.ready && state.ready.rev) || 0)) {
          state.ready = msg.ready;
          emit("ready");
        }
        return;
      }
      if (msg.type === "order") {
        if (!state.phase || state.phase.v !== "lobby") return;
        if (state.hostId && from !== state.hostId) return;
        if ((msg.seatsRev || 0) > (state.seatsRev || 0) && Array.isArray(msg.seats)) {
          state.seats = msg.seats.slice();
          state.seatsRev = msg.seatsRev || 0;
          emit("order");
        }
        return;
      }
      if (msg.type === "start") {
        if ((msg.seatsRev || 0) >= (state.seatsRev || 0)) {
          state.seats = msg.seats || [];
          state.seatsRev = msg.seatsRev || 0;
        }
        if (msg.phase && (msg.phase.rev || 0) > (state.phase.rev || 0)) state.phase = msg.phase;
        if (msg.turn && (!state.turn || (msg.turn.rev || 0) > (state.turn.rev || 0))) state.turn = msg.turn;
        applyDirection(msg.direction, msg.directionRev);
        if (msg.price && (msg.price.rev || 0) > (state.price.rev || 0)) state.price = msg.price;
        if (msg.ready && (msg.ready.rev || 0) > ((state.ready && state.ready.rev) || 0)) state.ready = msg.ready;
        emit("start");
        return;
      }
      if (msg.type === "reset") {
        if ((msg.round || 0) <= state.round) return;
        state.round = msg.round || 0;
        state.debts.forEach(function (cell, key) {
          state.debts.set(key, Object.assign({}, cell, { net: 0, rev: (cell.rev || 0) + 1 }));
        });
        (msg.debts || []).forEach(mergeDebt);
        if (msg.phase && (msg.phase.rev || 0) > (state.phase.rev || 0)) state.phase = msg.phase;
        if (msg.price && (msg.price.rev || 0) > ((state.price && state.price.rev) || 0)) state.price = msg.price;
        state.turn = null;
        applyDirection(msg.direction, msg.directionRev);
        if (Array.isArray(msg.seats) && (msg.seatsRev || 0) > (state.seatsRev || 0)) {
          state.seats = msg.seats.slice();
          state.seatsRev = msg.seatsRev || 0;
        } else if (!Array.isArray(msg.seats)) {
          state.seats = [];
          state.seatsRev = (state.seatsRev || 0) + 1;
        }
        state.players.forEach(function (p) {
          if (!p || p.left || p.id === api.playerId) return;
          p.streaks = 0;
          p.powerCards = 0;
          p.progress = 0;
          p.normalDonated = 0;
          p.powerDonated = 0;
          p.tookCharity = false;
          p.coins = null;
          p.properties = null;
          p.calculated = false;
        });
        state.endgame = null;
        state.filing = null;
        zeroSelf();
        emit("phase");
      }
    }

    function handlePacket(pkt, gen) {
      if (gen !== connGen || pkt.type !== 3) return;
      const decoded = decodePublish(pkt.rest);
      decryptJson(key, decoded.payload).then(function (msg) {
        if (gen !== connGen) return;
        applyIncoming(msg);
      }).catch(function () { /* different code or noise */ });
    }

    function stopHeart() {
      if (heartTimer) clearInterval(heartTimer);
      heartTimer = null;
    }

    function startHeart() {
      stopHeart();
      heartTimer = setInterval(function () {
        if (!api.active) return;
        send({ type: "beat", id: api.playerId, t: Date.now() });
      }, 8000);
    }

    function shutdown() {
      connGen += 1;
      stopHeart();
      holdEmit = false;
      probing = false;
      if (mqtt) mqtt.close();
      mqtt = null;
      key = null;
      topic = "";
      api.active = false;
      openedOnce = false;
    }

    function wireStatus(gen) {
      mqtt.onstatus = function (st) {
        if (gen !== connGen) return;
        if (st === "open") {
          api.status = "connected";
          openedOnce = true;
          mqtt.subscribe(topic);
          if (api.active && !probing) {
            send({ type: "hello", id: api.playerId, name: api.name, joinedAt: api.joinedAt });
            const me = state.players.get(api.playerId);
            if (me) send({ type: "player", player: Object.assign({}, me) });
            startHeart();
          }
          emit("status");
        } else if (st === "reconnecting") {
          api.status = "reconnecting";
          emit("status");
        } else if (st === "error") {
          api.status = "error";
          emit("status");
        }
      };
      mqtt.onmessage = function (pkt) { handlePacket(pkt, gen); };
    }

    async function connectFresh(code, playerId) {
      const derived = await deriveRoom(code);
      key = derived.key;
      topic = TOPIC_PREFIX + derived.roomId;
      const bye = await encryptJson(key, { v: 1, type: "bye", from: playerId, id: playerId });
      const gen = ++connGen;
      mqtt = new MqttSocket();
      wireStatus(gen);
      mqtt.connect({
        clientId: "tax404" + playerId,
        willTopic: topic,
        willPayload: bye
      });
      const opened = await new Promise(function (resolve) {
        const start = Date.now();
        const timer = setInterval(function () {
          if (gen !== connGen) { clearInterval(timer); resolve(false); return; }
          if (api.status === "connected") { clearInterval(timer); resolve(true); return; }
          if (api.status === "error" && !openedOnce) { clearInterval(timer); resolve(false); return; }
          if (Date.now() - start > 9000) { clearInterval(timer); resolve(false); }
        }, 40);
      });
      return opened;
    }

    function waitMs(ms, pred) {
      return new Promise(function (resolve) {
        const start = Date.now();
        const timer = setInterval(function () {
          if (pred && pred()) { clearInterval(timer); resolve(true); return; }
          if (Date.now() - start >= ms) { clearInterval(timer); resolve(false); }
        }, 40);
      });
    }

    function baseFields() {
      return {
        name: api.name,
        joinedAt: api.joinedAt,
        left: false,
        streaks: 0,
        powerCards: 0,
        progress: 0,
        normalDonated: 0,
        powerDonated: 0,
        tookCharity: false,
        coins: null,
        properties: null,
        calculated: false
      };
    }

    api.savedSeat = function () {
      const seat = readJson(SEAT_KEY);
      if (!seat || !seat.code || !seat.playerId || !seat.name) return null;
      return seat;
    };

    api.view = view;

    api.timeLeft = function () {
      const turn = state.turn;
      if (!turn) return 60;
      if (turn.paused) return Math.max(0, turn.remain | 0);
      const elapsed = Math.floor((Date.now() - turn.startedAt) / 1000);
      return Math.max(0, (turn.remain | 0) - elapsed);
    };

    api.announcePlayer = function () {
      const me = state.players.get(api.playerId);
      if (!me || !api.active) return;
      send({ type: "player", player: Object.assign({}, me) });
    };

    api.publishPlayer = function (fields) {
      const cur = state.players.get(api.playerId) || {};
      const next = Object.assign({}, cur, fields || {}, {
        id: api.playerId,
        name: (fields && fields.name) || cur.name || api.name,
        joinedAt: cur.joinedAt || api.joinedAt,
        rev: (cur.rev || 0) + 1
      });
      state.players.set(api.playerId, next);
      presence[api.playerId] = Date.now();
      send({ type: "player", player: Object.assign({}, next) });
      syncLobbySeats();
      emit("player");
      return next;
    };

    api.publishNotice = function (notice) {
      if (!notice || !notice.id) return;
      state.notice = notice;
      send({ type: "notice", notice: notice });
      emit("notice");
    };

    api.publishDebt = function (aId, bId, cat, netFromA) {
      let a = aId;
      let b = bId;
      let net = netFromA;
      if (String(aId) > String(bId)) {
        a = bId;
        b = aId;
        net = -netFromA;
      }
      const keyName = a + "|" + b + "|" + cat;
      const prev = state.debts.get(keyName);
      const cell = { a: a, b: b, cat: cat, net: net, rev: (prev ? prev.rev : 0) + 1 };
      state.debts.set(keyName, cell);
      send({ type: "debt", cell: cell });
      emit("debt");
    };

    api.publishPrice = function (n) {
      state.price = { v: n, rev: (state.price.rev || 0) + 1 };
      send({ type: "price", price: state.price });
      emit("price");
    };

    api.publishReady = function () {
      if (api.playerId !== state.hostId) return { ok: false, error: "Only the host can continue." };
      state.ready = { v: true, rev: ((state.ready && state.ready.rev) || 0) + 1 };
      send({ type: "ready", ready: state.ready });
      emit("ready");
      return { ok: true };
    };

    api.publishPhase = function (phaseName) {
      closeEndgame();
      if (phaseName === "settle") state.filing = null;
      else closeFiling();
      state.phase = { v: phaseName, rev: (state.phase.rev || 0) + 1 };
      send({ type: "phase", phase: state.phase });
      emit("phase");
    };

    api.voteFiling = function () {
      if (!state.phase || state.phase.v !== "settle") return null;
      if (state.filing && state.filing.closed) return null;
      const cur = state.filing || { votes: {}, rev: 0, closed: false };
      if (cur.votes[api.playerId]) return copyFiling(cur);
      const next = copyFiling(cur);
      next.votes[api.playerId] = true;
      next.rev = (cur.rev || 0) + 1;
      next.closed = false;
      state.filing = next;
      send({ type: "filing", filing: copyFiling(next) });
      emit("filing");
      return copyFiling(next);
    };

    api.voteEndgame = function () {
      if (!state.phase || state.phase.v !== "playing") return null;
      const now = Date.now();
      let gate = state.endgame;
      if (!gateStillOpen(gate)) {
        gate = { id: api.playerId + "-" + now, startedAt: now, votes: {}, rev: 0, closed: false };
      } else {
        gate = copyGate(gate);
      }
      const prev = gate.votes[api.playerId];
      if (voteIn(prev)) return copyGate(gate);
      gate.votes[api.playerId] = { in: true, rev: voteRev(prev) + 1 };
      gate.rev = (state.endgame && state.endgame.id === gate.id ? state.endgame.rev : 0) + 1;
      state.endgame = gate;
      send({ type: "endgame", gate: copyGate(gate) });
      emit("endgame");
      return copyGate(gate);
    };

    api.withdrawEndgame = function () {
      if (!state.phase || state.phase.v !== "playing") return null;
      if (!gateStillOpen(state.endgame)) return null;
      const prev = state.endgame.votes[api.playerId];
      if (!voteIn(prev)) return copyGate(state.endgame);
      const next = copyGate(state.endgame);
      next.votes[api.playerId] = { in: false, rev: voteRev(prev) + 1 };
      next.rev = (state.endgame.rev || 0) + 1;
      state.endgame = next;
      send({ type: "endgame", gate: copyGate(next) });
      emit("endgame");
      return copyGate(next);
    };

    api.closeEndgame = function () {
      if (!closeEndgame()) return;
      emit("endgame");
    };

    api.playDirection = function () {
      return state.direction === -1 ? -1 : 1;
    };

    api.flipFlop = function (playerId) {
      if (!state.phase || state.phase.v !== "playing") return { ok: false, error: "The game has not started." };
      if (!state.turn) return { ok: false, error: "The game has not started." };
      const actor = state.players.get(api.playerId);
      if (!actor || actor.left) return { ok: false, error: "You are not at this table." };
      if (!playerId) return { ok: false, error: "Choose a player." };
      const target = state.players.get(playerId);
      if (!target || target.left) return { ok: false, error: "Choose a player." };
      const direction = state.direction === -1 ? 1 : -1;
      state.direction = direction;
      state.directionRev = (state.directionRev || 0) + 1;
      state.turn = {
        playerId: playerId,
        startedAt: Date.now(),
        remain: 60,
        paused: false,
        rev: (state.turn.rev || 0) + 1
      };
      send({
        type: "flip",
        direction: state.direction,
        directionRev: state.directionRev,
        turn: state.turn
      });
      emit("turn");
      return { ok: true };
    };

    api.publishTurn = function (playerId) {
      state.turn = {
        playerId: playerId,
        startedAt: Date.now(),
        remain: 60,
        paused: false,
        rev: ((state.turn && state.turn.rev) || 0) + 1
      };
      send({ type: "turn", turn: state.turn });
      emit("turn");
    };

    api.togglePause = function () {
      if (!state.turn) return;
      const left = api.timeLeft();
      const rev = (state.turn.rev || 0) + 1;
      if (left <= 0) {
        state.turn = { playerId: state.turn.playerId, startedAt: Date.now(), remain: 60, paused: false, rev: rev };
      } else if (state.turn.paused) {
        state.turn = { playerId: state.turn.playerId, startedAt: Date.now(), remain: left, paused: false, rev: rev };
      } else {
        state.turn = { playerId: state.turn.playerId, startedAt: state.turn.startedAt, remain: left, paused: true, rev: rev };
      }
      send({ type: "turn", turn: state.turn });
      emit("turn");
    };

    api.removePlayer = function (id) {
      if (api.playerId !== state.hostId) return { ok: false, error: "Only the host can remove a player." };
      if (!state.phase || state.phase.v !== "lobby") return { ok: false, error: "Players can only be removed before the game starts." };
      if (!id || id === api.playerId) return { ok: false, error: "The host stays at the table." };
      const cur = state.players.get(id);
      if (!cur || cur.left) return { ok: false, error: "That player already left." };
      const next = Object.assign({}, cur, { left: true, rev: (cur.rev || 0) + 1 });
      state.players.set(id, next);
      send({ type: "player", player: Object.assign({}, next) });
      syncLobbySeats();
      emit("player");
      return { ok: true };
    };

    api.setPlayOrder = function (ids) {
      if (api.playerId !== state.hostId) return { ok: false, error: "Only the host can set the order." };
      if (!state.phase || state.phase.v !== "lobby") return { ok: false, error: "The order is locked once the game starts." };
      const live = livePlayers().map(function (p) { return p.id; });
      const seen = {};
      const next = [];
      (ids || []).forEach(function (id) {
        if (live.indexOf(id) === -1 || seen[id]) return;
        seen[id] = true;
        next.push(id);
      });
      live.forEach(function (id) {
        if (!seen[id]) next.push(id);
      });
      const cur = state.seats || [];
      const same = next.length === cur.length && next.every(function (id, i) { return id === cur[i]; });
      if (same) return { ok: true };
      state.seats = next;
      state.seatsRev = (state.seatsRev || 0) + 1;
      send({ type: "order", seats: state.seats.slice(), seatsRev: state.seatsRev });
      emit("order");
      return { ok: true };
    };

    api.startGame = function () {
      if (api.playerId !== state.hostId) return { ok: false, error: "Only the host can start the game." };
      const list = playOrder();
      if (list.length < 2) return { ok: false, error: "Wait for at least two players." };
      if (list.length > MAX_PLAYERS) return { ok: false, error: "This table is full." };
      state.seats = list.map(function (p) { return p.id; });
      state.seatsRev = (state.seatsRev || 0) + 1;
      state.endgame = null;
      state.filing = null;
      state.phase = { v: "playing", rev: (state.phase.rev || 0) + 1 };
      state.ready = { v: false, rev: ((state.ready && state.ready.rev) || 0) + 1 };
      state.turn = {
        playerId: list[0].id,
        startedAt: Date.now(),
        remain: 60,
        paused: false,
        rev: ((state.turn && state.turn.rev) || 0) + 1
      };
      state.direction = 1;
      state.directionRev = (state.directionRev || 0) + 1;
      if (!state.price.rev) state.price = { v: state.price.v || 5, rev: 1 };
      send({
        type: "start",
        seats: state.seats,
        seatsRev: state.seatsRev,
        phase: state.phase,
        turn: state.turn,
        direction: state.direction,
        directionRev: state.directionRev,
        price: state.price,
        ready: state.ready
      });
      emit("start");
      return { ok: true };
    };

    function zeroStats(p, bump) {
      p.streaks = 0;
      p.powerCards = 0;
      p.progress = 0;
      p.normalDonated = 0;
      p.powerDonated = 0;
      p.tookCharity = false;
      p.coins = null;
      p.properties = null;
      p.calculated = false;
      if (bump) p.rev = (p.rev || 0) + 1;
    }

    api.playAgain = function () {
      state.round += 1;
      state.debts.forEach(function (cell, keyName) {
        state.debts.set(keyName, Object.assign({}, cell, { net: 0, rev: (cell.rev || 0) + 1 }));
      });
      state.turn = null;
      state.direction = 1;
      state.directionRev = (state.directionRev || 0) + 1;
      state.endgame = null;
      state.filing = null;
      state.phase = { v: "lobby", rev: (state.phase.rev || 0) + 1 };
      state.price = { v: 5, rev: ((state.price && state.price.rev) || 0) + 1 };
      state.players.forEach(function (p) { if (p && !p.left) zeroStats(p, p.id === api.playerId); });
      state.seats = playOrder().map(function (p) { return p.id; });
      state.seatsRev = (state.seatsRev || 0) + 1;
      const me = state.players.get(api.playerId);
      if (me) send({ type: "player", player: Object.assign({}, me) });
      send({
        type: "reset",
        round: state.round,
        phase: state.phase,
        direction: state.direction,
        directionRev: state.directionRev,
        seats: state.seats,
        seatsRev: state.seatsRev,
        price: state.price,
        debts: Array.from(state.debts.values())
      });
      emit("phase");
    };

    api.leave = async function () {
      if (api.active && state.phase.v === "lobby") {
        const me = state.players.get(api.playerId);
        if (me) {
          me.left = true;
          me.rev = (me.rev || 0) + 1;
          send({ type: "player", player: Object.assign({}, me) });
        }
      } else if (api.active) {
        send({ type: "bye", id: api.playerId });
      }
      try { await sendChain; } catch (e) { /* ignore */ }
      try { localStorage.removeItem(SEAT_KEY); } catch (e) { /* ignore */ }
      try { localStorage.removeItem(cacheKey()); } catch (e) { /* ignore */ }
      shutdown();
      api.status = "idle";
      api.code = "";
      state = freshState();
      presence = {};
    };

    async function abandon() {
      shutdown();
      api.status = "idle";
      state = freshState();
      presence = {};
    }

    api.create = async function (name) {
      const cleaned = cleanName(name);
      if (!cleaned) return { ok: false, error: "Enter a name, up to 10 characters." };
      await abandon();
      for (let attempt = 0; attempt < 5; attempt++) {
        const code = randomFromAlphabet(CODE_LEN);
        const playerId = "p" + randomFromAlphabet(10);
        const joinedAt = Date.now();
        api.playerId = playerId;
        api.name = cleaned;
        api.joinedAt = joinedAt;
        api.code = code;
        api.status = "connecting";
        state = freshState();
        presence = {};
        probing = true;
        collision = false;
        gotSnapshot = false;
        holdEmit = true;
        const opened = await connectFresh(code, playerId);
        if (!opened) {
          await abandon();
          return { ok: false, error: "Couldn't reach the game service. Check your connection and try again." };
        }
        send({ type: "hello", id: playerId, name: cleaned, joinedAt: joinedAt });
        await waitMs(CREATE_PROBE_MS, function () { return collision; });
        if (collision) {
          await abandon();
          continue;
        }
        probing = false;
        holdEmit = false;
        api.active = true;
        api.status = "connected";
        state.hostId = playerId;
        state.phase = { v: "lobby", rev: 1 };
        state.price = { v: 5, rev: 1 };
        send({ type: "host", id: playerId, rev: 1 });
        send({ type: "phase", phase: state.phase });
        send({ type: "price", price: state.price });
        api.publishPlayer(baseFields());
        saveSeat();
        startHeart();
        return { ok: true, code: code };
      }
      return { ok: false, error: "Couldn't open a fresh table. Try again." };
    };

    api.join = async function (code, name, existing) {
      const cleanedCode = cleanCode(code);
      const cleanedName = cleanName(name);
      if (cleanedCode.length !== CODE_LEN) return { ok: false, error: "Enter the 5-character game code." };
      if (!ALPHABET.includes(cleanedCode[0]) || cleanedCode.split("").some(function (ch) { return ALPHABET.indexOf(ch) === -1; })) {
        return { ok: false, error: "That code doesn't look right. Use the letters and numbers from the table." };
      }
      if (!cleanedName) return { ok: false, error: "Enter a name, up to 10 characters." };
      await abandon();
      const playerId = existing && existing.playerId ? existing.playerId : ("p" + randomFromAlphabet(10));
      const joinedAt = existing && existing.joinedAt ? existing.joinedAt : Date.now();
      api.playerId = playerId;
      api.name = cleanedName;
      api.joinedAt = joinedAt;
      api.code = cleanedCode;
      api.status = "connecting";
      state = freshState();
      presence = {};
      probing = false;
      collision = false;
      gotSnapshot = false;
      holdEmit = true;
      const opened = await connectFresh(cleanedCode, playerId);
      if (!opened) {
        await abandon();
        return { ok: false, error: "Couldn't reach the game service. Check your connection and try again." };
      }
      send({ type: "hello", id: playerId, name: cleanedName, joinedAt: joinedAt });
      await waitMs(JOIN_WAIT_MS, function () { return gotSnapshot; });
      if (!gotSnapshot) {
        const cache = existing ? readJson(cacheKey()) : null;
        if (!cache) {
          await abandon();
          return { ok: false, error: "No game found for " + cleanedCode + ". Check the code and try again." };
        }
        mergeSnapshot(cache);
      }
      holdEmit = false;
      const players = Array.from(state.players.values()).filter(function (p) { return p && !p.left; });
      const mine = state.players.get(playerId);
      const seated = (state.seats || []).indexOf(playerId) !== -1;
      if (state.phase.v !== "lobby" && !seated && !(mine && !mine.left && state.seats.length === 0)) {
        await abandon();
        return { ok: false, error: "That game has already started." };
      }
      if (!mine && players.length >= MAX_PLAYERS) {
        await abandon();
        return { ok: false, error: "That table is already full." };
      }
      const nameTaken = players.some(function (p) {
        return p.id !== playerId && String(p.name || "").toLowerCase() === cleanedName.toLowerCase();
      });
      if (!mine && nameTaken) {
        await abandon();
        return { ok: false, error: "Someone at that table already uses that name." };
      }
      api.active = true;
      api.status = "connected";
      if (mine) {
        if (mine.left || mine.name !== cleanedName) {
          api.publishPlayer({ left: false, name: cleanedName });
        } else {
          presence[playerId] = Date.now();
          send({ type: "beat", id: playerId, t: Date.now() });
          emit("snapshot");
        }
      } else {
        api.publishPlayer(baseFields());
      }
      saveSeat();
      startHeart();
      return { ok: true, code: cleanedCode };
    };

    api.rejoin = async function () {
      const seat = api.savedSeat();
      if (!seat) return { ok: false, error: "No game on this phone to rejoin." };
      return api.join(seat.code, seat.name, seat);
    };

    return api;
  }

  window.createTaxSession = createTaxSession;
  window.TaxSession = createTaxSession();
})();
