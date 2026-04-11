from pathlib import Path
from datetime import timedelta
import os
from django.core.exceptions import ImproperlyConfigured

BASE_DIR = Path(__file__).resolve().parent.parent

def _load_dotenv(path):
    if not path or not os.path.exists(path):
        return
    try:
        with open(path, "r", encoding="utf-8") as handle:
            for raw_line in handle:
                line = raw_line.strip()
                if not line or line.startswith("#"):
                    continue
                if line.startswith("export "):
                    line = line[len("export "):].strip()
                if "=" not in line:
                    continue
                key, value = line.split("=", 1)
                key = key.strip()
                value = value.strip()
                if len(value) >= 2 and value[0] == value[-1] and value[0] in ("'", '"'):
                    value = value[1:-1]
                if key:
                    os.environ.setdefault(key, value)
    except OSError:
        # Optional .env; ignore if unreadable.
        pass


_load_dotenv(os.path.join(BASE_DIR, ".env"))


def _get_env(key, default=None):
    return os.environ.get(key, default)


def _get_env_bool(key, default=False):
    value = os.environ.get(key)
    if value is None:
        return default
    value = value.strip().lower()
    if value in {"1", "true", "yes", "on", "y", "t"}:
        return True
    if value in {"0", "false", "no", "off", "n", "f"}:
        return False
    return default


def _has_module(name):
    try:
        __import__(name)
        return True
    except Exception:
        return False


def _get_env_list(key, default=None):
    value = os.environ.get(key)
    if value is None:
        return default if default is not None else []
    items = [item.strip() for item in value.split(",")]
    return [item for item in items if item]


def _get_env_int(key, default=0):
    value = os.environ.get(key)
    if value is None:
        return default
    try:
        return int(value)
    except (TypeError, ValueError):
        return default


SECRET_KEY = _get_env("SECRET_KEY", "django-insecure-PySpeaker-secret-key")
DEBUG = _get_env_bool("DEBUG", False)
ENABLE_JAZZMIN = _get_env_bool("ENABLE_JAZZMIN", _has_module("jazzmin"))

DEFAULT_ALLOWED_HOSTS = ["82.112.238.24","127.0.0.1", "localhost"]
ALLOWED_HOSTS = ["82.112.238.24", "127.0.0.1", "localhost"]
DEBUG = False
# ======================
# INSTALLED APPS
# ======================
INSTALLED_APPS = [
    "jazzmin" if ENABLE_JAZZMIN else None,  # ⭐ modern admin UI
    "django.contrib.admin",
    "django.contrib.auth",
    "django.contrib.contenttypes",
    "django.contrib.sessions",
    "django.contrib.messages",
    "django.contrib.staticfiles",

    "rest_framework",
    "corsheaders",

    "apps.users",
    "apps.speakers",
    "apps.requests",
    "apps.adminpanel",
    "apps.feedback",
]
INSTALLED_APPS = [app for app in INSTALLED_APPS if app]


# ======================
# JAZZMIN THEME (⭐ MAIN PART)
# ======================
JAZZMIN_SETTINGS = {
    "site_title": "PySpeaker Admin",
    "site_header": "PySpeaker",
    "site_brand": "PySpeaker",
    "welcome_sign": "Welcome to PySpeaker Control Center",
    "site_logo": "admin/pyspeaker-logo.svg",
    "site_icon": "admin/pyspeaker-logo.svg",
    "site_logo_classes": "brand-image img-circle elevation-3",

    "topmenu_links": [
        {"name": "Speakers", "url": "/admin/speakers/speakerprofile/"},
        {"name": "Requests", "url": "/admin/requests/speakerrequest/"},
    ],

    "icons": {
        "users.UserProfile": "fas fa-user",
        "speakers.SpeakerProfile": "fas fa-microphone",
        "requests.SpeakerRequest": "fas fa-envelope",
    },

    "order_with_respect_to": [
        "speakers",
        "requests",
        "users",
    ],

    "show_sidebar": True,
    "navigation_expanded": True,
    "theme": "flatly",

    # ⭐ REMOVE RECENT ACTIONS
    "show_recent": False,

    # ⭐ OPTIONAL UI CLEANUP
    "show_ui_builder": False,
    "related_modal_active": False,
    "hide_apps": ["auth"],

    # ⭐ CUSTOM CSS
    "custom_css": "admin/custom.css",
}

