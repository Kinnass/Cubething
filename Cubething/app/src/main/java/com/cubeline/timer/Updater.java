package com.cubeline.timer;

import android.app.Activity;
import android.app.AlertDialog;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.SharedPreferences;
import android.content.pm.PackageInfo;
import android.content.pm.PackageInstaller;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import android.widget.Toast;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;

/**
 * Checks GitHub Releases for a newer build, downloads the APK and hands it to
 * Android's installer. Android always asks the person to confirm the install.
 */
public class Updater {
    static final String REPO = "Kinnass/Cubething";
    private static final String ACTION = "com.cubeline.timer.INSTALL_STATUS";
    private static boolean busy = false;

    private final Activity act;
    private final SharedPreferences prefs;

    Updater(Activity act) {
        this.act = act;
        this.prefs = act.getSharedPreferences("updates", Context.MODE_PRIVATE);
    }

    boolean auto() { return prefs.getBoolean("auto", true); }
    void setAuto(boolean on) { prefs.edit().putBoolean("auto", on).apply(); }

    long installedBuild() {
        try {
            PackageInfo pi = act.getPackageManager().getPackageInfo(act.getPackageName(), 0);
            return Build.VERSION.SDK_INT >= 28 ? pi.getLongVersionCode() : pi.versionCode;
        } catch (Exception e) { return 0; }
    }

    String verName() {
        try { return act.getPackageManager().getPackageInfo(act.getPackageName(), 0).versionName; } catch (Exception e) { return "build " + installedBuild(); }
    }

    /** manual = the person tapped "Check now": always answer, ignore "Later". */
    void check(final boolean manual) {
        if (busy) { if (manual) toast("Already checking…"); return; }
        busy = true;
        new Thread(() -> {
            try {
                String json = read("https://api.github.com/repos/" + REPO + "/releases/latest");
                JSONObject rel = new JSONObject(json);
                String tag = rel.optString("tag_name", "");
                long build = Long.parseLong(tag.replaceAll("\\D", "").isEmpty() ? "0" : tag.replaceAll("\\D", ""));
                String url = null;
                JSONArray assets = rel.optJSONArray("assets");
                for (int i = 0; assets != null && i < assets.length(); i++) {
                    JSONObject a = assets.getJSONObject(i);
                    if (a.optString("name").endsWith(".apk")) { url = a.optString("browser_download_url"); break; }
                }
                final long have = installedBuild();
                final String apk = url;
                final long b = build;
                act.runOnUiThread(() -> {
                    busy = false;
                    if (apk == null || b <= have) { if (manual) toast("You have the newest version (" + verName() + ")"); return; }
                    if (!manual && prefs.getLong("skip", -1) == b) return;
                    new AlertDialog.Builder(act)
                            .setTitle("Update available")
                            .setMessage("Version 1." + String.format("%03d", b) + " is out (you have " + verName() + "). Download and install it now? Your times are kept.")
                            .setPositiveButton("Update", (d, w) -> download(apk))
                            .setNegativeButton("Later", (d, w) -> prefs.edit().putLong("skip", b).apply())
                            .show();
                });
            } catch (Exception e) {
                act.runOnUiThread(() -> { busy = false; if (manual) toast("Could not check for updates: " + e.getMessage()); });
            }
        }).start();
    }

