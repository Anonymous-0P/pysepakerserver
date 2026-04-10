import json
from django.contrib import admin
from django.contrib.auth import authenticate, login
from django.core.cache import cache
from django.http import HttpResponse, JsonResponse
from django.urls import include, path
from django.middleware.csrf import get_token
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from django.conf import settings
from django.conf.urls.static import static

from apps.users.forms import AdminEmailAuthenticationForm

admin.site.login_form = AdminEmailAuthenticationForm
admin.site.site_header = "PySpeaker Administration"
admin.site.site_title = "PySpeaker Admin"
admin.site.index_title = "PySpeaker Control Center"


LOGIN_PAGE = r"""
<!doctype html>
<html lang=\"en\">
<head>
  <meta charset=\"utf-8\" />
  <meta name=\"viewport\" content=\"width=device-width, initial-scale=1\" />
  <title>PySpeaker Backend Login</title>
  <link rel=\"preconnect\" href=\"https://fonts.googleapis.com\" />
  <link rel=\"preconnect\" href=\"https://fonts.gstatic.com\" crossorigin />
  <link href=\"https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&display=swap\" rel=\"stylesheet\" />
  <style>
    :root {
      --bg-start: #f2f8fd;
      --bg-end: #e8f1f9;
      --text-main: #12364f;
      --text-soft: #486980;
      --primary: #1f4f72;
      --primary-dark: #163953;
      --border: #d5e2ec;
      --accent: #2f77a9;
      --danger: #d9485f;
      --success: #167c5c;
    }

    * { box-sizing: border-box; }

    body {
      margin: 0;
      min-height: 100vh;
      display: grid;
      place-items: center;
      padding: 24px;
      font-family: "Manrope", "Segoe UI", sans-serif;
      color: var(--text-main);
      background: radial-gradient(circle at 15% 20%, #ffffff, var(--bg-start) 35%, var(--bg-end) 70%);
      overflow-x: hidden;
    }

    .ambient {
      position: fixed;
      inset: 0;
      pointer-events: none;
      background:
        radial-gradient(circle at 10% 20%, rgba(47, 119, 169, 0.12), transparent 30%),
        radial-gradient(circle at 85% 80%, rgba(31, 79, 114, 0.12), transparent 35%);
      animation: pulse 10s ease-in-out infinite alternate;
    }

    .card {
      width: 100%;
      max-width: 470px;
      border-radius: 28px;
      padding: 36px 34px;
      background: #ffffff;
      backdrop-filter: blur(8px);
      box-shadow: 0 24px 60px rgba(18, 54, 79, 0.18);
      position: relative;
      z-index: 1;
      animation: slide-up 700ms ease;
    }

    .logo {
      width: 82px;
      height: 82px;
      border-radius: 18px;
      margin: 0 auto 18px;
      box-shadow: 0 10px 22px rgba(31, 79, 114, 0.3);
      display: block;
      background: #1f4f72;
      object-fit: cover;
    }

    h1 {
      margin: 0;
      text-align: center;
      font-size: clamp(28px, 5vw, 38px);
      letter-spacing: 0.3px;
      text-transform: capitalize;
    }

    .subtitle {
      margin: 10px 0 24px;
      text-align: center;
      color: var(--text-soft);
      font-size: 16px;
      line-height: 1.5;
    }

    .field {
      margin: 0 0 14px;
      width: 100%;
      border: 2px solid var(--border);
      background: #fff;
      border-radius: 14px;
      padding: 14px 15px;
      color: #2d3447;
      font-size: 15px;
    }

    .field:focus {
      outline: none;
      border-color: var(--accent);
      box-shadow: 0 0 0 4px rgba(47, 119, 169, 0.18);
    }

    .cta {
      margin-top: 8px;
      display: inline-flex;
      width: 100%;
      justify-content: center;
      align-items: center;
      padding: 15px;
      border: 0;
      border-radius: 14px;
      background: linear-gradient(110deg, var(--primary), var(--primary-dark));
      color: #fff;
      font-size: 20px;
      font-weight: 600;
      cursor: pointer;
      transition: transform 140ms ease, box-shadow 140ms ease, filter 140ms ease;
      box-shadow: 0 12px 22px rgba(31, 79, 114, 0.28);
    }

    .cta:hover {
      transform: translateY(-2px);
      box-shadow: 0 16px 28px rgba(31, 79, 114, 0.35);
      filter: brightness(1.04);
    }

    .cta:disabled {
      cursor: not-allowed;
      opacity: 0.8;
      transform: none;
    }

    .status {
      margin: 14px 0 0;
      text-align: center;
      font-size: 14px;
      min-height: 20px;
    }

    .status.error { color: var(--danger); }
    .status.success { color: var(--success); }

    .hint {
      margin: 16px 0 0;
      text-align: center;
      color: var(--text-soft);
      font-size: 14px;
    }

    @keyframes slide-up {
      from { opacity: 0; transform: translateY(16px) scale(0.98); }
      to { opacity: 1; transform: translateY(0) scale(1); }
    }

    @keyframes pulse {
      from { transform: scale(1); }
      to { transform: scale(1.03); }
    }

    @media (max-width: 520px) {
      .card { padding: 28px 20px; border-radius: 20px; }
      .cta { font-size: 18px; }
      .field { font-size: 14px; }
    }
  </style>
</head>
<body>
  <div class=\"ambient\" aria-hidden=\"true\"></div>

  <main class=\"card\">
    <img class=\"logo\" src=\"/static/admin/pyspeaker-logo.svg\" alt=\"PySpeaker\" />
    <h1>PySpeaker Backend</h1>
    <p class=\"subtitle\">Log in to access backend data and APIs.</p>

    <form id=\"login-form\">
      <input type=\"hidden\" id=\"csrf-token\" value=\"__CSRF_TOKEN__\" />
      <input id=\"username\" name=\"username\" class=\"field\" type=\"text\" placeholder=\"Username\" aria-label=\"Username\" required />
      <input id=\"password\" name=\"password\" class=\"field\" type=\"password\" placeholder=\"Password\" aria-label=\"Password\" required />
      <button id=\"submit-btn\" class=\"cta\" type=\"submit\">Log In</button>
      <p id=\"status\" class=\"status\"></p>
    </form>

    <p class=\"hint\">This login is <strong>Admin-only</strong> and opens <strong>/admin/</strong>.</p>
  </main>

  <script>
    const form = document.getElementById("login-form");
    const statusEl = document.getElementById("status");
    const submitBtn = document.getElementById("submit-btn");

    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      statusEl.className = "status";
      statusEl.textContent = "";

      const username = document.getElementById("username").value.trim();
      const password = document.getElementById("password").value;

      if (!username || !password) {
        statusEl.className = "status error";
        statusEl.textContent = "Username and password are required.";
        return;
      }

      submitBtn.disabled = true;
      submitBtn.textContent = "Logging in...";

      try {
        const csrfToken = document.getElementById("csrf-token").value;
        const response = await fetch("/admin-access-login/", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "X-CSRFToken": csrfToken
          },
          body: JSON.stringify({ username, password })
        });

        const payload = await response.json();

        if (!response.ok) {
          throw new Error(payload.error || payload.detail || "Invalid credentials.");
        }

        statusEl.className = "status success";
        statusEl.textContent = "Login successful. Opening Django administration...";

        setTimeout(() => {
          window.location.href = payload.redirect_url || "/admin/";
        }, 450);
      } catch (error) {
        statusEl.className = "status error";
        statusEl.textContent = error.message || "Login failed.";
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = "Log In";
      }
    });
  </script>
</body>
</html>
"""


