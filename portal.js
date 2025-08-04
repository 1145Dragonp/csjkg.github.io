// 1. 读取 wed.txt
const txtUrl = './wed.txt';

async function fetchWedList() {
  const raw = await fetch(txtUrl).then(r => r.text());
  return raw
    .split('\n')
    .map(l => l.trim())
    .filter(Boolean);
}

// 2. 抓取标题 & favicon
async function fetchMeta(url) {
  try {
    // 用 cors-anywhere 或 yacdn 解决 CORS，GitHub Pages 可直接用 <link rel="preconnect">
    const proxy = 'https://api.allorigins.win/get?url=';
    const res = await fetch(proxy + encodeURIComponent(url));
    const html = await res.json();
    const doc = new DOMParser().parseFromString(html.contents, 'text/html');

    const title = doc.title || url;
    let icon = new URL('/favicon.ico', url).href;

    // 尝试 <link rel="icon"> 或 <link rel="shortcut icon">
    const link = doc.querySelector('link[rel*="icon"]');
    if (link) icon = new URL(link.href, url).href;

    return { url, title, icon };
  } catch {
    // 失败兜底
    return { url, title: url, icon: 'data:image/svg+xml;base64,PHN2Zz48cmVjdCB3aWR0aD0iMzIiIGhlaWdodD0iMzIiIGZpbGw9IiMzMzMiLz48L3N2Zz4=' };
  }
}

// 3. 渲染卡片
function renderCard({ url, title, icon }) {
  const a = document.createElement('a');
  a.className = 'card';
  a.href = url;
  a.target = '_blank';
  a.innerHTML = `
    <img src="${icon}" alt="">
    <strong>${title}</strong>
    <small>${new URL(url).hostname}</small>
  `;
  document.getElementById('auto-grid').appendChild(a);
}

// 4. 主流程
(async () => {
  const list = await fetchWedList();
  const promises = list.map(fetchMeta);
  const results = await Promise.all(promises);
  document.getElementById('auto-grid').innerHTML = '';
  results.forEach(renderCard);
})();
