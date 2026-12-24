window.DbSync = {
  queue: Promise.resolve(),
  async saveSnapshot(state, table = 'pms_snapshots', id = 'ywn-fo-main') {
    const url = window.YWN_SUPABASE_URL;
    const key = window.YWN_SUPABASE_ANON_KEY;
    if (!url || !key) throw new Error('Missing Supabase URL / Anon Key');

    this.queue = this.queue.then(async () => {
      const res = await fetch(`${url}/rest/v1/${table}?on_conflict=id`, {
        method: 'POST',
        headers: {
          'apikey': key,
          'Authorization': `Bearer ${key}`,
          'Content-Type': 'application/json',
          'Prefer': 'resolution=merge-duplicates,return=minimal'
        },
        body: JSON.stringify([{
          id,
          updated_at: new Date().toISOString(),
          payload: state
        }])
      });
      if (!res.ok) {
        const txt = await res.text();
        throw new Error(`DB Save failed (${res.status}): ${txt}`);
      }
    });

    return this.queue;
  },
  async loadSnapshot(table = 'pms_snapshots', id = 'ywn-fo-main') {
    const url = window.YWN_SUPABASE_URL;
    const key = window.YWN_SUPABASE_ANON_KEY;
    if (!url || !key) return null;
    const res = await fetch(
      `${url}/rest/v1/${table}?id=eq.${encodeURIComponent(id)}&select=payload,updated_at`,
      {
        headers: {
          'apikey': key,
          'Authorization': `Bearer ${key}`
        },
        cache: 'no-store'
      }
    );
    if (!res.ok) throw new Error(`DB Load failed (${res.status})`);
    const rows = await res.json();
    return rows[0]?.payload || null;
  }
};