PANEL_PAGE = """
<!doctype html>
<html lang=\"en\">
<head>
  <meta charset=\"utf-8\" />
  <meta name=\"viewport\" content=\"width=device-width, initial-scale=1\" />
  <title>PySpeaker Backend Panel</title>
  <link rel=\"preconnect\" href=\"https://fonts.googleapis.com\" />
  <link rel=\"preconnect\" href=\"https://fonts.gstatic.com\" crossorigin />
  <link href=\"https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&display=swap\" rel=\"stylesheet\" />
  <style>
    :root {
      --bg: #f4f9fd;
      --card: #ffffff;
      --text: #12364f;
      --muted: #486980;
      --line: #d5e2ec;
      --primary: #1f4f72;
      --primary-dark: #163953;
      --accent: #2f77a9;
      --danger: #d9485f;
    }

    * { box-sizing: border-box; }

    body {
      margin: 0;
      min-height: 100vh;
      font-family: "Manrope", "Segoe UI", sans-serif;
      background: radial-gradient(circle at top right, #eaf3fb, #f3f8fd 45%, #ffffff);
      color: var(--text);
      padding: 30px 16px 60px;
    }

    .wrap {
      width: 100%;
      max-width: 980px;
      margin: 0 auto;
    }

    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
      margin-bottom: 18px;
      flex-wrap: wrap;
    }

    h1 {
      margin: 0;
      font-size: clamp(28px, 4vw, 40px);
      text-transform: capitalize;
    }

    .sub {
      margin: 8px 0 0;
      color: var(--muted);
      font-size: 15px;
    }

    .logout {
      border: 0;
      border-radius: 10px;
      padding: 10px 14px;
      background: #1b3d57;
      color: #fff;
      font-weight: 600;
      cursor: pointer;
    }

    .grid {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 12px;
      margin-top: 18px;
    }

    .card {
      background: var(--card);
      border: 1px solid var(--line);
      border-radius: 14px;
      padding: 16px;
      box-shadow: 0 8px 22px rgba(18, 54, 79, 0.08);
    }

    .card h2 {
      margin: 0;
      font-size: 14px;
      color: var(--muted);
      font-weight: 600;
      letter-spacing: 0.2px;
      text-transform: uppercase;
    }

    .value {
      margin: 8px 0 0;
      font-size: 30px;
      font-weight: 800;
    }

    .actions {
      margin-top: 18px;
      display: flex;
      gap: 10px;
      flex-wrap: wrap;
    }

    .btn {
      text-decoration: none;
      background: linear-gradient(110deg, var(--primary), var(--primary-dark));
      color: white;
      border-radius: 10px;
      padding: 11px 16px;
      font-weight: 600;
      font-size: 14px;
      border: none;
      cursor: pointer;
    }

    .muted {
      color: var(--muted);
    }

    .error {
      margin-top: 16px;
      color: var(--danger);
      font-weight: 600;
    }

    @media (max-width: 900px) {
      .grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    }

    @media (max-width: 520px) {
      .grid { grid-template-columns: 1fr; }
    }
  </style>
</head>
<body>
  <div class=\"wrap\">
    <div class=\"header\">
      <div>
        <h1>Backend Panel</h1>
        <p class=\"sub\">Logged in as <strong id=\"username\">-</strong> using Django backend JWT.</p>
      </div>
      <button class=\"logout\" id=\"logout\">Log Out</button>
    </div>

    <section class=\"grid\">
      <article class=\"card\"><h2>Total Users</h2><p class=\"value\" id=\"users\">-</p></article>
      <article class=\"card\"><h2>Total Speakers</h2><p class=\"value\" id=\"speakers\">-</p></article>
      <article class=\"card\"><h2>Approved Speakers</h2><p class=\"value\" id=\"approved\">-</p></article>
      <article class=\"card\"><h2>Pending Requests</h2><p class=\"value\" id=\"pending\">-</p></article>
    </section>

    <div class=\"actions\">
      <a class=\"btn\" href=\"/backend-panel/requests/\">Manage Requests</a>
      <a class=\"btn\" href=\"/api/speakers/list/\" target=\"_blank\" rel=\"noreferrer\">Open Speakers List</a>
    </div>

    <p class=\"muted\">Stats are loaded from <code>/api/admin/</code>.</p>
    <p id=\"error\" class=\"error\"></p>
  </div>

  <script>
    const legacyAccess = localStorage.getItem("access");
    const access = localStorage.getItem("access_token") || legacyAccess;
    const user = localStorage.getItem("pyspeaker_user") || "unknown";
    if (!localStorage.getItem("access_token") && legacyAccess) {
      localStorage.setItem("access_token", legacyAccess);
      localStorage.removeItem("access");
    }
    const errorEl = document.getElementById("error");

    if (!access) {
      window.location.href = "/";
    }

    document.getElementById("username").textContent = user;

    async function loadStats() {
      try {
        const res = await fetch("/api/admin/", {
          headers: {
            Authorization: `Bearer ${access}`
          }
        });

        if (res.status === 401 || res.status === 403) {
          localStorage.removeItem("access_token");
          localStorage.removeItem("refresh_token");
          localStorage.removeItem("access");
          localStorage.removeItem("refresh");
          localStorage.removeItem("pyspeaker_user");
          window.location.href = "/";
          return;
        }

        if (!res.ok) {
          throw new Error("Unable to fetch backend stats.");
        }

        const data = await res.json();
        document.getElementById("users").textContent = data.total_users ?? 0;
        document.getElementById("speakers").textContent = data.total_speakers ?? 0;
        document.getElementById("approved").textContent = data.approved_speakers ?? 0;
        document.getElementById("pending").textContent = data.pending_speaker_requests ?? 0;
      } catch (error) {
        errorEl.textContent = error.message;
      }
    }

    document.getElementById("logout").addEventListener("click", () => {
      localStorage.removeItem("access_token");
      localStorage.removeItem("refresh_token");
      localStorage.removeItem("access");
      localStorage.removeItem("refresh");
      localStorage.removeItem("pyspeaker_user");
      window.location.href = "/";
    });

    loadStats();
  </script>
</body>
</html>
"""


