const ALLOWED_SUFFIXES = [
  'sharepoint.com',
  'onedrive.live.com',
  '1drv.ms',
  'docs.google.com',
  'drive.google.com',
  'raw.githubusercontent.com',
  'github.com',
];

function isAllowedHost(hostname) {
  const h = String(hostname || '').toLowerCase();
  return ALLOWED_SUFFIXES.some(s => h === s || h.endsWith('.' + s));
}

module.exports = async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const rawUrl = String(req.query.url || '').trim();
  if (!rawUrl) {
    return res.status(400).json({ error: 'Thiếu tham số ?url=' });
  }

  let target;
  try {
    target = new URL(rawUrl);
  } catch {
    return res.status(400).json({ error: 'URL không hợp lệ.' });
  }

  if (target.protocol !== 'https:') {
    return res.status(400).json({ error: 'Chỉ hỗ trợ đường dẫn https://' });
  }
  if (!isAllowedHost(target.hostname)) {
    return res.status(403).json({ error: 'Tên miền không nằm trong danh sách cho phép.' });
  }

  // SharePoint / OneDrive: ép tham số download=1 để nhận file .xlsx trực tiếp
  if (/sharepoint\.com|onedrive\.live\.com|1drv\.ms/i.test(target.hostname)) {
    if (!target.searchParams.has('download')) {
      target.searchParams.set('download', '1');
    }
  }

  try {
    const upstream = await fetch(target.toString(), {
      method: 'GET',
      redirect: 'follow',
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
        'Accept': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel, text/csv, */*',
      },
    });

    if (!upstream.ok) {
      return res.status(upstream.status).json({
        error: `Máy chủ nguồn trả về lỗi HTTP ${upstream.status}. Kiểm tra lại quyền chia sẻ công khai của link.`,
      });
    }

    const contentType = (upstream.headers.get('content-type') || 'application/octet-stream').toLowerCase();
    if (contentType.includes('text/html')) {
      return res.status(403).json({
        error: 'Link trả về trang đăng nhập/HTML thay vì file Excel. File SharePoint cần mở chia sẻ công khai (Anyone with the link).',
      });
    }

    const arrayBuf = await upstream.arrayBuffer();
    const buf = Buffer.from(arrayBuf);
    if (buf.length > 25 * 1024 * 1024) {
      return res.status(413).json({ error: 'File vượt quá giới hạn 25MB.' });
    }

    res.setHeader('Content-Type', contentType);
    res.setHeader('Cache-Control', 'public, s-maxage=120, stale-while-revalidate=300');
    return res.status(200).send(buf);
  } catch (err) {
    return res.status(502).json({ error: 'Không thể kết nối tới máy chủ nguồn: ' + (err?.message || 'Unknown error') });
  }
}
