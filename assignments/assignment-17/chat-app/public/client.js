const socket = io();

// ---------- elements ----------
const $ = (id) => document.getElementById(id);
const joinView = $("joinView"), chatView = $("chatView");
const joinForm = $("joinForm"), usernameInput = $("username");
const joinError = $("joinError"), joinBtn = $("joinBtn"), joinLetter = $("joinLetter");
const messagesEl = $("messages"), typingEl = $("typing");
const messageInput = $("message"), chatForm = $("chatForm");
const sidebar = $("sidebar"), scrim = $("scrim");
const statusEl = $("status"), statusText = $("statusText");
const clearDialog = $("clearDialog");

// ---------- state ----------
// sessionStorage keeps you signed in across a page refresh (but each tab is its own user)
const clientId =
    sessionStorage.getItem("chat.clientId") ||
    (crypto.randomUUID ? crypto.randomUUID() : String(Math.random()).slice(2) + Date.now());
sessionStorage.setItem("chat.clientId", clientId);

let me = null;                  // { username, room } once joined
let wanted = loadSession();     // what we try to (re)join on connect
let items = [];                 // messages + notifications shown in the room
let hasMore = false;
let loadingOlder = false;
const typers = new Map();       // username -> timeout id
let iAmTyping = false, typingTimer = null;

const roomKey = (room) => (room === "Class B" ? "b" : "a");

function loadSession() {
    try { return JSON.parse(sessionStorage.getItem("chat.session")); } catch { return null; }
}
function saveSession(s) {
    if (s) sessionStorage.setItem("chat.session", JSON.stringify(s));
    else sessionStorage.removeItem("chat.session");
}

// ---------- small helpers ----------
function avatarColor(name) {
    let h = 0;
    for (const ch of name) h = (h * 31 + ch.codePointAt(0)) % 360;
    return `hsl(${h} 48% 38%)`;
}
function initial(name) { return [...name][0].toUpperCase(); }

function makeAvatar(name) {
    const el = document.createElement("span");
    el.className = "avatar";
    el.textContent = initial(name);
    el.style.background = avatarColor(name);
    return el;
}

const timeFmt = new Intl.DateTimeFormat([], { hour: "numeric", minute: "2-digit" });
function dayLabel(date) {
    const today = new Date();
    const y = new Date(); y.setDate(today.getDate() - 1);
    if (date.toDateString() === today.toDateString()) return "Today";
    if (date.toDateString() === y.toDateString()) return "Yesterday";
    return date.toLocaleDateString([], { weekday: "short", day: "numeric", month: "short", year: "numeric" });
}

let toastTimer;
function toast(text) {
    const t = $("toast");
    t.textContent = text;
    t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => (t.hidden = true), 3500);
}

function setTheme(room) {
    document.body.dataset.room = roomKey(room);
}

function setConnection(online) {
    statusEl.classList.toggle("off", !online);
    statusText.textContent = online ? "Connected" : "Reconnecting";
}

// ---------- join screen ----------
function selectedRoom() {
    return joinForm.querySelector('input[name="room"]:checked').value;
}
function syncJoinTheme() {
    const room = selectedRoom();
    setTheme(room);
    joinLetter.textContent = room === "Class B" ? "B" : "A";
    joinBtn.textContent = `Join ${room}`;
}
joinForm.addEventListener("change", syncJoinTheme);

joinForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const username = usernameInput.value.trim().replace(/\s+/g, " ");
    if (!username) {
        showJoinError("Enter your name to continue.");
        usernameInput.focus();
        return;
    }
    if (!socket.connected) {
        showJoinError("Not connected to the server yet. Try again in a moment.");
        return;
    }
    hideJoinError();
    wanted = { username, room: selectedRoom() };
    socket.emit("joinRoom", { ...wanted, clientId });
});

function showJoinError(text) { joinError.textContent = text; joinError.hidden = false; }
function hideJoinError() { joinError.hidden = true; }

function showJoin() {
    chatView.hidden = true;
    joinView.hidden = false;
    syncJoinTheme();
}

// ---------- socket: connection ----------
socket.on("connect", () => {
    setConnection(true);
    if (wanted) socket.emit("joinRoom", { ...wanted, clientId });  // auto-rejoin after refresh / reconnect
});
socket.on("disconnect", () => setConnection(false));

socket.on("roomCounts", (counts) => {
    const a = counts["Class A"] || 0, b = counts["Class B"] || 0;
    $("countA").textContent = a;
    $("countB").textContent = b;
    $("joinCountA").textContent = `${a} online`;
    $("joinCountB").textContent = `${b} online`;
});

socket.on("joinError", (text) => {
    if (!joinView.hidden || !me) {
        // failed from the join screen, or auto-rejoin failed
        wanted = null; me = null; saveSession(null);
        showJoin();
        showJoinError(text);
    } else {
        toast(text);
        wanted = { ...me };
    }
});

socket.on("serverError", (text) => toast(text));

