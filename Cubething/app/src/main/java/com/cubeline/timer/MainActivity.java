package com.cubeline.timer;

import android.app.Activity;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.ContentValues;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.provider.MediaStore;
import android.speech.tts.TextToSpeech;
import android.view.View;
import android.view.WindowManager;
import android.Manifest;
import android.content.pm.PackageManager;
import android.util.Base64;
import android.webkit.JavascriptInterface;
import android.webkit.PermissionRequest;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;

import androidx.webkit.WebViewAssetLoader;

import java.io.File;
import java.io.ByteArrayOutputStream;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;

public class MainActivity extends Activity {
    private static final String START_URL = "https://appassets.androidplatform.net/assets/index.html";
    private static final int FILE_REQ = 42;
    private static final int CAM_REQ = 43;
    /** A camera request from the page, waiting for the Android permission answer. */
    private PermissionRequest pendingCam;
    /** A video being written to the phone in parts (saveFile for big files). */
    private OutputStream vidOut;
    private Uri vidUri;

    private WebView web;
    private TextToSpeech tts;
    private ValueCallback<Uri[]> fileCallback;
    private Updater updater;
    /** Text of a file or text shared to the app, waiting for the web app to import it. */
    private volatile String sharedText;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        web = new WebView(this);
        setContentView(web);

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setTextZoom(100);
        s.setAllowFileAccess(false);

        final WebViewAssetLoader loader = new WebViewAssetLoader.Builder()
                .addPathHandler("/assets/", new WebViewAssetLoader.AssetsPathHandler(this))
                .build();

