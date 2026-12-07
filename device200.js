// Per-browser installation token. Never uses hardware fingerprinting.
window.device200=(()=>{const key='ravnashInstall200';function token(){let t=localStorage.getItem(key);if(!/^[a-f0-9]{64}$/.test(t||'')){t=Array.from(crypto.getRandomValues(new Uint8Array(32)),x=>x.toString(16).padStart(2,'0')).join('');localStorage.setItem(key,t)}return t}return {token}})();