// ---------- socket: room ----------
socket.on("joined", ({ room, username }) => {
    me = { username, room };
    wanted = { username, room };
    saveSession(wanted);

    items = [];
    hasMore = false;
    typers.clear();
    renderTyping();

    setTheme(room);
    $("roomTitle").textContent = room;
    $("roomSub").textContent = "";
    $("headBadge").textContent = roomKey(room).toUpperCase();
    $("sideRoomName").textContent = room;
    $("clearRoomName").textContent = room;
    $("meName").textContent = username;
    $("meRoom").textContent = room;
    const av = $("meAvatar");
    av.textContent = initial(username);
    av.style.background = avatarColor(username);
    messageInput.placeholder = `Message ${room}`;

    document.querySelectorAll(".side-room").forEach((b) =>
        b.setAttribute("aria-current", String(b.dataset.room === room)));

    joinView.hidden = true;
    chatView.hidden = false;
    closeSidebar();
    renderAll("bottom");
    messageInput.focus({ preventScroll: true });
});

socket.on("history", ({ room, messages, hasMore: more }) => {
    if (!me || room !== me.room) return;
    // keep any live message that arrived while history was loading
    const loaded = new Set(messages.map((m) => m.id));
    const live = items.filter((i) => i.type === "msg" && !loaded.has(i.id));
    items = [...messages.map(toMsgItem), ...live];
    hasMore = more;
    renderAll("bottom");
});

socket.on("olderMessages", ({ room, messages, hasMore: more }) => {
    if (!me || room !== me.room) return;
    loadingOlder = false;
    const known = new Set(items.filter((i) => i.type === "msg").map((i) => i.id));
    items = [...messages.filter((m) => !known.has(m.id)).map(toMsgItem), ...items];
    hasMore = more;
    renderAll("preserve");
});

function toMsgItem(m) {
    return { type: "msg", id: m.id, username: m.username, text: m.message, at: new Date(m.createdAt) };
}

socket.on("chatMessage", (m) => {
    if (!me || m.room !== me.room) return;
    if (items.some((i) => i.type === "msg" && i.id === m.id)) return;
    items.push(toMsgItem(m));
    typers.delete(m.username);
    renderTyping();
    renderAll(m.username === me.username ? "bottom" : "smart", true);
});

socket.on("notification", (text) => {
    items.push({ type: "note", text, at: new Date() });
    renderAll("smart");
});

socket.on("chatCleared", ({ by }) => {
    items = [{ type: "note", text: `${by} cleared the chat history`, at: new Date() }];
    hasMore = false;
    renderAll("bottom");
});

socket.on("roomUsers", ({ room, users }) => {
    if (!me || room !== me.room) return;
    $("roomSub").textContent = users.length === 1 ? "1 person online" : `${users.length} people online`;

    const list = $("users");
    list.replaceChildren();
    users.forEach((name) => {
        const li = document.createElement("li");
        li.append(makeAvatar(name));
        const span = document.createElement("span");
        span.textContent = name;
        li.append(span);
        if (name === me.username) {
            const you = document.createElement("span");
            you.className = "you";
            you.textContent = "you";
            li.append(you);
        }
        list.append(li);
    });
});

// ---------- rendering ----------
function renderAll(scroll, animateLast = false) {
    const nearBottom = messagesEl.scrollHeight - messagesEl.scrollTop - messagesEl.clientHeight < 120;
    const oldHeight = messagesEl.scrollHeight;
    const oldTop = messagesEl.scrollTop;

    const frag = document.createDocumentFragment();

    if (hasMore) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "load-older";
        btn.textContent = "Load earlier messages";
        btn.addEventListener("click", loadOlder);
        frag.append(btn);
    }

    if (!items.length) {
        const empty = document.createElement("div");
        empty.className = "empty";
        const strong = document.createElement("strong");
        strong.textContent = `No messages in ${me ? me.room : "this class"} yet`;
        empty.append(strong, "Say hello. Everything you send is saved here for the whole class.");
        frag.append(empty);
    }

    let prev = null;
    items.forEach((item, idx) => {
        if (!prev || prev.at.toDateString() !== item.at.toDateString()) {
            const d = document.createElement("div");
            d.className = "day";
            d.textContent = dayLabel(item.at);
            frag.append(d);
            prev = null;
        }

        if (item.type === "note") {
            const n = document.createElement("div");
            n.className = "note";
            n.textContent = item.text;
            frag.append(n);
            prev = item;
            return;
        }

        const mine = me && item.username === me.username;
        const continued =
            prev && prev.type === "msg" && prev.username === item.username &&
            item.at - prev.at < 5 * 60 * 1000;

        const row = document.createElement("div");
        row.className = "msg" + (mine ? " mine" : "") + (continued ? " cont" : " first");
        if (animateLast && idx === items.length - 1) row.classList.add("enter");

        const slot = document.createElement("div");
        slot.className = "avatar-slot";
        if (!continued) slot.append(makeAvatar(item.username));

        const body = document.createElement("div");
        body.className = "msg-body";

        if (!continued) {
            const meta = document.createElement("div");
            meta.className = "msg-meta";
            const name = document.createElement("b");
            name.textContent = mine ? "You" : item.username;
            if (!mine) name.style.color = avatarColor(item.username);
            const time = document.createElement("time");
            time.dateTime = item.at.toISOString();
            time.textContent = timeFmt.format(item.at);
            meta.append(name, time);
            body.append(meta);
        }

        const bubble = document.createElement("div");
        bubble.className = "bubble";
        bubble.textContent = item.text;
        body.append(bubble);

        row.append(slot, body);
        frag.append(row);
        prev = item;
    });

    messagesEl.replaceChildren(frag);

    if (scroll === "bottom" || (scroll === "smart" && nearBottom)) {
        messagesEl.scrollTop = messagesEl.scrollHeight;
    } else if (scroll === "preserve") {
        messagesEl.scrollTop = messagesEl.scrollHeight - oldHeight + oldTop;
    } else {
        messagesEl.scrollTop = oldTop;
    }
}

