// Browser storage can throw (blocked / private mode). Never let that break the page.
export const storage = {
  get(area, key) { try { return window[area].getItem(key); } catch { return null; } },
  set(area, key, value) { try { window[area].setItem(key, value); return true; } catch { return false; } },
  remove(area, key) { try { window[area].removeItem(key); } catch { /* ignore */ } },
};
