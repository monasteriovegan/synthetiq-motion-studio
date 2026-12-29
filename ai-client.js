/* ==========================================================================
   SYNTHETIQ MOTION CODE STUDIO — AI CLIENT (OPENROUTER OAUTH PKCE + BYOK)
   Permite que cada usuario conecte su propia cuota:
   1. OpenRouter OAuth PKCE (1-clic sin copiar API keys)
   2. BYOK directo: Google Gemini, OpenAI, Groq, Anthropic
   3. Fallback a Brain Harness (localhost:3100 / SaaS)
   Todo se guarda únicamente en el localStorage del navegador del cliente.
   ========================================================================== */
(function (global) {
  'use strict';

  const AI_KEY_STORAGE = 'synthetiq_mc_ai_auth_v1';
  const PKCE_VERIFIER_KEY = 'synthetiq_mc_or_pkce_verifier';

  const DEFAULT_AUTH = {
    mode: 'brain', // 'openrouter' | 'gemini' | 'openai' | 'groq' | 'anthropic' | 'brain'
    apiKey: '',
    model: '',
  };

  const PROVIDER_DEFAULTS = {
    openrouter: {
      label: 'OpenRouter (OAuth / Key)',
      defaultModel: 'google/gemini-2.5-flash',
      models: [
        'google/gemini-2.5-flash',
        'anthropic/claude-sonnet-4',
        'openai/gpt-4o-mini',
        'meta-llama/llama-3.3-70b-instruct:free',
      ],
    },
    gemini: {
      label: 'Google Gemini (BYOK)',
      defaultModel: 'gemini-2.5-flash',
      models: ['gemini-2.5-flash', 'gemini-2.5-pro'],
    },
    openai: {
      label: 'OpenAI / ChatGPT API (BYOK)',
      defaultModel: 'gpt-4o-mini',
      models: ['gpt-4o-mini', 'gpt-4o'],
    },
    groq: {
      label: 'Groq (BYOK)',
      defaultModel: 'llama-3.3-70b-versatile',
      models: ['llama-3.3-70b-versatile', 'llama-3.1-8b-instant'],
    },
    anthropic: {
      label: 'Anthropic Claude (BYOK)',
      defaultModel: 'claude-3-5-sonnet-latest',
      models: ['claude-3-5-sonnet-latest', 'claude-3-5-haiku-latest'],
    },
    brain: {
      label: 'SynthetIQ Brain Harness',
      defaultModel: '',
      models: [],
    },
  };

  function getAuth() {
    try {
      const raw = localStorage.getItem(AI_KEY_STORAGE);
      if (raw) return { ...DEFAULT_AUTH, ...JSON.parse(raw) };
    } catch {}
    return { ...DEFAULT_AUTH };
  }

  function setAuth(next) {
    const merged = { ...getAuth(), ...next };
    try {
      localStorage.setItem(AI_KEY_STORAGE, JSON.stringify(merged));
    } catch {}
    return merged;
  }

  function clearAuth() {
    try { localStorage.removeItem(AI_KEY_STORAGE); } catch {}
    return { ...DEFAULT_AUTH };
  }

  function hasDirectClientAI() {
    const a = getAuth();
    return a.mode !== 'brain' && Boolean(a.apiKey && a.apiKey.trim());
  }

  /* ------------------------------------------------------------------------
     OPENROUTER OAUTH PKCE (100% browser-native, sin servidor)
     ------------------------------------------------------------------------ */
  function base64UrlEncode(buf) {
    return btoa(String.fromCharCode(...new Uint8Array(buf)))
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, '');
  }

  async function createPkcePair() {
    const arr = new Uint8Array(32);
    crypto.getRandomValues(arr);
    const verifier = base64UrlEncode(arr);
    const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier));
    const challenge = base64UrlEncode(digest);
    return { verifier, challenge };
  }

  async function startOpenRouterOAuth() {
    if (!crypto || !crypto.subtle) {
      throw new Error('OAuth PKCE requiere HTTPS o localhost.');
    }
    const { verifier, challenge } = await createPkcePair();
    sessionStorage.setItem(PKCE_VERIFIER_KEY, verifier);
    const callbackUrl = `${location.origin}${location.pathname}`;
    const authUrl = `https://openrouter.ai/auth?callback_url=${encodeURIComponent(callbackUrl)}&code_challenge=${encodeURIComponent(challenge)}&code_challenge_method=S256`;
    location.href = authUrl;
  }

  async function handleOpenRouterCallbackIfPresent() {
    const params = new URLSearchParams(location.search);
    const code = params.get('code');
    if (!code) return null;

    const verifier = sessionStorage.getItem(PKCE_VERIFIER_KEY) || '';
    sessionStorage.removeItem(PKCE_VERIFIER_KEY);

    // Clean ?code=... from URL
    const cleanUrl = `${location.origin}${location.pathname}`;
    history.replaceState({}, document.title, cleanUrl);

    const res = await fetch('https://openrouter.ai/api/v1/auth/keys', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        code,
        code_verifier: verifier,
        code_challenge_method: 'S256',
      }),
    });

    if (!res.ok) {
      throw new Error(`OpenRouter OAuth falló (HTTP ${res.status})`);
    }
    const data = await res.json();
    if (!data.key) throw new Error('OpenRouter no devolvió una API key.');

    return setAuth({
      mode: 'openrouter',
      apiKey: data.key,
      model: PROVIDER_DEFAULTS.openrouter.defaultModel,
    });
  }

  /* ------------------------------------------------------------------------
     LLAMADA MULTIMODAL UNIFICADA (Texto + Imágenes base64 opcionales)
     ------------------------------------------------------------------------ */
  async function completeWithClientAI({ prompt, images = [] }) {
    const auth = getAuth();
    if (!auth.apiKey) throw new Error('No hay API key configurada.');
    const model = auth.model || PROVIDER_DEFAULTS[auth.mode]?.defaultModel;

    if (auth.mode === 'gemini') {
      const parts = [{ text: prompt }];
      images.forEach((dataUrl) => {
        const m = String(dataUrl).match(/^data:(image\/[^;]+);base64,(.+)$/);
        if (m) parts.push({ inline_data: { mime_type: m[1], data: m[2] } });
      });
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(auth.apiKey)}`;
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contents: [{ parts }] }),
      });
      if (!res.ok) throw new Error(`Gemini HTTP ${res.status}`);
      const data = await res.json();
      return data?.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('\n') || '';
    }

    if (auth.mode === 'anthropic') {
      const content = [];
      images.forEach((dataUrl) => {
        const m = String(dataUrl).match(/^data:(image\/[^;]+);base64,(.+)$/);
        if (m) content.push({ type: 'image', source: { type: 'base64', media_type: m[1], data: m[2] } });
      });
      content.push({ type: 'text', text: prompt });
      const res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': auth.apiKey,
          'anthropic-version': '2023-06-01',
          'anthropic-dangerous-direct-browser-access': 'true',
        },
        body: JSON.stringify({
          model,
          max_tokens: 1400,
          messages: [{ role: 'user', content }],
        }),
      });
      if (!res.ok) throw new Error(`Anthropic HTTP ${res.status}`);
      const data = await res.json();
      return (data.content || []).map((c) => c.text || '').join('\n');
    }

    // OpenRouter / OpenAI / Groq (OpenAI-compatible)
    const endpoint =
      auth.mode === 'openrouter'
        ? 'https://openrouter.ai/api/v1/chat/completions'
        : auth.mode === 'groq'
        ? 'https://api.groq.com/openai/v1/chat/completions'
        : 'https://api.openai.com/v1/chat/completions';

    const userContent = images.length && auth.mode !== 'groq'
      ? [
          { type: 'text', text: prompt },
          ...images.map((url) => ({ type: 'image_url', image_url: { url } })),
        ]
      : prompt;

    const headers = {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${auth.apiKey}`,
    };
    if (auth.mode === 'openrouter') {
      headers['HTTP-Referer'] = location.origin;
      headers['X-Title'] = 'SynthetIQ Motion Code Studio';
    }

    const res = await fetch(endpoint, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        model,
        messages: [{ role: 'user', content: userContent }],
        temperature: 0.5,
      }),
    });
    if (!res.ok) throw new Error(`${auth.mode} HTTP ${res.status}`);
    const data = await res.json();
    return data?.choices?.[0]?.message?.content || '';
  }

  global.MC_AI = {
    PROVIDER_DEFAULTS,
    getAuth,
    setAuth,
    clearAuth,
    hasDirectClientAI,
    startOpenRouterOAuth,
    handleOpenRouterCallbackIfPresent,
    completeWithClientAI,
  };
})(window);
