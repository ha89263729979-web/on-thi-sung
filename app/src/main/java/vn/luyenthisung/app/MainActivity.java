package vn.luyenthisung.app;

import android.app.Activity;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import org.json.JSONObject;

/** Local, bundled interface. The only network request checks the configured GitHub release. */
public class MainActivity extends Activity {
    private static final String HOME = "file:///android_asset/index.html";
    private WebView web;
    private final ExecutorService executor = Executors.newSingleThreadExecutor();
    private volatile boolean releaseAvailable;

    @Override public void onCreate(Bundle saved) {
        super.onCreate(saved);
        web = new WebView(this);
        web.setBackgroundColor(Color.rgb(245, 246, 241));
        WebSettings settings = web.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setAllowFileAccessFromFileURLs(false);
        settings.setAllowUniversalAccessFromFileURLs(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setSupportMultipleWindows(false);
        web.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                return !HOME.equals(request.getUrl().toString());
            }
            @Override public boolean shouldOverrideUrlLoading(WebView view, String url) {
                return !HOME.equals(url);
            }
        });
        web.addJavascriptInterface(new AppBridge(), "AndroidApp");
        setContentView(web);
        web.loadUrl(HOME);
    }

    private void updateResult(String status, String version) {
        final String js = "window.onUpdateResult(" + JSONObject.quote(status) + "," + JSONObject.quote(version) + ")";
        runOnUiThread(() -> { if (!isFinishing() && web != null) web.evaluateJavascript(js, null); });
    }

    final class AppBridge {
        @JavascriptInterface public String version() { return BuildConfig.VERSION_NAME; }

        @JavascriptInterface public void checkUpdate() {
            final String repo = BuildConfig.RELEASE_REPOSITORY;
            releaseAvailable = false;
            if (repo.isEmpty()) { updateResult("not_configured", ""); return; }
            executor.execute(() -> {
                HttpURLConnection conn = null;
                try {
                    conn = (HttpURLConnection) new URL("https://api.github.com/repos/" + repo + "/releases/latest").openConnection();
                    conn.setConnectTimeout(8000);
                    conn.setReadTimeout(8000);
                    conn.setInstanceFollowRedirects(false);
                    conn.setRequestProperty("Accept", "application/vnd.github+json");
                    conn.setRequestProperty("User-Agent", "LuyenThiSung-Android");
                    int code = conn.getResponseCode();
                    if (code == 404) { updateResult("no_release", ""); return; }
                    if (code != 200) { updateResult("error", ""); return; }
                    String response;
                    try (InputStream input = conn.getInputStream(); ByteArrayOutputStream out = new ByteArrayOutputStream()) {
                        byte[] buffer = new byte[4096];
                        int n;
                        while ((n = input.read(buffer)) != -1) {
                            if (out.size() + n > 1024 * 1024) throw new IllegalStateException("Response too large");
                            out.write(buffer, 0, n);
                        }
                        response = out.toString(StandardCharsets.UTF_8.name());
                    }
                    String tag = new JSONObject(response).optString("tag_name", "");
                    int cmp = compareVersion(tag, BuildConfig.VERSION_NAME);
                    if (cmp == Integer.MIN_VALUE) { updateResult("error", ""); return; }
                    releaseAvailable = cmp > 0;
                    updateResult(releaseAvailable ? "new" : "latest", tag);
                } catch (Exception e) {
                    updateResult("error", "");
                } finally {
                    if (conn != null) conn.disconnect();
                }
            });
        }

        @JavascriptInterface public void openRelease() {
            if (!releaseAvailable || BuildConfig.RELEASE_REPOSITORY.isEmpty()) return;
            final String url = "https://github.com/" + BuildConfig.RELEASE_REPOSITORY + "/releases/latest";
            runOnUiThread(() -> {
                try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url))); }
                catch (Exception ignored) { updateResult("error", ""); }
            });
        }
    }

    // Only stable numeric x.y.z or vx.y.z release tags are accepted.
    private static int compareVersion(String a, String b) {
        String pattern = "[vV]?[0-9]{1,6}\\.[0-9]{1,6}\\.[0-9]{1,6}";
        if (!a.matches(pattern) || !b.matches(pattern)) return Integer.MIN_VALUE;
        String[] x = a.replaceFirst("^[vV]", "").split("\\.");
        String[] y = b.replaceFirst("^[vV]", "").split("\\.");
        for (int i = 0; i < 3; i++) {
            int c = Integer.compare(Integer.parseInt(x[i]), Integer.parseInt(y[i]));
            if (c != 0) return c;
        }
        return 0;
    }

    @SuppressWarnings("deprecation") @Override public void onBackPressed() {
        web.evaluateJavascript("window.appBack ? window.appBack() : false", result -> {
            if (!"true".equals(result)) super.onBackPressed();
        });
    }

    @Override protected void onDestroy() {
        executor.shutdownNow();
        if (web != null) {
            web.removeJavascriptInterface("AndroidApp");
            web.destroy();
            web = null;
        }
        super.onDestroy();
    }
}
