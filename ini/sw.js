// INI moved to the mrv-erp repository. This clears the offline copy the old version kept on a device, then removes itself.
// ini-v5 and later belong to the new INI, which shares this storage: leave them alone.
const OLD=['ini-v1','ini-v2','ini-v3','ini-v4'];
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>{e.waitUntil(Promise.all(OLD.map(k=>caches.delete(k))).then(()=>self.registration.unregister()))});