# ======================
# MIDDLEWARE
# ======================
MIDDLEWARE = [
    "corsheaders.middleware.CorsMiddleware",
    "django.middleware.security.SecurityMiddleware",
    "whitenoise.middleware.WhiteNoiseMiddleware" if _has_module("whitenoise") else None,
    "django.contrib.sessions.middleware.SessionMiddleware",
    "django.middleware.common.CommonMiddleware",
    "django.contrib.auth.middleware.AuthenticationMiddleware",
    "django.contrib.messages.middleware.MessageMiddleware",
    "django.middleware.clickjacking.XFrameOptionsMiddleware",
]
MIDDLEWARE = [item for item in MIDDLEWARE if item]


ROOT_URLCONF = "pyspeaker.urls"
APPEND_SLASH = True


# ======================
# TEMPLATES
# ======================
TEMPLATES = [
    {
        "BACKEND": "django.template.backends.django.DjangoTemplates",
        "DIRS": [BASE_DIR / "templates"],
        "APP_DIRS": True,
        "OPTIONS": {
            "context_processors": [
                "django.template.context_processors.debug",
                "django.template.context_processors.request",
                "django.contrib.auth.context_processors.auth",
                "django.contrib.messages.context_processors.messages",
            ],
        },
    },
]

AUTHENTICATION_BACKENDS = [
    "apps.users.backends.EmailOrUsernameBackend",
    "django.contrib.auth.backends.ModelBackend",
]

WSGI_APPLICATION = "pyspeaker.wsgi.application"


# ======================
# DATABASE
# ======================
DB_ENGINE = _get_env("DB_ENGINE")
if DB_ENGINE:
    DATABASES = {
        "default": {
            "ENGINE": DB_ENGINE,
            "NAME": _get_env("DB_NAME", ""),
            "USER": _get_env("DB_USER", ""),
            "PASSWORD": _get_env("DB_PASSWORD", ""),
            "HOST": _get_env("DB_HOST", ""),
            "PORT": _get_env("DB_PORT", ""),
        }
    }
else:
    DATABASES = {
        "default": {
            "ENGINE": "django.db.backends.sqlite3",
            "NAME": BASE_DIR / "db.sqlite3",
        }
    }


# ======================
# CACHING
# ======================
PUBLIC_API_CACHE_SECONDS = _get_env_int("PUBLIC_API_CACHE_SECONDS", 60)

CACHES = {
    "default": {
        "BACKEND": _get_env(
            "CACHE_BACKEND",
            "django.core.cache.backends.locmem.LocMemCache",
        ),
        "LOCATION": _get_env("CACHE_LOCATION", "pyspeaker-cache"),
    }
}


# ======================
# PASSWORD VALIDATION
# ======================
AUTH_PASSWORD_VALIDATORS = [
    {"NAME": "django.contrib.auth.password_validation.UserAttributeSimilarityValidator"},
    {"NAME": "django.contrib.auth.password_validation.MinimumLengthValidator"},
]


LANGUAGE_CODE = "en-us"
TIME_ZONE = "Asia/Kolkata"
USE_I18N = True
USE_TZ = True


STATIC_URL = _get_env("STATIC_URL", "/static/")
STATIC_ROOT = Path(_get_env("STATIC_ROOT", str(BASE_DIR / "staticfiles")))
STATICFILES_DIRS = []
_project_static_dir = BASE_DIR / "static"
if _project_static_dir.exists():
    STATICFILES_DIRS.append(_project_static_dir)

if not DEBUG and _has_module("whitenoise"):
    STATICFILES_STORAGE = "whitenoise.storage.CompressedManifestStaticFilesStorage"

DEFAULT_AUTO_FIELD = "django.db.models.BigAutoField"


# ======================
# DRF + JWT
# ======================
REST_FRAMEWORK = {
    "DEFAULT_AUTHENTICATION_CLASSES": (
        "rest_framework_simplejwt.authentication.JWTAuthentication",
    ),
    "DEFAULT_PERMISSION_CLASSES": (
        "rest_framework.permissions.AllowAny",
    ),
    "DEFAULT_THROTTLE_RATES": {
        "login": _get_env("LOGIN_RATE_LIMIT", "10/min"),
        "register": _get_env("REGISTER_RATE_LIMIT", "5/min"),
        "admin_login": _get_env("ADMIN_LOGIN_RATE_LIMIT", "5/min"),
        "employee_login": _get_env("EMPLOYEE_LOGIN_RATE_LIMIT", "5/min"),
    },
}