REQUESTS_PAGE = """
<!doctype html>
<html lang=\"en\">
<head>
  <meta charset=\"utf-8\" />
  <meta name=\"viewport\" content=\"width=device-width, initial-scale=1\" />
  <title>Manage Requests | PySpeaker</title>
  <link rel=\"preconnect\" href=\"https://fonts.googleapis.com\" />
  <link rel=\"preconnect\" href=\"https://fonts.gstatic.com\" crossorigin />
  <link href=\"https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&display=swap\" rel=\"stylesheet\" />
  <style>
    :root {
      --bg: #f4f9fd;
      --card: #ffffff;
      --text: #12364f;
      --muted: #486980;
      --line: #d5e2ec;
      --primary: #1f4f72;
      --primary-dark: #163953;
      --accent: #2f77a9;
      --danger: #d9485f;
    }

    * { box-sizing: border-box; }

    body {
      margin: 0;
      min-height: 100vh;
      font-family: "Manrope", "Segoe UI", sans-serif;
      background: linear-gradient(160deg, #f3f8fd, #eaf3fb);
      color: var(--text);
      padding: 24px 14px 60px;
    }

    .wrap {
      width: 100%;
      max-width: 1120px;
      margin: 0 auto;
    }

    .top {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 10px;
      margin-bottom: 16px;
    }

    h1 {
      margin: 0;
      font-size: clamp(26px, 3.8vw, 38px);
      text-transform: capitalize;
    }

    .controls {
      display: flex;
      gap: 10px;
      flex-wrap: wrap;
    }

    .btn {
      text-decoration: none;
      border: 0;
      border-radius: 10px;
      padding: 10px 14px;
      color: #fff;
      font-weight: 600;
      cursor: pointer;
      background: linear-gradient(110deg, var(--primary), var(--primary-dark));
    }

    .btn.secondary {
      background: #1b3d57;
    }

    .card {
      background: var(--card);
      border: 1px solid var(--line);
      border-radius: 14px;
      box-shadow: 0 10px 24px rgba(18, 54, 79, 0.08);
      overflow: hidden;
    }

    .table-wrap {
      width: 100%;
      overflow-x: auto;
    }

    table {
      width: 100%;
      border-collapse: collapse;
      min-width: 820px;
    }

    thead th {
      background: #f2f8fd;
      color: #244058;
      text-align: left;
      padding: 12px;
      border-bottom: 1px solid var(--line);
      font-size: 13px;
      letter-spacing: 0.2px;
    }

    tbody td {
      padding: 12px;
      border-bottom: 1px solid #edf2f6;
      font-size: 14px;
      color: #1f3d56;
    }

    .pill {
      display: inline-block;
      padding: 5px 10px;
      border-radius: 999px;
      font-size: 12px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.3px;
    }

    .pill.pending { background: #fff4da; color: #7e5a00; }
    .pill.accepted { background: #dff8ea; color: #0f6a42; }
    .pill.rejected { background: #ffe3e7; color: #8d2437; }

    .meta {
      margin: 10px 2px 0;
      color: var(--muted);
      font-size: 13px;
    }

    .error {
      margin-top: 12px;
      color: var(--danger);
      font-weight: 600;
      font-size: 14px;
    }
  </style>
</head>
<body>
  <div class=\"wrap\">
    <div class=\"top\">
      <h1>Manage Requests</h1>
      <div class=\"controls\">
        <button class=\"btn secondary\" id=\"refresh\">Refresh</button>
        <a class=\"btn\" href=\"/backend-panel/\">Back to Panel</a>
      </div>
    </div>

    <section class=\"card\">
      <div class=\"table-wrap\">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Event</th>
              <th>Organizer</th>
              <th>Speaker</th>
              <th>Status</th>
              <th>Created</th>
            </tr>
          </thead>
          <tbody id=\"rows\">
            <tr><td colspan=\"6\">Loading requests...</td></tr>
          </tbody>
        </table>
      </div>
    </section>

    <p class=\"meta\">Data source: <code>/api/admin/requests/</code> with Bearer token.</p>
    <p id=\"error\" class=\"error\"></p>
  </div>

  <script>
    const legacyAccess = localStorage.getItem("access");
    const access = localStorage.getItem("access_token") || legacyAccess;
    const errorEl = document.getElementById("error");
    const rowsEl = document.getElementById("rows");

    if (!access) {
      window.location.href = "/";
    }
    if (!localStorage.getItem("access_token") && legacyAccess) {
      localStorage.setItem("access_token", legacyAccess);
      localStorage.removeItem("access");
    }

    function statusPill(status) {
      const value = (status || "unknown").toLowerCase();
      return `<span class=\"pill ${value}\">${value}</span>`;
    }

    function formatDate(value) {
      if (!value) return "-";
      const date = new Date(value);
      if (Number.isNaN(date.getTime())) return value;
      return date.toLocaleString();
    }

    async function loadRequests() {
      errorEl.textContent = "";
      rowsEl.innerHTML = '<tr><td colspan="6">Loading requests...</td></tr>';

      try {
        const res = await fetch("/api/admin/requests/", {
          headers: {
            Authorization: `Bearer ${access}`
          }
        });

        if (res.status === 401 || res.status === 403) {
          localStorage.removeItem("access_token");
          localStorage.removeItem("refresh_token");
          localStorage.removeItem("access");
          localStorage.removeItem("refresh");
          localStorage.removeItem("pyspeaker_user");
          window.location.href = "/";
          return;
        }

        if (!res.ok) {
          throw new Error("Unable to fetch requests.");
        }

        const data = await res.json();

        if (!Array.isArray(data) || data.length === 0) {
          rowsEl.innerHTML = '<tr><td colspan="6">No requests found.</td></tr>';
          return;
        }

        rowsEl.innerHTML = data.map((item) => `
          <tr>
            <td>${item.id ?? "-"}</td>
            <td>${item.event_title ?? "-"}</td>
            <td>${item.organizer__username ?? "-"}</td>
            <td>${item.speaker__user__username ?? "-"}</td>
            <td>${statusPill(item.status)}</td>
            <td>${formatDate(item.created_at)}</td>
          </tr>
        `).join("");
      } catch (error) {
        rowsEl.innerHTML = '<tr><td colspan="6">Failed to load requests.</td></tr>';
        errorEl.textContent = error.message;
      }
    }

    document.getElementById("refresh").addEventListener("click", loadRequests);
    loadRequests();
  </script>
</body>
</html>
"""


