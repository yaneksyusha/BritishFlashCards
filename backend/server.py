# test_server.py - ПРОСТЕЙШИЙ СЕРВЕР БЕЗ ЗАВИСИМОСТЕЙ
import socket
from http.server import HTTPServer, BaseHTTPRequestHandler
import json

class TestHandler(BaseHTTPRequestHandler):
    def do_GET(self):
        print(f"📥 GET запрос: {self.path}")
        self.send_response(200)
        self.send_header('Content-Type', 'application/json')
        self.send_header('Access-Control-Allow-Origin', '*')
        self.end_headers()
        
        if self.path == '/':
            response = {'message': '✅ Сервер работает на порту 8000!'}
        elif self.path == '/api/health':
            response = {'status': 'healthy'}
        else:
            response = {'error': 'Не найдено'}
            
        self.wfile.write(json.dumps(response).encode())
    
    def do_POST(self):
        print(f"📥 POST запрос: {self.path}")
        content_length = int(self.headers['Content-Length'])
        post_data = self.rfile.read(content_length)
        
        self.send_response(200)
        self.send_header('Content-Type', 'application/json')
        self.send_header('Access-Control-Allow-Origin', '*')
        self.end_headers()
        
        if self.path == '/api/auth/register':
            response = {
                'message': '✅ Регистрация успешна!',
                'access_token': 'test_token_123',
                'user': {'id': 1, 'username': 'test_user'}
            }
        else:
            response = {'message': '✅ Запрос получен!'}
            
        self.wfile.write(json.dumps(response).encode())

# Проверяем доступность порта
def check_port(port):
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        try:
            s.bind(('0.0.0.0', port))
            return True
        except OSError:
            return False

# Выбираем свободный порт
PORT = 8000
if not check_port(PORT):
    print(f"⚠️  Порт {PORT} занят, пробую 8001...")
    PORT = 8001
    if not check_port(PORT):
        print(f"⚠️  Порт {PORT} занят, пробую 8080...")
        PORT = 8080

print(f"🚀 Запуск сервера на http://localhost:{PORT}")
print("📢 Откройте в браузере: http://localhost:" + str(PORT))
print("📢 Фронтенд должен использовать URL: http://localhost:" + str(PORT) + "/api")
print("🛑 Для остановки нажмите Ctrl+C")

server = HTTPServer(('0.0.0.0', PORT), TestHandler)
server.serve_forever()