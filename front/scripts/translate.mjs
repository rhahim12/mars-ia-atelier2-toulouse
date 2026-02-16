import fs from 'fs';
import path from 'path';

const root = process.cwd();
const frPath = path.join(root, 'src', 'locales', 'fr.json');
const enPath = path.join(root, 'src', 'locales', 'en.json');
const baseUrl = process.env.BERGAMOT_URL || 'http://localhost:8081';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const waitForBergamot = async (attempts = 30, delayMs = 2000) => {
  const url = `${baseUrl.replace(/\/+$/, '')}/v1/translate`;
  const payload = {
    from: 'fr',
    to: 'en',
    text: 'Bonjour',
  };
  for (let i = 0; i < attempts; i += 1) {
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (res.ok || res.status >= 400) return;
    } catch {
      // ignore and retry
    }
    await sleep(delayMs);
  }
  throw new Error(`Bergamot service not reachable at ${baseUrl}`);
};

const readJson = (file, fallback = {}) => {
  if (!fs.existsSync(file)) return { ...fallback };
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch {
    return { ...fallback };
  }
};

const shouldTranslate = (key, frValue, enValue) => {
  if (typeof frValue !== 'string') return false;
  if (!frValue.trim()) return false;
  if (
    typeof enValue === 'string' &&
    enValue.trim() &&
    enValue !== '__TODO__' &&
    enValue !== frValue &&
    enValue !== key
  ) {
    return false;
  }
  return true;
};

const translateText = async (text) => {
  const url = `${baseUrl.replace(/\/+$/, '')}/v1/translate`;
  const payload = {
    text,
    from: 'fr',
    to: 'en',
  };

  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Translate failed (${res.status}): ${body}`);
  }
  const data = await res.json();
  return data.result || data.text || data.translatedText || text;
};

const translateObject = async (frObj, enObj, pathParts = []) => {
  const result = Array.isArray(frObj) ? [] : { ...(enObj || {}) };
  const entries = Object.entries(frObj || {});
  for (const [key, value] of entries) {
    const nextPath = [...pathParts, key];
    const enValue = enObj ? enObj[key] : undefined;
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      result[key] = await translateObject(value, enValue || {}, nextPath);
      continue;
    }
    if (Array.isArray(value)) {
      if (Array.isArray(enValue) && enValue.length) {
        result[key] = enValue.slice();
      } else {
        result[key] = value.slice();
      }
      continue;
    }
    if (shouldTranslate(nextPath.join('.'), value, enValue)) {
      try {
        result[key] = await translateText(value);
      } catch (err) {
        console.error(`Translate error for ${nextPath.join('.')}:`, err.message);
        result[key] = enValue || value;
      }
    } else {
      result[key] = enValue ?? value;
    }
  }
  return result;
};

const main = async () => {
  await waitForBergamot();
  const fr = readJson(frPath, {});
  const enExisting = readJson(enPath, {});
  const translated = await translateObject(fr, enExisting);
  fs.writeFileSync(enPath, `${JSON.stringify(translated, null, 2)}\n`, 'utf8');
  console.log('i18n:translate done');
};

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
