// 서금사5구역 조합원 정보소통공간 — 부산 인기 단지 주간/실시간 랭킹 API (/api/busan-ranking)
// 호갱노노 공개 랭킹 API(regionCode=26 부산광역시)를 연동하여 주간(rankDateType=4)·실시간(rankDateType=0) 순위를 반환합니다.

function formatKstShortDate(isoStr) {
  if (!isoStr) return '';
  const d = new Date(isoStr);
  if (isNaN(d.getTime())) return '';
  const kst = new Date(d.getTime() + 9 * 3600 * 1000);
  const m = kst.getUTCMonth() + 1;
  const day = kst.getUTCDate();
  return `${m}.${day}`;
}

function mapHogangItems(items) {
  if (!Array.isArray(items)) return [];
  return items.slice(0, 10).map((it) => {
    const gu = it.sigunguName || '';
    const dong = it.dongName || '';
    const loc = [gu, dong].filter(Boolean).join(' ');
    const vis = Number(it.visitor || 0);
    const visStr = vis > 0 ? `${vis.toLocaleString('ko-KR')}명` : '-';
    const tag = it.statusTag || (gu ? gu.replace(/구$/, '') : '부산');
    return {
      rank: it.rank,
      name: it.name || '',
      sub: `${loc} · 방문자 ${visStr}`,
      tag: tag,
      trend: visStr,
      visitor: vis,
      hash: it.hash || '',
      url: it.hash ? `https://hogangnono.com/apt/${it.hash}` : ''
    };
  });
}

async function fetchRank(rankDateType) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 6500);
  try {
    const url = `https://hogangnono.com/api/v2/ranks/popular?regionCode=26&rankDateType=${rankDateType}`;
    const r = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
        'Accept': 'application/json'
      },
      signal: controller.signal
    });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    const json = await r.json();
    return json && json.data ? json.data : null;
  } finally {
    clearTimeout(timer);
  }
}

module.exports = async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Cache-Control', 's-maxage=3600, stale-while-revalidate=86400');

  try {
    const [weeklyData, realtimeData] = await Promise.all([
      fetchRank(4).catch(() => null),
      fetchRank(0).catch(() => null)
    ]);

    const weeklyItems = weeklyData ? mapHogangItems(weeklyData.overall) : [];
    const realtimeItems = realtimeData ? mapHogangItems(realtimeData.overall) : [];

    let weeklyPeriod = '최근 1주일 기준';
    if (weeklyData && weeklyData.period) {
      const s = formatKstShortDate(weeklyData.period.startDate);
      const e = formatKstShortDate(weeklyData.period.endDate);
      if (s && e) weeklyPeriod = `${s}~${e} 기준`;
    }

    if (!weeklyItems.length && !realtimeItems.length) {
      return res.status(200).json({ ok: false, source: 'empty' });
    }

    return res.status(200).json({
      ok: true,
      source: 'hogangnono',
      weeklyPeriod,
      weekly: weeklyItems,
      realtime: realtimeItems,
      fetchedAt: new Date().toISOString()
    });
  } catch (err) {
    return res.status(200).json({ ok: false, source: 'error', message: err.message });
  }
};
