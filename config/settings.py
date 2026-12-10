"""詐欺シミュ の設定。

秘密の値や機械ごとに違う値は、環境変数か、いちばん上のフォルダの .env に書く（.env.example を参考に）。
データベースは DB_ENGINE=mysql のとき MySQL、それ以外（何も書かないとき）は SQLite を使う。
"""
import os
import sys
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent


def _load_dotenv(path):
    """.env を読む（外部のライブラリを増やさないため、KEY=VALUE だけの簡単な形にしている）。"""
    if not path.exists():
        return
    for line in path.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, value = line.split("=", 1)
        os.environ.setdefault(key.strip(), value.strip().strip('"').strip("'"))


_load_dotenv(BASE_DIR / ".env")


def env(key, default=""):
    return os.environ.get(key, default)


def env_bool(key, default=False):
    return env(key, str(default)).lower() in ("1", "true", "yes", "on")


DEBUG = env_bool("DEBUG", True)
SECRET_KEY = env("SECRET_KEY") or ("django-insecure-dev-only-key-change-me" if DEBUG else "")
if not SECRET_KEY:
    raise RuntimeError("SECRET_KEY を .env か環境変数に設定してください（DEBUG=False のとき必須）。")
ALLOWED_HOSTS = [h.strip() for h in env("ALLOWED_HOSTS", "localhost,127.0.0.1").split(",") if h.strip()]
CSRF_TRUSTED_ORIGINS = [o.strip() for o in env("CSRF_TRUSTED_ORIGINS").split(",") if o.strip()]

INSTALLED_APPS = [
    "django.contrib.admin",
    "django.contrib.auth",
    "django.contrib.contenttypes",
    "django.contrib.sessions",
    "django.contrib.messages",
    "django.contrib.staticfiles",
    "sim",
    "accounts",
    "quiz",
]

MIDDLEWARE = [
    "django.middleware.security.SecurityMiddleware",
    "django.contrib.sessions.middleware.SessionMiddleware",
    "django.middleware.locale.LocaleMiddleware",
    "django.middleware.common.CommonMiddleware",
    "django.middleware.csrf.CsrfViewMiddleware",
    "django.contrib.auth.middleware.AuthenticationMiddleware",
    "django.contrib.messages.middleware.MessageMiddleware",
    "django.middleware.clickjacking.XFrameOptionsMiddleware",
]

ROOT_URLCONF = "config.urls"

TEMPLATES = [
    {
        "BACKEND": "django.template.backends.django.DjangoTemplates",
        "DIRS": [BASE_DIR / "templates"],
        "APP_DIRS": True,
        "OPTIONS": {
            "context_processors": [
                "django.template.context_processors.request",
                "django.contrib.auth.context_processors.auth",
                "django.contrib.messages.context_processors.messages",
            ],
        },
    },
]

WSGI_APPLICATION = "config.wsgi.application"

# ---------- データベース ----------
if env("DB_ENGINE").lower() == "mysql":
    import pymysql

    # Django は mysqlclient の版を確かめるので、PyMySQL を同じ版に見せる（Windows でもビルドなしで使うため）
    pymysql.version_info = (2, 2, 1, "final", 0)
    pymysql.install_as_MySQLdb()
    DATABASES = {
        "default": {
            "ENGINE": "django.db.backends.mysql",
            "NAME": env("DB_NAME", "sagisim"),
            "USER": env("DB_USER", "sagisim"),
            "PASSWORD": env("DB_PASSWORD"),
            "HOST": env("DB_HOST", "127.0.0.1"),
            "PORT": env("DB_PORT", "3306"),
            "OPTIONS": {"charset": "utf8mb4"},
            "TEST": {"CHARSET": "utf8mb4", "COLLATION": "utf8mb4_unicode_ci"},
        }
    }
else:
    DATABASES = {"default": {"ENGINE": "django.db.backends.sqlite3", "NAME": BASE_DIR / "db.sqlite3"}}

DEFAULT_AUTO_FIELD = "django.db.models.BigAutoField"

# ---------- パスワード（Django 標準の PBKDF2。ソルト付きでハッシュ化して保存する） ----------
AUTH_PASSWORD_VALIDATORS = [
    {"NAME": "django.contrib.auth.password_validation.UserAttributeSimilarityValidator"},
    {"NAME": "django.contrib.auth.password_validation.MinimumLengthValidator", "OPTIONS": {"min_length": 8}},
    {"NAME": "django.contrib.auth.password_validation.CommonPasswordValidator"},
    {"NAME": "django.contrib.auth.password_validation.NumericPasswordValidator"},
]
LOGIN_URL = "accounts:login"
LOGIN_REDIRECT_URL = "accounts:mypage"
LOGOUT_REDIRECT_URL = "sim:home"