SIMPLE_JWT = {
    "ACCESS_TOKEN_LIFETIME": timedelta(hours=2),
    "REFRESH_TOKEN_LIFETIME": timedelta(days=7),
    "AUTH_HEADER_TYPES": ("Bearer",),
}

ADMIN_ACCESS_LOGIN_MAX_ATTEMPTS = _get_env_int(
    "ADMIN_ACCESS_LOGIN_MAX_ATTEMPTS",
    10,
)
ADMIN_ACCESS_LOGIN_WINDOW_SECONDS = _get_env_int(
    "ADMIN_ACCESS_LOGIN_WINDOW_SECONDS",
    60,
)


# ======================
# FRONTEND
# ======================
FRONTEND_BASE_URL = _get_env(
    "FRONTEND_BASE_URL",
    "http://localhost:3000" if DEBUG else "",
)
BACKEND_BASE_URL = _get_env(
    "BACKEND_BASE_URL",
    "http://127.0.0.1:8000" if DEBUG else "",
)

# ======================
# CORS
# ======================
CORS_ALLOWED_ORIGINS = _get_env_list("CORS_ALLOWED_ORIGINS", None)
if not CORS_ALLOWED_ORIGINS:
    if DEBUG:
        CORS_ALLOWED_ORIGINS = ["http://localhost:3000", "http://127.0.0.1:3000","http://82.112.238.24:3000"]
    elif FRONTEND_BASE_URL:
        CORS_ALLOWED_ORIGINS = [FRONTEND_BASE_URL]
    else:
        CORS_ALLOWED_ORIGINS = []
CORS_ALLOW_CREDENTIALS = True
CORS_ALLOW_ALL_ORIGINS = True
CORS_ALLOW_HEADERS = [
    "accept",
    "authorization",
    "content-type",
    "user-agent",
    "x-csrftoken",
    "x-requested-with",
]

CORS_ALLOW_METHODS = [
    "DELETE",
    "GET",
    "OPTIONS",
    "PATCH",
    "POST",
    "PUT",
]

SESSION_COOKIE_SECURE = False
CSRF_COOKIE_SECURE = False

SESSION_COOKIE_SAMESITE = "Lax"
CSRF_COOKIE_SAMESITE = "Lax"
PASSWORD_RESET_TIMEOUT = 60 * 60 * 24  # 24 hours
CORS_ALLOWED_ORIGIN_REGEXES = _get_env_list("CORS_ALLOWED_ORIGIN_REGEXES", [])

CSRF_TRUSTED_ORIGINS = _get_env_list("CSRF_TRUSTED_ORIGINS", None)
if not CSRF_TRUSTED_ORIGINS:
    CSRF_TRUSTED_ORIGINS = [FRONTEND_BASE_URL] if FRONTEND_BASE_URL else []


# ======================
# EMAIL
# ======================
EMAIL_BACKEND = _get_env(
    "EMAIL_BACKEND",
    "django.core.mail.backends.smtp.EmailBackend",
)
EMAIL_HOST = _get_env("EMAIL_HOST", "smtp.hostinger.com")
EMAIL_PORT = int(_get_env("EMAIL_PORT", 587))
EMAIL_USE_TLS = _get_env_bool("EMAIL_USE_TLS", True)
EMAIL_HOST_USER = _get_env("EMAIL_HOST_USER", "")
EMAIL_HOST_PASSWORD = _get_env("EMAIL_HOST_PASSWORD")
DEFAULT_FROM_EMAIL = _get_env(
    "DEFAULT_FROM_EMAIL",
    "PySpeaker <no-reply@pyspeaker.local>",
)
EMAIL_ASYNC_ENABLED = _get_env_bool("EMAIL_ASYNC_ENABLED", True)


# ======================
# MEDIA
# ======================
MEDIA_URL = _get_env("MEDIA_URL", "/media/")
MEDIA_ROOT = Path(_get_env("MEDIA_ROOT", str(BASE_DIR / "media")))
STATIC_ROOT = "/var/www/pyspeaker/backend/staticfiles"

