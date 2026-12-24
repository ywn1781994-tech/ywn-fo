export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }
  try {
    const { data, message, branch = process.env.GITHUB_BRANCH || 'main' } = req.body || {};
    const owner = process.env.GITHUB_OWNER;
    const repo = process.env.GITHUB_REPO;
    const token = process.env.GITHUB_TOKEN;
    const path = 'assets/data/data.json';

    if (!owner || !repo || !token) {
      return res.status(500).json({ error: 'Missing GITHUB_OWNER, GITHUB_REPO, or GITHUB_TOKEN in Vercel Environment Variables.' });
    }
    if (!data || typeof data !== 'object') {
      return res.status(400).json({ error: 'Invalid payload data.' });
    }

    const apiUrl = `https://api.github.com/repos/${owner}/${repo}/contents/${path}`;
    const headers = {
      'Authorization': `Bearer ${token}`,
      'Accept': 'application/vnd.github+json',
      'Content-Type': 'application/json'
    };

    let sha;
    const getRes = await fetch(`${apiUrl}?ref=${encodeURIComponent(branch)}&t=${Date.now()}`, { headers });
    if (getRes.ok) {
      const meta = await getRes.json();
      sha = meta.sha;
    }

    const content = Buffer.from(JSON.stringify(data, null, 2), 'utf8').toString('base64');
    const payload = {
      message: message || `Secure sync ${path} via YWN Front Office FO PMS v9`,
      content,
      branch,
      ...(sha ? { sha } : {})
    };

    const putRes = await fetch(apiUrl, {
      method: 'PUT',
      headers,
      body: JSON.stringify(payload)
    });
    if (!putRes.ok) {
      const errText = await putRes.text();
      return res.status(putRes.status).json({ error: errText });
    }
    const result = await putRes.json();
    return res.status(200).json({ ok: true, commit: result.commit?.sha || null });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Internal Server Error' });
  }
}
