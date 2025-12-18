
from http.server import HTTPServer, BaseHTTPRequestHandler
import json
import sqlite3
from datetime import datetime
import uuid

# Простая база данных в памяти
users_db = []
cardsets_db = []
cards_db = []

class APIHandler(BaseHTTPRequestHandler):
    
    def _set_headers(self, status=200):
        self.send_response(status)
        self.send_header('Content-Type', 'application/json')
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type, Authorization')
        self.end_headers()
    
    def do_OPTIONS(self):
        self._set_headers()
    
    def do_GET(self):
        print(f"📥 GET {self.path}")
        
        if self.path == '/':
            self._set_headers()
            self.wfile.write(json.dumps({
                "message": "✅ BritishFlashCards API работает!",
                "endpoints": {
                    "регистрация": "POST /api/auth/register",
                    "вход": "POST /api/auth/login",
                    "наборы": "GET /api/cards/sets",
                    "создать набор": "POST /api/cards/sets"
                }
            }).encode())
            
        elif self.path == '/api/health':
            self._set_headers()
            self.wfile.write(json.dumps({
                "status": "healthy",
                "timestamp": datetime.now().isoformat()
            }).encode())
            
        elif self.path == '/api/cards/sets':
            self._set_headers()
            self.wfile.write(json.dumps(cardsets_db).encode())
            
        else:
            self._set_headers(404)
            self.wfile.write(json.dumps({
                "error": "Не найдено",
                "path": self.path
            }).encode())
    
    def do_POST(self):
        content_length = int(self.headers['Content-Length'])
        post_data = self.rfile.read(content_length)
        data = json.loads(post_data)
        
        print(f"📥 POST {self.path}: {data}")
        
        if self.path == '/api/auth/register':
            # Проверяем, есть ли уже такой пользователь
            existing = [u for u in users_db if u['email'] == data['email'] or u['username'] == data['username']]
            
            if existing:
                self._set_headers(400)
                self.wfile.write(json.dumps({
                    "detail": "Пользователь с таким email или именем уже существует"
                }).encode())
                return
            
            # Создаем пользователя
            user = {
                "id": len(users_db) + 1,
                "username": data['username'],
                "email": data['email'],
                "password": "hashed_" + data['password'][:10],  # имитация хеша
                "created_at": datetime.now().isoformat()
            }
            users_db.append(user)
            
            self._set_headers(201)
            self.wfile.write(json.dumps({
                "message": "✅ Пользователь успешно зарегистрирован!",
                "access_token": f"token_{user['id']}_{uuid.uuid4().hex[:10]}",
                "token_type": "bearer",
                "user": {
                    "id": user['id'],
                    "username": user['username'],
                    "email": user['email']
                }
            }).encode())
            
        elif self.path == '/api/auth/login':
            # Ищем пользователя
            user = next((u for u in users_db if u['email'] == data['email']), None)
            
            if not user or not user['password'].endswith(data['password'][:10]):
                self._set_headers(401)
                self.wfile.write(json.dumps({
                    "detail": "Неверный email или пароль"
                }).encode())
                return
            
            self._set_headers(200)
            self.wfile.write(json.dumps({
                "message": "✅ Вход выполнен успешно!",
                "access_token": f"token_{user['id']}_{uuid.uuid4().hex[:10]}",
                "token_type": "bearer",
                "user": {
                    "id": user['id'],
                    "username": user['username'],
                    "email": user['email']
                }
            }).encode())
            
        elif self.path == '/api/cards/sets':
            # Проверяем токен
            auth_header = self.headers.get('Authorization', '')
            if not auth_header.startswith('Bearer token_'):
                self._set_headers(401)
                self.wfile.write(json.dumps({
                    "detail": "Требуется авторизация"
                }).encode())
                return
            
            # Создаем набор
            cardset = {
                "id": len(cardsets_db) + 1,
                "name": data.get('name', 'Новый набор'),
                "description": data.get('description', ''),
                "theme": data.get('theme', 'британский'),
                "user_id": 1,  # из токена
                "card_count": 0,
                "created_at": datetime.now().isoformat()
            }
            cardsets_db.append(cardset)
            
            self._set_headers(201)
            self.wfile.write(json.dumps(cardset).encode())
            
        else:
            self._set_headers(404)
            self.wfile.write(json.dumps({
                "error": "Не найдено",
                "path": self.path
            }).encode())


if __name__ == "__main__":
    PORT = 8000
    print(f"🚀 Запуск ПОЛНОГО сервера на http://localhost:{PORT}")
    print(f"📝 Регистрация: POST http://localhost:{PORT}/api/auth/register")
    print(f"🔑 Вход: POST http://localhost:{PORT}/api/auth/login")
    print(f"🎴 Наборы: GET http://localhost:{PORT}/api/cards/sets")
    print("=" * 50)
    
    server = HTTPServer(('0.0.0.0', PORT), APIHandler)
    server.serve_forever()