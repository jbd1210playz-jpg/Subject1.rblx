// Connects the site to the Rodix backend (backend/schema.sql).
// While RODIX.url is empty the site stays in demo mode, saved on this device only.
const RODIX = { url: 'https://mregwdmqtxajwzklmfea.supabase.co', key: 'sb_publishable_V4V-6ip98bhowTbCJGS9kg_sOMD5mFs' }; // key = the project's PUBLISHABLE key, never the secret one
(() => {
  if (!RODIX.url) return;
  const KEY = 'rodix-token';
  let me = null, token = null, busy = false;
  try { token = localStorage.getItem(KEY) } catch (e) {}
  const demo = { save: window.save, render: window.render };
  const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');

  async function call(name, args = {}) {
    try {
      const r = await fetch(`${RODIX.url}/rest/v1/rpc/rodix_${name}`, {
        method: 'POST', headers: { 'Content-Type': 'application/json', apikey: RODIX.key }, body: JSON.stringify(args) });
      if (!r.ok) throw 0;
      return await r.json();
    } catch (e) { return { ok: false, offline: true, error: "Can't reach Rodix right now" } }
  }
  function setToken(t) { token = t; try { t ? localStorage.setItem(KEY, t) : localStorage.removeItem(KEY) } catch (e) {} }
  function apply(d) {
    me = d; if (d.token) setToken(d.token);
    balance = d.balance; owned = new Set(d.owned.map(n => n - 1)); liked = new Set(d.favorites.filter(n => games[n]));
    avatar = d.wearing ? d.wearing - 1 : -1; window.save();
  }
  function forget() {
    me = null; setToken(null);
    let v = {}; try { v = JSON.parse(localStorage.getItem('rodix-v1') || '{}') } catch (e) {}
    balance = v.balance ?? 100; owned = new Set(v.owned || []); liked = new Set(v.liked || []); avatar = v.avatar || 0; window.save();
  }
  async function act(name, args, done) {
    if (busy) return; if (!me) return needLogin(); busy = true;
    const d = await call(name, { token, ...args }); busy = false;
    if (!d.ok) { if (d.error === 'Please log in') { forget(); needLogin() } else toast(d.error); return }
    apply(d); if (done) toast(typeof done === 'function' ? done(d) : done); return d;
  }
  function needLogin() { go('Profile'); toast('Log in or sign up first') }

  window.save = () => {
    if (me) document.querySelector('#balance').textContent = balance; else demo.save();
    window.rodixName = me ? me.username : 'Player';
    document.querySelector('#who').textContent = me ? me.username : 'Log in';
  };
  window.buy = async i => { if (await act('buy', { asset: i + 1 }, 'Outfit purchased')) { await act('wear', { asset: i + 1 }); render() } };
  window.equip = async i => { if (await act('wear', { asset: i + 1 }, 'Equipped')) render() };
  window.toggle = async i => { if (await act('favorite', { game: i, liked: !liked.has(i) })) detail(i) };
  window.rodixDaily = async () => { if (await act('daily', {}, d => `+${d.coins} coins, day ${d.streak}`)) render() };
  window.rodixAuth = async kind => {
    if (busy) return; busy = true;
    const d = await call(kind, { username: document.querySelector('#u').value.trim(), password: document.querySelector('#p').value }); busy = false;
    if (!d.ok) return toast(d.error);
    apply(d); go('Home'); toast(`Welcome, ${d.username}`);
  };
  window.rodixLogout = async () => { await call('logout', { token }); forget(); go('Home'); toast('Logged out') };
  window.rodixBio = async () => { if (await act('set_description', { description: document.querySelector('#bio').value }, 'Saved')) render() };
  window.rodixPass = async () => {
    const o = document.querySelector('#old').value, n = document.querySelector('#new').value;
    if (await act('change_password', { old_password: o, new_password: n }, 'Password changed')) render();
  };

  window.render = () => {
    const m = document.querySelector('#main');
    if (page === 'Profile' && !me) {
      m.innerHTML = `<h1>Log in or sign up</h1><form class="panel" style="max-width:420px" onsubmit="event.preventDefault();rodixAuth('login')">
        <label for="u">Username</label><input id="u" class="field" maxlength="20" autocomplete="username" autocapitalize="none">
        <label for="p">Password</label><input id="p" class="field" type="password" autocomplete="current-password">
        <button class="selected">Log in</button> <button type="button" onclick="rodixAuth('signup')">Sign up</button>
        <p class="muted small">Don't use your real name, or a password from Roblox or any other site. Rodix is not connected to Roblox. There is no password reset yet, so save your password.</p></form>`;
    } else if (page === 'Profile') {
      m.innerHTML = `<div class="panel row"><div class="head">${person(worn(), 1)}</div><div><h1 style="margin:0 0 8px">${esc(me.username)}</h1>
        <button onclick="go('Avatar')">Change avatar</button> <button onclick="go('Coins')"><span class="coin"></span>${balance}</button> <button onclick="rodixLogout()">Log out</button></div></div>
        <h2>About</h2><textarea id="bio" class="field" aria-label="About me" maxlength="500" rows="3">${esc(me.description)}</textarea><button onclick="rodixBio()">Save</button>
        <h2>Currently wearing</h2>${owned.has(avatar) ? `<div style="width:160px">${itemCards([avatar])}</div>` : '<p class="muted">No outfit yet.</p>'}
        <h2>Favorites</h2>${liked.size ? cards([...liked]) : '<p class="muted">No favorites yet.</p>'}
        <h2>Change password</h2><form class="panel" style="max-width:420px" onsubmit="event.preventDefault();rodixPass()">
        <label for="old">Old password</label><input id="old" class="field" type="password" autocomplete="current-password">
        <label for="new">New password</label><input id="new" class="field" type="password" autocomplete="new-password"><button>Change</button></form>`;
    } else if (page === 'Coins' && me) {
      m.innerHTML = `<h1>Coins</h1><div class="panel"><h2 style="margin-top:0"><span class="coin"></span>${balance}</h2><p class="muted">Login streak: ${me.streak} day${me.streak === 1 ? '' : 's'}</p>
        <button ${me.can_claim ? 'class="primary"' : 'disabled'} onclick="rodixDaily()">${me.can_claim ? 'Claim daily coins' : 'Claimed. Come back tomorrow'}</button></div>`;
    } else demo.render();
  };
  (async () => {
    if (token) { const d = await call('me', { token }); if (d.ok) apply(d); else if (!d.offline) setToken(null) }
    window.save(); if (page !== 'Game') render();
  })();
})();