# ---------- 言葉と時刻 ----------
LANGUAGE_CODE = "ja"
TIME_ZONE = "Asia/Tokyo"
USE_I18N = True
USE_TZ = True

# ---------- 静的ファイル ----------
STATIC_URL = "/static/"
STATIC_ROOT = BASE_DIR / "staticfiles"

# ---------- セキュリティ ----------
SESSION_COOKIE_HTTPONLY = True
SESSION_COOKIE_SAMESITE = "Lax"
CSRF_COOKIE_SAMESITE = "Lax"
X_FRAME_OPTIONS = "DENY"
SECURE_CONTENT_TYPE_NOSNIFF = True
SECURE_REFERRER_POLICY = "same-origin"
if not DEBUG:
    SESSION_COOKIE_SECURE = env_bool("SECURE_COOKIES", True)
    CSRF_COOKIE_SECURE = env_bool("SECURE_COOKIES", True)

# 会員登録をしていない人の進み具合を、このブラウザで見られる時間。書かなければ Django の決まり（2週間）。
# 展示会の体験用PCでは SESSION_HOURS=3 などにすると、最後の操作からその時間がたったとき、前の人の進み具合が消える
if env("SESSION_HOURS"):
    SESSION_COOKIE_AGE = int(float(env("SESSION_HOURS")) * 3600)
    SESSION_SAVE_EVERY_REQUEST = True  # 最後に操作してからの時間で数える

# 体験の記録として受け付ける行動の数の上限（送られてくる記録が大きすぎないようにする）
SIM_MAX_STEPS = 200

# ---------- AI（③サポート詐欺の電話の場面で、詐欺師の役のセリフを作る） ----------
# Ollama（https://ollama.com/）で gemma4:12b を動かす。インターネットの API ではなく、会場のPCの中で動く。
# 体験に使うPCそれぞれに Django と Ollama を入れ、そのPCで開いたブラウザだけが AI と話せる。
# Ollama が動いていないときや、タブレットなど別の機械から開いたときは、今までどおりボタンで進める。
AI_ENABLED = env_bool("AI_ENABLED", True)
AI_LOCAL_ONLY = env_bool("AI_LOCAL_ONLY", True)  # True：このPCで開いたブラウザ（127.0.0.1）だけが AI を使える
OLLAMA_URL = env("OLLAMA_URL", "http://127.0.0.1:11434")
OLLAMA_MODEL = env("OLLAMA_MODEL", "gemma4:12b")  # 返事がよくなければ gemma4:26b に替える（体験に使うPCに、メモリ32GBが要る）
AI_TIMEOUT = float(env("AI_TIMEOUT", "20"))  # これより遅いときは、決まったセリフを返す（秒）
AI_KEEP_ALIVE = env("AI_KEEP_ALIVE", "-1")  # モデルを読み込んだままにする時間。-1 はずっと
AI_MAX_WAITING = int(env("AI_MAX_WAITING", "3"))  # 同時に AI を待てる人数。超えた人には決まったセリフを返す
AI_RATE_LIMIT = int(env("AI_RATE_LIMIT", "60"))  # 1人が10分間に送れる回数

# ---------- ログ（エラーと警告をファイルに残す。入力された文字は書かない） ----------
LOG_DIR = BASE_DIR / "logs"
LOG_DIR.mkdir(exist_ok=True)
LOGGING = {
    "version": 1,
    "disable_existing_loggers": False,
    "formatters": {"plain": {"format": "{asctime} {levelname} {name} {message}", "style": "{"}},
    "handlers": {
        "console": {"class": "logging.StreamHandler", "formatter": "plain"},
        "file": {"class": "logging.handlers.RotatingFileHandler", "filename": LOG_DIR / "sagisim.log",
                 "maxBytes": 1_000_000, "backupCount": 3, "encoding": "utf-8", "formatter": "plain"},
    },
    "loggers": {
        "sim": {"handlers": ["console", "file"], "level": "INFO"},
        "django": {"handlers": ["console", "file"], "level": "WARNING"},
    },
}
if sys.argv[1:2] == ["test"]:  # テストでは、わざと起こすエラーをログに書かない
    LOGGING["loggers"] = {name: {"handlers": [], "level": "CRITICAL", "propagate": False} for name in ("sim", "django")}