def home(request):
    csrf_token = get_token(request)
    html = LOGIN_PAGE.replace("__CSRF_TOKEN__", csrf_token)
    html = html.replace('\\"', '"')
    return HttpResponse(html)


def backend_panel(request):
    return HttpResponse(PANEL_PAGE)


def backend_requests(request):
    return HttpResponse(REQUESTS_PAGE)


def health_check(request):
    return JsonResponse({"status": "ok"})


def _get_client_ip(request):
    forwarded = request.META.get("HTTP_X_FORWARDED_FOR")
    if forwarded:
        return forwarded.split(",")[0].strip()
    return request.META.get("REMOTE_ADDR", "unknown")


def _is_rate_limited(ip_address):
    max_attempts = getattr(settings, "ADMIN_ACCESS_LOGIN_MAX_ATTEMPTS", 10)
    window_seconds = getattr(settings, "ADMIN_ACCESS_LOGIN_WINDOW_SECONDS", 60)
    if not max_attempts or not window_seconds:
        return False

    key = f"admin_access_login:{ip_address}"
    try:
        attempts = cache.get(key)
        if attempts is None:
            cache.set(key, 1, timeout=window_seconds)
            return False
        if attempts >= max_attempts:
            return True
        try:
            cache.incr(key)
        except ValueError:
            cache.set(key, int(attempts) + 1, timeout=window_seconds)
        return False
    except Exception:
        return False


