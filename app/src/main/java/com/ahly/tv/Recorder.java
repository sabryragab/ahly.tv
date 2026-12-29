package com.ahly.tv;

import android.content.Context;
import android.net.Uri;
import android.os.Environment;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;

/** Saves a live MPEG-TS channel to the TV's storage (or a USB drive) while the app is running. */
final class Recorder {
    private static final long MIN_FREE = 500L * 1024 * 1024;
    private static volatile Job job;
    private static volatile String lastError = "";

    private static final class Job {
        String name; long started; volatile long bytes; volatile boolean stop;
    }

    /** the app's folder on a removable drive, or null when there is none */
    static File usbDir(Context c) {
        File[] all = c.getExternalFilesDirs(null);
        for (File d : all) {
            if (d == null) continue;
            try { if (Environment.isExternalStorageRemovable(d)) return d; } catch (Exception ignored) { }
        }
        return null;
    }

    private static File dir(File base) {
        File d = new File(base, "recordings");
        if (!d.exists()) d.mkdirs();
        return d;
    }

    private static File[] dirs(Context c) {
        File own = c.getExternalFilesDir(null);
        if (own == null) own = c.getFilesDir();
        File usb = usbDir(c);
        return usb == null ? new File[]{dir(own)} : new File[]{dir(usb), dir(own)};
    }

    static synchronized String start(Context c, String name, String url, int minutes) {
        if (job != null) return "فيه تسجيل شغال بالفعل";
        if (url == null || !url.startsWith("http")) return "الرابط ده مش بيتسجل";
        // Xtream panels serve every live channel as a plain transport stream too
        final String u = url.matches("(?i).*/live/.+\\.m3u8$") ? url.substring(0, url.length() - 5) + ".ts" : url;
        if (u.toLowerCase(Locale.ROOT).contains(".m3u8")) return "القناة دي مش بتتسجل (بث متقطع)";
        final File folder = dirs(c)[0];
        if (folder.getUsableSpace() < MIN_FREE) return "المساحة مش كفاية، وصّل فلاشة";
        final Job j = new Job();
        j.name = name == null ? "تسجيل" : name;
        j.started = System.currentTimeMillis();
        String safe = j.name.replaceAll("[\\\\/:*?\"<>|#%]", " ").trim();
        if (safe.length() > 40) safe = safe.substring(0, 40);
        final File out = new File(folder, new SimpleDateFormat("yyyyMMdd-HHmm", Locale.US).format(new Date()) + " " + safe + ".ts");
        final long until = j.started + Math.max(1, Math.min(minutes, 240)) * 60000L;
        job = j;
        lastError = "";
        Thread t = new Thread(() -> run(j, u, out, until), "recorder");
        t.setDaemon(true);
        t.start();
        return "";
    }

    private static void run(Job j, String url, File out, long until) {
        int failures = 0;
        try (OutputStream o = new FileOutputStream(out)) {
            byte[] buf = new byte[64 * 1024];
            while (!j.stop && System.currentTimeMillis() < until && failures < 5) {
                HttpURLConnection h = null;
                try {
                    h = open(url);
                    try (InputStream in = h.getInputStream()) {
                        int n;
                        boolean first = true;
                        while (!j.stop && System.currentTimeMillis() < until && (n = in.read(buf)) > 0) {
                            if (first && n > 6 && new String(buf, 0, 7, "US-ASCII").equals("#EXTM3U")) {
                                lastError = "القناة دي مش بتتسجل (بث متقطع)";
                                j.stop = true;
                                break;
                            }
                            first = false;
                            o.write(buf, 0, n);
                            j.bytes += n;
                            failures = 0;
                            if (out.getParentFile().getUsableSpace() < MIN_FREE / 2) { lastError = "المساحة خلصت"; j.stop = true; }
                        }
                    }
                    if (!j.stop && System.currentTimeMillis() < until) { failures++; Thread.sleep(2000); }
                } catch (Exception e) {
                    failures++;
                    lastError = "السيرفر قطع التسجيل";
                    Thread.sleep(3000);
                } finally {
                    if (h != null) h.disconnect();
                }
            }
        } catch (Exception e) {
            lastError = "مقدرتش أكتب على الذاكرة";
        }
        if (out.length() < 100 * 1024) out.delete();
        else lastError = "";
        job = null;
    }

    private static HttpURLConnection open(String url) throws Exception {
        String u = url;
        for (int i = 0; i < 5; i++) {
            HttpURLConnection h = (HttpURLConnection) new URL(u).openConnection();
            h.setRequestProperty("User-Agent", "VLC/3.0.20 LibVLC/3.0.20");
            h.setConnectTimeout(12000);
            h.setReadTimeout(15000);
            h.setInstanceFollowRedirects(false);
            int code = h.getResponseCode();
            if (code >= 300 && code < 400 && h.getHeaderField("Location") != null) {
                u = new URL(new URL(u), h.getHeaderField("Location")).toString();
                h.disconnect();
                continue;
            }
            if (code != 200) { h.disconnect(); throw new Exception("HTTP " + code); }
            return h;
        }
        throw new Exception("too many redirects");
    }

    static void stop() {
        Job j = job;
        if (j != null) j.stop = true;
    }

    static String status() {
        try {
            JSONObject o = new JSONObject();
            Job j = job;
            o.put("on", j != null);
            o.put("error", lastError);
            if (j != null) {
                o.put("name", j.name);
                o.put("sec", (System.currentTimeMillis() - j.started) / 1000);
                o.put("bytes", j.bytes);
            }
            return o.toString();
        } catch (Exception e) {
            return "{}";
        }
    }

    static String list(Context c) {
        JSONArray a = new JSONArray();
        SimpleDateFormat df = new SimpleDateFormat("d/M h:mm a", new Locale("ar"));
        for (File d : dirs(c)) {
            File[] files = d.listFiles();
            if (files == null) continue;
            for (File f : files) {
                if (!f.getName().endsWith(".ts")) continue;
                try {
                    String n = f.getName().substring(0, f.getName().length() - 3);
                    if (n.length() > 14 && n.charAt(8) == '-') n = n.substring(14);
                    JSONObject o = new JSONObject();
                    o.put("n", n);
                    o.put("u", Uri.fromFile(f).toString());
                    o.put("path", f.getAbsolutePath());
                    o.put("size", f.length());
                    o.put("date", df.format(new Date(f.lastModified())));
                    a.put(o);
                } catch (Exception ignored) { }
            }
        }
        return a.toString();
    }

    static void delete(Context c, String path) {
        File f = new File(path);
        for (File d : dirs(c)) if (d.equals(f.getParentFile())) { f.delete(); return; }
    }
}