    private void download(final String url) {
        if (Build.VERSION.SDK_INT >= 26 && !act.getPackageManager().canRequestPackageInstalls()) {
            toast("Allow CubeTime to install apps, then tap Update again");
            try {
                act.startActivity(new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:" + act.getPackageName())));
            } catch (Exception ignored) { }
            prefs.edit().remove("skip").apply();
            return;
        }
        toast("Downloading update…");
        busy = true;
        new Thread(() -> {
            try {
                PackageInstaller pi = act.getPackageManager().getPackageInstaller();
                PackageInstaller.SessionParams sp = new PackageInstaller.SessionParams(PackageInstaller.SessionParams.MODE_FULL_INSTALL);
                sp.setAppPackageName(act.getPackageName());
                int id = pi.createSession(sp);
                try (PackageInstaller.Session s = pi.openSession(id)) {
                    HttpURLConnection c = open(url);
                    long len = c.getContentLengthLong();
                    try (InputStream in = c.getInputStream(); OutputStream out = s.openWrite("CubeTime.apk", 0, len)) {
                        byte[] buf = new byte[65536];
                        int n;
                        while ((n = in.read(buf)) > 0) out.write(buf, 0, n);
                        s.fsync(out);
                    }
                    Intent cb = new Intent(ACTION).setPackage(act.getPackageName());
                    int fl = PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 31 ? PendingIntent.FLAG_MUTABLE : 0);
                    PendingIntent p = PendingIntent.getBroadcast(act, id, cb, fl);
                    listen();
                    s.commit(p.getIntentSender());
                }
                act.runOnUiThread(() -> busy = false);
            } catch (Exception e) {
                act.runOnUiThread(() -> { busy = false; toast("Update failed: " + e.getMessage()); });
            }
        }).start();
    }

    private BroadcastReceiver rx;

    private void listen() {
        if (rx != null) return;
        rx = new BroadcastReceiver() {
            @Override
            public void onReceive(Context ctx, Intent it) {
                int st = it.getIntExtra(PackageInstaller.EXTRA_STATUS, PackageInstaller.STATUS_FAILURE);
                if (st == PackageInstaller.STATUS_PENDING_USER_ACTION) {
                    Intent confirm = it.getParcelableExtra(Intent.EXTRA_INTENT);
                    if (confirm != null) {
                        confirm.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                        try { act.startActivity(confirm); } catch (Exception e) { toast("Could not open the installer"); }
                    }
                } else if (st != PackageInstaller.STATUS_SUCCESS) {
                    String msg = it.getStringExtra(PackageInstaller.EXTRA_STATUS_MESSAGE);
                    if (st != PackageInstaller.STATUS_FAILURE_ABORTED) toast("Update not installed" + (msg != null ? ": " + msg : ""));
                }
            }
        };
        IntentFilter f = new IntentFilter(ACTION);
        if (Build.VERSION.SDK_INT >= 33) act.registerReceiver(rx, f, Context.RECEIVER_NOT_EXPORTED);
        else act.registerReceiver(rx, f);
    }

    void release() {
        if (rx != null) { try { act.unregisterReceiver(rx); } catch (Exception ignored) { } rx = null; }
    }

    private static HttpURLConnection open(String url) throws Exception {
        // follow redirects by hand (GitHub sends release files from another host)
        for (int i = 0; i < 6; i++) {
            HttpURLConnection c = (HttpURLConnection) new URL(url).openConnection();
            c.setInstanceFollowRedirects(false);
            c.setConnectTimeout(15000);
            c.setReadTimeout(30000);
            c.setRequestProperty("User-Agent", "CubeTime-Android");
            c.setRequestProperty("Accept", "application/vnd.github+json, application/octet-stream, */*");
            int code = c.getResponseCode();
            if (code >= 300 && code < 400) { url = c.getHeaderField("Location"); c.disconnect(); continue; }
            if (code != 200) throw new Exception("HTTP " + code);
            return c;
        }
        throw new Exception("too many redirects");
    }

    private static String read(String url) throws Exception {
        HttpURLConnection c = open(url);
        try (InputStream in = c.getInputStream()) {
            ByteArrayOutputStream o = new ByteArrayOutputStream();
            byte[] b = new byte[8192];
            int n;
            while ((n = in.read(b)) > 0) o.write(b, 0, n);
            return o.toString("UTF-8");
        }
    }

    private void toast(String t) { act.runOnUiThread(() -> Toast.makeText(act, t, Toast.LENGTH_LONG).show()); }
}