def admin_access_login(request):
    if request.method != "POST":
        return JsonResponse({"error": "Method not allowed"}, status=405)

    client_ip = _get_client_ip(request)
    if _is_rate_limited(client_ip):
        return JsonResponse(
            {"error": "Too many login attempts. Try again soon."},
            status=429,
        )

    try:
        payload = json.loads(request.body.decode("utf-8"))
    except Exception:
        return JsonResponse({"error": "Invalid request payload."}, status=400)

    username = (payload.get("username") or "").strip()
    password = payload.get("password") or ""

    if not username or not password:
        return JsonResponse({"error": "Username and password are required."}, status=400)

    user = authenticate(request, username=username, password=password)
    if user is None:
        return JsonResponse({"error": "Invalid credentials."}, status=401)

    if not (user.is_staff or user.is_superuser):
        return JsonResponse(
            {"error": "Only admin users can access Django administration."},
            status=403,
        )

    login(request, user)
    return JsonResponse({"message": "Login successful.", "redirect_url": "/admin/"})


urlpatterns = [
    path("", home),
    path("health/", health_check),
    path("admin-access-login/", admin_access_login),
    path("admin/", admin.site.urls),
    path("backend-panel/", backend_panel),
    path("backend-panel/requests/", backend_requests),
    path("api/token/", TokenObtainPairView.as_view(), name="token_obtain_pair"),
    path("api/token/refresh/", TokenRefreshView.as_view(), name="token_refresh"),
    path("api/users/", include("apps.users.urls")),
    path("api/speakers/", include("apps.speakers.urls")),
    path("api/requests/", include("apps.requests.urls")),
    path("api/feedback/", include("apps.feedback.urls")),
    path("api/admin/", include("apps.adminpanel.urls")),
]

# ✅ MEDIA FILES (Speaker profile images)
if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
