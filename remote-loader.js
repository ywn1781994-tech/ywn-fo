window.RemoteLoader = {
  async fetchLatest(url = 'assets/data/data.json') {
    const cacheBustedUrl = `${url}?t=${Date.now()}`;
    const res = await fetch(cacheBustedUrl, {
      method: 'GET',
      cache: 'no-store',
      headers: {
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        'Pragma': 'no-cache',
        'Expires': '0'
      }
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}: Unable to load ${url}`);
    return await res.json();
  }
};