        web.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                return loader.shouldInterceptRequest(request.getUrl());
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri u = request.getUrl();
                if ("appassets.androidplatform.net".equals(u.getHost())) return false;
                try { startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (Exception ignored) { }
                return true;
            }
        });

        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public void onPermissionRequest(PermissionRequest request) {
                runOnUiThread(() -> {
                    boolean cam = false;
                    for (String r : request.getResources()) if (PermissionRequest.RESOURCE_VIDEO_CAPTURE.equals(r)) cam = true;
                    if (!cam) { request.deny(); return; }
                    String[] res = new String[]{PermissionRequest.RESOURCE_VIDEO_CAPTURE};
                    if (Build.VERSION.SDK_INT < 23 || checkSelfPermission(Manifest.permission.CAMERA) == PackageManager.PERMISSION_GRANTED) {
                        request.grant(res);
                    } else {
                        if (pendingCam != null) pendingCam.deny();
                        pendingCam = request;
                        requestPermissions(new String[]{Manifest.permission.CAMERA}, CAM_REQ);
                    }
                });
            }

            @Override
            public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback, FileChooserParams params) {
                if (fileCallback != null) fileCallback.onReceiveValue(null);
                fileCallback = callback;
                try {
                    Intent i = params.createIntent();
                    i.setType("*/*");
                    startActivityForResult(i, FILE_REQ);
                } catch (Exception e) {
                    fileCallback = null;
                    return false;
                }
                return true;
            }
        });

        web.addJavascriptInterface(new Bridge(), "AndroidBridge");
        tts = new TextToSpeech(this, status -> { });

        updater = new Updater(this);
        readShared(getIntent());
        if (savedInstanceState != null) web.restoreState(savedInstanceState);
        else {
            web.loadUrl(START_URL);
            if (updater.auto()) web.postDelayed(() -> updater.check(false), 2500);
        }
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        if (readShared(intent)) web.evaluateJavascript("window.onSharedImport&&window.onSharedImport()", null);
    }

    /** Reads text shared to the app ("Share" or "Open with"). Files are read whole, so nothing gets cut off. */
    @SuppressWarnings("deprecation")
    private boolean readShared(Intent intent) {
        if (intent == null) return false;
        String a = intent.getAction();
        if (!Intent.ACTION_SEND.equals(a) && !Intent.ACTION_VIEW.equals(a)) return false;
        try {
            Uri uri = Intent.ACTION_VIEW.equals(a) ? intent.getData() : intent.getParcelableExtra(Intent.EXTRA_STREAM);
            String text = null;
            if (uri != null) {
                try (InputStream in = getContentResolver().openInputStream(uri)) {
                    if (in != null) {
                        ByteArrayOutputStream out = new ByteArrayOutputStream();
                        byte[] buf = new byte[65536];
                        int n;
                        while ((n = in.read(buf)) > 0) out.write(buf, 0, n);
                        text = new String(out.toByteArray(), StandardCharsets.UTF_8);
                    }
                }
            }
            if (text == null) {
                CharSequence t = intent.getCharSequenceExtra(Intent.EXTRA_TEXT);
                if (t != null) text = t.toString();
            }
            intent.setAction(null);
            if (text == null || text.trim().isEmpty()) return false;
            sharedText = text;
            return true;
        } catch (Exception e) {
            Toast.makeText(this, "Could not read that: " + e.getMessage(), Toast.LENGTH_LONG).show();
            return false;
        }
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        if (requestCode == FILE_REQ && fileCallback != null) {
            fileCallback.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(resultCode, data));
            fileCallback = null;
            return;
        }
        super.onActivityResult(requestCode, resultCode, data);
    }

    @Override
    public void onRequestPermissionsResult(int requestCode, String[] permissions, int[] results) {
        if (requestCode == CAM_REQ && pendingCam != null) {
            if (results.length > 0 && results[0] == PackageManager.PERMISSION_GRANTED)
                pendingCam.grant(new String[]{PermissionRequest.RESOURCE_VIDEO_CAPTURE});
            else pendingCam.deny();
            pendingCam = null;
            return;
        }
        super.onRequestPermissionsResult(requestCode, permissions, results);
    }

    @Override
    protected void onSaveInstanceState(Bundle outState) {
        super.onSaveInstanceState(outState);
        web.saveState(outState);
    }

    @Override
    @SuppressWarnings("deprecation")
    public void onBackPressed() {
        web.evaluateJavascript("(window.onAndroidBack&&window.onAndroidBack())?'1':'0'", v -> {
            if (v == null || !v.contains("1")) finish();
        });
    }

    /** Drops a half-written video. */
    private void closeVid() {
        try { if (vidOut != null) vidOut.close(); } catch (Exception ignored) { }
        vidOut = null;
        if (Build.VERSION.SDK_INT >= 29 && vidUri != null) {
            try { getContentResolver().delete(vidUri, null, null); } catch (Exception ignored) { }
        }
        vidUri = null;
    }

    @Override
    protected void onDestroy() {
        if (updater != null) updater.release();
        if (tts != null) tts.shutdown();
        if (web != null) web.destroy();
        super.onDestroy();
    }

    /** Small set of phone features the web app can use (window.AndroidBridge). */
    private class Bridge {
        /** Returns text shared to the app (once), or an empty string. */
        @JavascriptInterface
        public String takeShared() { String t = sharedText; sharedText = null; return t == null ? "" : t; }

        @JavascriptInterface
        public void checkUpdate() { runOnUiThread(() -> updater.check(true)); }

        @JavascriptInterface
        public boolean getAutoUpdate() { return updater.auto(); }

        @JavascriptInterface
        public void setAutoUpdate(boolean on) { updater.setAuto(on); }

        @JavascriptInterface
        public String build() { return String.valueOf(updater.installedBuild()); }

        @JavascriptInterface
        public String versionName() {
            try { return getPackageManager().getPackageInfo(getPackageName(), 0).versionName; } catch (Exception e) { return ""; }
        }

        @JavascriptInterface
        public void copy(String text) {
            runOnUiThread(() -> {
                ClipboardManager cm = (ClipboardManager) getSystemService(CLIPBOARD_SERVICE);
                if (cm != null) cm.setPrimaryClip(ClipData.newPlainText("CubeTime", text));
            });
        }

        @JavascriptInterface
        public void share(String text) {
            runOnUiThread(() -> {
                Intent i = new Intent(Intent.ACTION_SEND);
                i.setType("text/plain");
                i.putExtra(Intent.EXTRA_TEXT, text);
                startActivity(Intent.createChooser(i, "Share"));
            });
        }

        @JavascriptInterface
        @SuppressWarnings("deprecation")
        public void vibrate(int ms) {
            Vibrator v = (Vibrator) getSystemService(VIBRATOR_SERVICE);
            if (v == null) return;
            if (Build.VERSION.SDK_INT >= 26) v.vibrate(VibrationEffect.createOneShot(Math.max(1, ms), VibrationEffect.DEFAULT_AMPLITUDE));
            else v.vibrate(ms);
        }

        @JavascriptInterface
        public void speak(String text) {
            if (tts != null) tts.speak(text, TextToSpeech.QUEUE_FLUSH, null, "cubeline");
        }

        @JavascriptInterface
        public void keepAwake(boolean on) {
            runOnUiThread(() -> {
                if (on) getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            });
        }

        @JavascriptInterface
        @SuppressWarnings("deprecation")
        public void setDark(boolean dark, String color) {
            runOnUiThread(() -> {
                int c;
                try { c = Color.parseColor(color); } catch (Exception e) { c = dark ? Color.BLACK : Color.WHITE; }
                getWindow().setStatusBarColor(c);
                getWindow().setNavigationBarColor(c);
                // Android 9+ draws a thin divider above the navigation buttons; give it the same colour so no line shows
                if (Build.VERSION.SDK_INT >= 28) getWindow().setNavigationBarDividerColor(c);
                if (Build.VERSION.SDK_INT >= 29) getWindow().setNavigationBarContrastEnforced(false);
                web.setBackgroundColor(c);
                View d = getWindow().getDecorView();
                int f = d.getSystemUiVisibility();
                f = dark ? (f & ~View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR) : (f | View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR);
                if (Build.VERSION.SDK_INT >= 26) {
                    f = dark ? (f & ~View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR) : (f | View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR);
                }
                d.setSystemUiVisibility(f);
            });
        }

        /** Starts saving a video to Movies/CubeTime; the bytes follow in base64 parts (fileAppend), then fileEnd. */
        @JavascriptInterface
        public boolean fileBegin(String name, String mime) {
            try {
                closeVid();
                if (Build.VERSION.SDK_INT >= 29) {
                    ContentValues v = new ContentValues();
                    v.put(MediaStore.MediaColumns.DISPLAY_NAME, name);
                    v.put(MediaStore.MediaColumns.MIME_TYPE, mime);
                    v.put(MediaStore.MediaColumns.RELATIVE_PATH, Environment.DIRECTORY_MOVIES + "/CubeTime");
                    v.put(MediaStore.MediaColumns.IS_PENDING, 1);
                    vidUri = getContentResolver().insert(MediaStore.Video.Media.EXTERNAL_CONTENT_URI, v);
                    if (vidUri == null) return false;
                    vidOut = getContentResolver().openOutputStream(vidUri);
                } else {
                    File dir = getExternalFilesDir(Environment.DIRECTORY_MOVIES);
                    if (dir == null) return false;
                    vidUri = null;
                    vidOut = new FileOutputStream(new File(dir, name));
                }
                return vidOut != null;
            } catch (Exception e) {
                toastErr(e);
                return false;
            }
        }

        @JavascriptInterface
        public boolean fileAppend(String b64) {
            try {
                if (vidOut == null) return false;
                vidOut.write(Base64.decode(b64, Base64.DEFAULT));
                return true;
            } catch (Exception e) {
                toastErr(e);
                closeVid();
                return false;
            }
        }

        @JavascriptInterface
        public boolean fileEnd() {
            try {
                if (vidOut == null) return false;
                vidOut.close();
                vidOut = null;
                if (Build.VERSION.SDK_INT >= 29 && vidUri != null) {
                    ContentValues v = new ContentValues();
                    v.put(MediaStore.MediaColumns.IS_PENDING, 0);
                    getContentResolver().update(vidUri, v, null, null);
                }
                vidUri = null;
                return true;
            } catch (Exception e) {
                toastErr(e);
                return false;
            }
        }

        private void toastErr(Exception e) {
            runOnUiThread(() -> Toast.makeText(MainActivity.this, "Could not save: " + e.getMessage(), Toast.LENGTH_LONG).show());
        }

        /** Saves a text file to Downloads. Returns true when it worked. */
        @JavascriptInterface
        public boolean saveFile(String name, String text) {
            try {
                byte[] bytes = text.getBytes(StandardCharsets.UTF_8);
                String mime = name.endsWith(".json") ? "application/json" : "text/plain";
                if (Build.VERSION.SDK_INT >= 29) {
                    ContentValues v = new ContentValues();
                    v.put(MediaStore.MediaColumns.DISPLAY_NAME, name);
                    v.put(MediaStore.MediaColumns.MIME_TYPE, mime);
                    v.put(MediaStore.MediaColumns.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS);
                    Uri uri = getContentResolver().insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, v);
                    if (uri == null) return false;
                    try (OutputStream os = getContentResolver().openOutputStream(uri)) {
                        if (os == null) return false;
                        os.write(bytes);
                    }
                } else {
                    File dir = getExternalFilesDir(Environment.DIRECTORY_DOWNLOADS);
                    if (dir == null) return false;
                    try (FileOutputStream os = new FileOutputStream(new File(dir, name))) {
                        os.write(bytes);
                    }
                }
                return true;
            } catch (Exception e) {
                runOnUiThread(() -> Toast.makeText(MainActivity.this, "Could not save: " + e.getMessage(), Toast.LENGTH_LONG).show());
                return false;
            }
        }
    }
}
