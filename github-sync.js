window.GitHubSync = {
  async commitViaProxy({ data, message }) {
    const res = await fetch('/api/github-sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ data, message })
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(json.error || `Proxy Sync failed (${res.status})`);
    return json;
  },
  toBase64(str) {
    const bytes = new TextEncoder().encode(str);
    let binary = '';
    bytes.forEach((b) => (binary += String.fromCharCode(b)));
    return btoa(binary);
  },
  async commitJson({ owner, repo, branch = 'main', path = 'assets/data/data.json', token, data, message }) {
    const apiUrl = `https://api.github.com/repos/${owner}/${repo}/contents/${path}`;
    const headers = {
      'Authorization': `Bearer ${token}`,
      'Accept': 'application/vnd.github+json',
      'Content-Type': 'application/json'
    };
    let sha = undefined;
    const getRes = await fetch(`${apiUrl}?ref=${encodeURIComponent(branch)}&t=${Date.now()}`, {
      method: 'GET', headers, cache: 'no-store'
    });
    if (getRes.ok) {
      const fileMeta = await getRes.json();
      sha = fileMeta.sha;
    }
    const payload = {
      message: message || `Update ${path} via YWN Front Office FO PMS v9`,
      content: this.toBase64(JSON.stringify(data, null, 2)),
      branch
    };
    if (sha) payload.sha = sha;
    const putRes = await fetch(apiUrl, { method: 'PUT', headers, body: JSON.stringify(payload) });
    if (!putRes.ok) throw new Error(`GitHub Sync failed (${putRes.status}): ${await putRes.text()}`);
    return await putRes.json();
  }
};