function loadOlder() {
    if (loadingOlder) return;
    const first = items.find((i) => i.type === "msg");
    if (!first) return;
    loadingOlder = true;
    const btn = messagesEl.querySelector(".load-older");
    if (btn) { btn.disabled = true; btn.textContent = "Loading…"; }
    socket.emit("loadOlder", { beforeId: first.id, beforeAt: first.at.toISOString() });
}

// ---------- sending ----------
chatForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const text = messageInput.value.trim();
    if (!text) return;
    if (!me || !socket.connected) {
        toast("You're offline. Your message will send once you're reconnected.");
        return;
    }
    socket.emit("chatMessage", text);
    messageInput.value = "";
    stopTyping();
});

// ---------- typing indicator ----------
messageInput.addEventListener("input", () => {
    if (!me) return;
    if (!iAmTyping) { iAmTyping = true; socket.emit("typing", true); }
    clearTimeout(typingTimer);
    typingTimer = setTimeout(stopTyping, 2000);
});
function stopTyping() {
    clearTimeout(typingTimer);
    if (iAmTyping) { iAmTyping = false; socket.emit("typing", false); }
}

socket.on("typing", ({ username, isTyping }) => {
    clearTimeout(typers.get(username));
    typers.delete(username);
    if (isTyping) typers.set(username, setTimeout(() => { typers.delete(username); renderTyping(); }, 4000));
    renderTyping();
});

function renderTyping() {
    const names = [...typers.keys()];
    typingEl.replaceChildren();
    if (!names.length) return;

    const dots = document.createElement("span");
    dots.className = "dots";
    dots.append(document.createElement("i"), document.createElement("i"), document.createElement("i"));

    const text = names.length === 1 ? `${names[0]} is typing`
        : names.length === 2 ? `${names[0]} and ${names[1]} are typing`
        : "Several people are typing";
    typingEl.append(dots, text);
}

// ---------- room switching / leave ----------
document.querySelectorAll(".side-room").forEach((btn) => {
    btn.addEventListener("click", () => {
        if (!me || btn.dataset.room === me.room) { closeSidebar(); return; }
        stopTyping();
        socket.emit("joinRoom", { username: me.username, room: btn.dataset.room, clientId });
    });
});

$("leaveBtn").addEventListener("click", () => {
    stopTyping();
    socket.emit("leaveRoom");
    me = null; wanted = null; items = [];
    saveSession(null);
    usernameInput.value = "";
    showJoin();
    usernameInput.focus();
});

// ---------- clear history ----------
$("clearBtn").addEventListener("click", () => {
    if (!me || !socket.connected) { toast("Connect and join a class first."); return; }
    clearDialog.showModal();
});
clearDialog.addEventListener("close", () => {
    if (clearDialog.returnValue === "confirm") socket.emit("clearChat");
    clearDialog.returnValue = "";
});

// ---------- mobile sidebar ----------
function openSidebar() { sidebar.classList.add("open"); scrim.classList.add("show"); }
function closeSidebar() { sidebar.classList.remove("open"); scrim.classList.remove("show"); }
$("openSidebar").addEventListener("click", openSidebar);
$("closeSidebar").addEventListener("click", closeSidebar);
scrim.addEventListener("click", closeSidebar);

// ---------- boot ----------
if (wanted) {
    // Signed in before the refresh: go straight to the chat view while we reconnect.
    setTheme(wanted.room);
    usernameInput.value = wanted.username;
    joinForm.querySelector(`input[value="${wanted.room}"]`).checked = true;
    joinView.hidden = true;
    chatView.hidden = false;
    $("roomTitle").textContent = wanted.room;
    $("headBadge").textContent = roomKey(wanted.room).toUpperCase();
    renderAll("bottom");
} else {
    syncJoinTheme();
}
setConnection(socket.connected);
