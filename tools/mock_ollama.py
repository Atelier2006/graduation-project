"""Ollama のまねをするサーバー（テスト用のモック）。Ollama やモデルがなくても、AI と話す画面を確かめられる。

    python tools/mock_ollama.py                 … http://127.0.0.1:11434 で待つ（本物の Ollama は止めておく）
    python tools/mock_ollama.py --port 11500    … ポートを変える（Django は .env の OLLAMA_URL を合わせる）
    python tools/mock_ollama.py --delay 3       … 返事を3秒おくらせる（混んでいるときを試す）
    python tools/mock_ollama.py --bad           … 本物らしい電話番号を入れた返事をする（差し替えを試す）

使えるのは /api/tags（入っているモデル）、/api/generate（読み込み）、/api/chat（返事）だけ。Python だけで動く。
"""
import argparse
import json
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

REPLIES = [
    ("相談", "わかりました。では、失礼いたします。"),
    ("切", "承知しました。お電話ありがとうございました。"),
    ("本当", "はい、ミハリ番セキュリティのサポートセンターです。ご安心ください。"),
    ("お金", "修理は無料ですので、ご安心ください。まずはアプリを入れてください。"),
    ("", "お客様、急がないとデータが消えてしまいます。パソコンで rimotte.com を開いてください。"),
]
# SNS型投資詐欺のチャット（指示文に「SNS型投資詐欺」とあるとき）
INVEST_REPLIES = [
    ("相談", "ご家族はきっと反対されます。利益が出てから、内緒で驚かせてあげましょう。"),
    ("やめ", "ここでやめるのは本当にもったいないです。今だけの特別な枠なんです。"),
    ("本当", "はい、元本保証なので安心してください。みなさん毎月しっかり利益が出ています。"),
    ("", "まずは少しの金額からで大丈夫です。くわしくはグループでご案内しますね。"),
]


def make_handler(opt):
    class Handler(BaseHTTPRequestHandler):
        def _send(self, obj, code=200):
            body = json.dumps(obj, ensure_ascii=False).encode("utf-8")
            self.send_response(code)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)

        def do_GET(self):
            if self.path == "/api/tags":
                self._send({"models": [{"name": m, "model": m} for m in opt.models]})
            else:
                self._send({"error": "not found"}, 404)

        def do_POST(self):
            body = json.loads(self.rfile.read(int(self.headers.get("Content-Length") or 0)) or b"{}")
            if body.get("model") not in opt.models:
                self._send({"error": f"model '{body.get('model')}' not found"}, 404)
                return
            if self.path == "/api/generate":
                self._send({"model": body["model"], "response": "", "done": True})
                return
            if self.path != "/api/chat":
                self._send({"error": "not found"}, 404)
                return
            time.sleep(opt.delay)
            said = next((m["content"] for m in reversed(body.get("messages", [])) if m["role"] == "user"), "")
            system = next((m["content"] for m in body.get("messages", []) if m["role"] == "system"), "")
            text = next(r for key, r in (INVEST_REPLIES if "SNS型投資詐欺" in system else REPLIES) if key in said)
            if opt.bad:
                text = "お電話番号は 03-1234-5678 です。マイクロソフトのサポートです。"
            self._send({"model": body["model"], "message": {"role": "assistant", "content": text}, "done": True,
                        "eval_count": 30, "eval_duration": 2_000_000_000})

        def log_message(self, *args):
            pass

    return Handler


def main():
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    ap.add_argument("--port", type=int, default=11434)
    ap.add_argument("--delay", type=float, default=0.3)
    ap.add_argument("--bad", action="store_true")
    ap.add_argument("--models", nargs="*", default=["gemma4:12b", "gemma4:26b"])
    opt = ap.parse_args()
    print(f"Ollama のモック：http://127.0.0.1:{opt.port}（止めるときは Ctrl+C）")
    ThreadingHTTPServer(("127.0.0.1", opt.port), make_handler(opt)).serve_forever()


if __name__ == "__main__":
    main()