# ======================
# SECURITY (PRODUCTION)
# ======================
if not DEBUG:
    SECURE_SSL_REDIRECT = _get_env_bool("SECURE_SSL_REDIRECT", True)
    SECURE_HSTS_SECONDS = _get_env_int("SECURE_HSTS_SECONDS", 31536000)
    SECURE_HSTS_INCLUDE_SUBDOMAINS = _get_env_bool(
        "SECURE_HSTS_INCLUDE_SUBDOMAINS",
        True,
    )
    SECURE_HSTS_PRELOAD = _get_env_bool("SECURE_HSTS_PRELOAD", True)
    SECURE_CONTENT_TYPE_NOSNIFF = _get_env_bool("SECURE_CONTENT_TYPE_NOSNIFF", True)
    SECURE_REFERRER_POLICY = _get_env("SECURE_REFERRER_POLICY", "strict-origin-when-cross-origin")

    X_FRAME_OPTIONS = _get_env("X_FRAME_OPTIONS", "DENY")

    SESSION_COOKIE_SECURE = _get_env_bool("SESSION_COOKIE_SECURE", True)
    SESSION_COOKIE_HTTPONLY = _get_env_bool("SESSION_COOKIE_HTTPONLY", True)
    SESSION_COOKIE_SAMESITE = _get_env("SESSION_COOKIE_SAMESITE", "Lax")

    CSRF_COOKIE_SECURE = _get_env_bool("CSRF_COOKIE_SECURE", True)
    CSRF_COOKIE_HTTPONLY = _get_env_bool("CSRF_COOKIE_HTTPONLY", False)
    CSRF_COOKIE_SAMESITE = _get_env("CSRF_COOKIE_SAMESITE", "Lax")

    SECURE_BROWSER_XSS_FILTER = _get_env_bool("SECURE_BROWSER_XSS_FILTER", True)
    SECURE_PROXY_SSL_HEADER = ("HTTP_X_FORWARDED_PROTO", "https")
    USE_X_FORWARDED_HOST = _get_env_bool("USE_X_FORWARDED_HOST", True)


# ======================
# LOGGING
# ======================
DEFAULT_LOG_LEVEL = _get_env("LOG_LEVEL", "INFO")
DJANGO_LOG_LEVEL = _get_env("DJANGO_LOG_LEVEL", DEFAULT_LOG_LEVEL)
APP_LOG_LEVEL = _get_env("APP_LOG_LEVEL", DEFAULT_LOG_LEVEL)

LOGGING = {
    "version": 1,
    "disable_existing_loggers": False,
    "formatters": {
        "standard": {
            "format": "%(asctime)s %(levelname)s %(name)s %(message)s",
        },
    },
    "handlers": {
        "console": {
            "class": "logging.StreamHandler",
            "formatter": "standard",
        },
    },
    "root": {
        "handlers": ["console"],
        "level": DEFAULT_LOG_LEVEL,
    },
    "loggers": {
        "django": {
            "handlers": ["console"],
            "level": DJANGO_LOG_LEVEL,
            "propagate": False,
        },
        "apps": {
            "handlers": ["console"],
            "level": APP_LOG_LEVEL,
            "propagate": False,
        },
    },
}


# ======================
# ERROR MONITORING (SENTRY)
# ======================
SENTRY_DSN = _get_env("SENTRY_DSN")
SENTRY_ENVIRONMENT = _get_env("SENTRY_ENVIRONMENT", "development")
SENTRY_TRACES_SAMPLE_RATE = float(_get_env("SENTRY_TRACES_SAMPLE_RATE", 0.0))
SENTRY_PROFILES_SAMPLE_RATE = float(_get_env("SENTRY_PROFILES_SAMPLE_RATE", 0.0))

if SENTRY_DSN:
    try:
        import sentry_sdk
        from sentry_sdk.integrations.django import DjangoIntegration

        sentry_sdk.init(
            dsn=SENTRY_DSN,
            environment=SENTRY_ENVIRONMENT,
            traces_sample_rate=SENTRY_TRACES_SAMPLE_RATE,
            profiles_sample_rate=SENTRY_PROFILES_SAMPLE_RATE,
            integrations=[DjangoIntegration()],
        )
    except ImportError:
        # Sentry is optional; skip if dependency isn't installed.
        pass
