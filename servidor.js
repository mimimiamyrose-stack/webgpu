const http = require('http'), fs = require('fs'), path = require('path');
http.createServer((req, res) => {
  const url = req.url.split('?')[0];
  const file = path.join(__dirname, url === '/' ? 'index.html' : url);
  if (!file.startsWith(__dirname + path.sep)) return res.writeHead(403).end();
  fs.readFile(file, (err, data) => {
    if (err) return res.writeHead(404).end();
    res.writeHead(200, { 'Content-Type': file.endsWith('.js') ? 'text/javascript' : 'text/html; charset=utf-8', 'Cache-Control': 'no-store' }); // sem cache: sempre a versão mais nova
    res.end(data);
  });
}).listen(8080, '127.0.0.1', () => console.log('Abra http://localhost:8080'));
