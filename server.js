const express = require('express');
const axios = require('axios');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ───── استخراج معلومات الـ Pin ─────
app.get('/api/pin', async (req, res) => {
  const { url } = req.query;
  if (!url) return res.status(400).json({ error: 'أدخل رابطاً' });

  try {
    // حل رابط pin.it المختصر
    let finalUrl = url;
    if (url.includes('pin.it')) {
      const redirect = await axios.get(url, {
        maxRedirects: 5,
        headers: { 'User-Agent': UA },
        validateStatus: s => s < 400,
      });
      finalUrl = redirect.request.res.responseUrl || redirect.headers.location || url;
    }

    const html = await fetchPage(finalUrl);
    const items = extractMedia(html);

    if (items.length === 0) {
      return res.status(404).json({ error: 'لم يُعثر على محتوى قابل للتحميل في هذا الرابط' });
    }

    res.json({ success: true, items, source: finalUrl });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: 'فشل الاتصال بـ Pinterest: ' + err.message });
  }
});

// ───── تحميل الملف وتمريره للمتصفح ─────
app.get('/api/download', async (req, res) => {
  const { url, filename } = req.query;
  if (!url) return res.status(400).json({ error: 'رابط مطلوب' });

  try {
    const response = await axios.get(url, {
      responseType: 'stream',
      headers: {
        'User-Agent': UA,
        'Referer': 'https://www.pinterest.com/',
      },
      timeout: 30000,
    });

    const contentType = response.headers['content-type'] || 'application/octet-stream';
    const ext = contentType.includes('video') ? '.mp4' : '.jpg';
    const fname = (filename || 'pinterest_image') + ext;

    res.setHeader('Content-Type', contentType);
    res.setHeader('Content-Disposition', `attachment; filename="${fname}"`);
    if (response.headers['content-length']) {
      res.setHeader('Content-Length', response.headers['content-length']);
    }

    response.data.pipe(res);
  } catch (err) {
    res.status(500).json({ error: 'فشل التحميل: ' + err.message });
  }
});

// ───── دوال مساعدة ─────
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36';

async function fetchPage(url) {
  const { data } = await axios.get(url, {
    headers: {
      'User-Agent': UA,
      'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      'Accept-Language': 'en-US,en;q=0.9,ar;q=0.8',
      'Accept-Encoding': 'gzip, deflate, br',
      'Cache-Control': 'no-cache',
      'Referer': 'https://www.google.com/',
    },
    timeout: 15000,
  });
  return data;
}

function extractMedia(html) {
  const items = [];
  const seen = new Set();

  function add(url, type) {
    if (!url || seen.has(url) || url.length < 20) return;
    seen.add(url);
    items.push({
      url,
      type,
      thumb: type === 'image' ? url : null,
      filename: `pinterest_${Date.now()}_${items.length}`,
    });
  }

  // فيديوهات من og:video
  const ogVid = html.match(/property="og:video(?::url)?"\s+content="([^"]+)"/i)
    || html.match(/content="([^"]+)"\s+property="og:video/i);
  if (ogVid) add(decodeHtml(ogVid[1]), 'video');

  // فيديوهات مباشرة
  const vids = [...html.matchAll(/https?:\/\/[^"'\s<>]+\.(?:mp4|mov|webm)[^"'\s<>]{0,50}/gi)];
  vids.forEach(m => add(m[0].split('\\')[0], 'video'));

  // JSON المضمّن في الصفحة (Pinterest بتحط بيانات هنا)
  const jsonBlocks = [...html.matchAll(/"orig(?:inals)?":\{"url":"([^"]+)"/gi)];
  jsonBlocks.forEach(m => add(decodeHtml(m[1]), 'image'));

  // صور originals من pinimg
  const origImgs = [...html.matchAll(/https?:\/\/i\.pinimg\.com\/originals\/[^"'\s<>]+\.(?:jpg|jpeg|png|gif|webp)/gi)];
  origImgs.forEach(m => add(m[0], 'image'));

  // og:image
  const ogImg = html.match(/property="og:image"\s+content="([^"]+)"/i)
    || html.match(/content="([^"]+)"\s+property="og:image"/i);
  if (ogImg) add(decodeHtml(ogImg[1]), 'image');

  // صور 736x (أعلى جودة بعد originals)
  const imgs736 = [...html.matchAll(/https?:\/\/i\.pinimg\.com\/736x\/[^"'\s<>]+\.(?:jpg|jpeg|png|gif|webp)/gi)];
  imgs736.forEach(m => add(m[0], 'image'));

  return items;
}

function decodeHtml(str) {
  return str.replace(/&amp;/g, '&').replace(/\\u002F/g, '/').replace(/\\\//g, '/');
}

app.listen(PORT, () => console.log(`✅ السيرفر شغال على http://localhost:${PORT}`));
