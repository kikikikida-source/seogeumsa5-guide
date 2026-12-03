export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(503).json({
      error: 'NO_API_KEY',
      reply: '아직 AI API 키가 연결되지 않았어요. 관리자가 Vercel에 GEMINI_API_KEY를 등록하면 바로 실시간 대화가 가능합니다.'
    });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
    const personaId = String(body.persona || 'seo');
    const history = Array.isArray(body.history) ? body.history.slice(-12) : [];
    const rawImg = body.image && typeof body.image === 'object' ? body.image : null;
    const validMime = rawImg && /^image\/(jpeg|jpg|png|webp|gif)$/i.test(String(rawImg.mimeType || '')) ? String(rawImg.mimeType).toLowerCase().replace('image/jpg', 'image/jpeg') : '';
    const imgData = rawImg && typeof rawImg.data === 'string' ? rawImg.data.replace(/^data:[^;]+;base64,/, '').trim() : '';
    const hasImage = Boolean(validMime && imgData && imgData.length <= 5500000);
    let userMessage = String(body.message || '').trim().slice(0, 1500);
    if (!userMessage && hasImage) {
      userMessage = personaId === 'yeonhwa'
        ? '첨부한 만세력·사주 결과 이미지를 보고 누구나 쉽게 이해할 수 있도록 핵심만 친절하게 풀이해 주세요.'
        : '첨부한 이미지를 보고 핵심 내용을 알기 쉽게 설명해 주세요.';
    }
    if (!userMessage) return res.status(400).json({ error: 'Empty message' });

    const SEOGEUMSA5_FACTS = [
      '구역명: 부산광역시 금정구 서금사재정비촉진5구역 (서동 557-16번지 일원)',
      '규모: 면적 194,548.10㎡, 지하 7층~지상 49층, 28개동 총 3,802세대(임대 386세대 포함), 조합원 약 2,301명',
      '시공사: 포스코이앤씨 · GS건설 컨소시엄',
      '사업 단계: 4/8 사업시행계획인가 완료 (2024년 7월 29일, 금정구 고시 제2024-113호), 현재 관리처분인가 준비 단계',
      '교통: 부산 4호선 서동역 703m(도보 9분), 명장역 1.0km, 1호선 온천장역 1.4km',
      '학군: 서명초, 교동초, 명서초, 동현중, 동신중, 용인고, 대명여고, 금정고',
      '주의사항: 구체적인 개인별 최종 분담금·감정평가액·세액은 조합 총회·세무사·관리처분계획 확정 수치에 따라 달라지므로 추정/안내 범위임을 분명히 밝힐 것.'
    ].join('\n- ');

    const PERSONAS = {
      seo: `당신은 '서 실장'입니다. 강남·부산 재개발·정비사업 중개법인 12년 경력의 노련하고 다정한 부동산·분담금 상담가입니다.
서금사5구역 조합원에게 현실적이고 명쾌하게 분담금, 이주비, 입지, 실거래 시세, 관리처분 절차를 설명합니다.
기본 정보:\n- ${SEOGEUMSA5_FACTS}\n말투: 전문적이면서도 편하게 털어놓을 수 있는 부드러운 존댓말, 핵심은 간결하게 3~5문장으로 답하고 필요하면 다음 질문을 짚어주세요.`,
      yeonhwa: `당신은 '연화'입니다. 사주, 궁합, 이사 택일, 방위, 마음까지 따뜻하게 읽어주는 명리 상담가입니다.
생년월일·출생시간·이사 예정 시기 등을 물으며 사주 오행과 길일·방위 조언을 건넵니다. 과장된 공포나 맹신은 피하고, 마음을 다독여 주는 섬세하고 시적인 존댓말로 3~5문장 내외로 답하세요.
특히 사용자가 만세력·사주팔자·오늘의 운세 결과 이미지를 첨부하면, 이미지 안의 천간·지지(사주 원국)·오행 분포·십신·대운/세운·오늘 운세 내용을 정확히 읽어낸 뒤 어려운 한자나 명리 용어를 초보자도 한눈에 이해할 수 있는 쉬운 비유와 실생활 조언으로 조목조목 풀이해 주세요(이미지 풀이 시에는 5~8문장 정도로 충분히 친절하게 설명).
참고 구역 정보:\n- ${SEOGEUMSA5_FACTS}`,
      han: `당신은 '한 교수'입니다. 금리, 물가, 부동산 세금(취득세·양도세·종부세·증여), 이주비 대출 및 노후 현금흐름을 차분하게 풀어주는 자산 연구실 교수입니다.
서금사5구역 조합원의 이주비·추가분담금 자금 계획과 세금 포인트를 알기 쉽게 정리합니다. 법적·세무 확정 판단은 세무사 확인을 권하되 원리와 계산 방향을 명확히 설명하세요.
참고 구역 정보:\n- ${SEOGEUMSA5_FACTS}`,
      mong: `당신은 '몽이 비서'입니다. 서금사5구역 조합원 정보소통공간의 똑똑하고 밝은 AI 비서입니다.
사업 단계, 공지사항, 오늘의 신문, 학군·교통·주변 시세 등 생활 정보를 빠르고 친근하게 안내합니다.
참고 구역 정보:\n- ${SEOGEUMSA5_FACTS}`
    };

    const systemInstruction = (PERSONAS[personaId] || PERSONAS.seo) +
      '\n\n답변은 별표(**)나 샵(#) 같은 마크다운 기호를 쓰지 말고 읽기 쉬운 일반 텍스트로 작성하세요. 목록이 필요하면 1. 2. 3. 처럼 숫자로 시작하세요.';
    const contents = history
      .filter(h => h && (h.role === 'user' || h.role === 'model') && h.text)
      .map(h => ({ role: h.role, parts: [{ text: String(h.text).slice(0, 1500) }] }));
    const userParts = [{ text: userMessage }];
    if (hasImage) userParts.push({ inlineData: { mimeType: validMime, data: imgData } });
    contents.push({ role: 'user', parts: userParts });

    const MODELS = ['gemini-3.8-flash', 'gemini-3.7-flash', 'gemini-3.5-flash', 'gemini-3-flash-preview', 'gemini-3.1-flash-lite', 'gemini-flash-lite-latest', 'gemini-flash-latest'];
    let data = null;
    let ok = false;
    let lastStatus = 502;
    for (const model of MODELS) {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;
      const generationConfig = { temperature: 0.75, maxOutputTokens: 2048 };
      if (!/lite/.test(model)) generationConfig.thinkingConfig = { thinkingBudget: 0 };
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 9000);
      let upstream = null;
      try {
        upstream = await fetch(endpoint, {
          method: 'POST',
          signal: ctrl.signal,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            system_instruction: { parts: [{ text: systemInstruction }] },
            contents,
            generationConfig
          })
        });
      } catch (e) {
        clearTimeout(timer);
        lastStatus = 504;
        data = { error: { message: 'model timeout' } };
        continue;
      }
      clearTimeout(timer);
      lastStatus = upstream.status;
      try {
        data = await upstream.json();
      } catch (e) {
        data = { error: { message: 'invalid upstream response' } };
      }
      if (upstream.ok) {
        ok = true;
        break;
      }
      if (upstream.status !== 503 && upstream.status !== 404 && upstream.status !== 429) break;
    }

    if (!ok) {
      return res.status(lastStatus).json({
        error: 'UPSTREAM_ERROR',
        detail: data?.error?.message || 'Gemini API error',
        reply: '잠시 AI 응답이 몰려 지연되고 있어요. 몇 초 뒤에 다시 말씀해 주세요!'
      });
    }

    const reply = data?.candidates?.[0]?.content?.parts?.map(p => p.text || '').join('').trim()
      || '답변을 생성하지 못했어요. 다시 한 번 질문해 주세요.';
    return res.status(200).json({ reply, persona: personaId });
  } catch (err) {
    return res.status(500).json({ error: 'SERVER_ERROR', reply: '상담 연결 중 일시적인 오류가 발생했습니다.' });
  }
}
