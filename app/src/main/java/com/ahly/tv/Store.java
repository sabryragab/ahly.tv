package com.ahly.tv;

import android.content.Context;
import android.net.Uri;
import android.util.Base64;

import org.json.JSONArray;

import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.security.SecureRandom;
import java.text.SimpleDateFormat;
import java.util.Arrays;
import java.util.Date;
import java.util.Locale;

import javax.crypto.Cipher;
import javax.crypto.SecretKeyFactory;
import javax.crypto.spec.GCMParameterSpec;
import javax.crypto.spec.PBEKeySpec;
import javax.crypto.spec.SecretKeySpec;

/** Family photos and settings backups kept on the TV. */
final class Store {
    private static final String MAGIC = "AHLYBK1:";

    private static File photoDir(Context c) {
        File d = new File(c.getFilesDir(), "photos");
        if (!d.exists()) d.mkdirs();
        return d;
    }

    static String photos(Context c) {
        JSONArray a = new JSONArray();
        File[] files = photoDir(c).listFiles();
        if (files != null) {
            Arrays.sort(files);
            for (int i = files.length - 1; i >= 0; i--) a.put(Uri.fromFile(files[i]).toString());
        }
        return a.toString();
    }

    /** body is a data: URL made by the phone page */
    static boolean addPhoto(Context c, String dataUrl) {
        try {
            int at = dataUrl.indexOf(";base64,");
            if (!dataUrl.startsWith("data:image/") || at < 0) return false;
            File[] files = photoDir(c).listFiles();
            if (files != null && files.length >= 200) return false;
            byte[] b = Base64.decode(dataUrl.substring(at + 8), Base64.DEFAULT);
            File f = new File(photoDir(c), System.currentTimeMillis() + ".jpg");
            try (FileOutputStream o = new FileOutputStream(f)) { o.write(b); }
            return true;
        } catch (Exception e) {
            return false;
        }
    }

    static void deletePhoto(Context c, String url) {
        String p = Uri.parse(url).getPath();
        if (p == null) return;
        File f = new File(p);
        if (photoDir(c).equals(f.getParentFile())) f.delete();
    }

    private static File backupFile(Context c, boolean usb) {
        File base = usb ? Recorder.usbDir(c) : c.getExternalFilesDir(null);
        if (base == null) {
            if (usb) return null;
            base = c.getFilesDir();
        }
        return new File(base, "ahlytv-backup.txt");
    }

    static String saveBackup(Context c, String text, boolean usb) {
        File f = backupFile(c, usb);
        if (f == null) return "مفيش فلاشة متوصلة";
        try (FileOutputStream o = new FileOutputStream(f)) {
            o.write(text.getBytes(StandardCharsets.UTF_8));
            return "";
        } catch (Exception e) {
            return "مقدرتش أحفظ النسخة";
        }
    }

    static String loadBackup(Context c, boolean usb) {
        File f = backupFile(c, usb);
        if (f == null || !f.exists() || f.length() > 8 * 1024 * 1024) return "";
        try (InputStream in = new FileInputStream(f)) {
            byte[] b = new byte[(int) f.length()];
            int off = 0, n;
            while (off < b.length && (n = in.read(b, off, b.length - off)) > 0) off += n;
            return new String(b, 0, off, StandardCharsets.UTF_8);
        } catch (Exception e) {
            return "";
        }
    }

    static String backupAt(Context c, boolean usb) {
        File f = backupFile(c, usb);
        if (f == null || !f.exists()) return "";
        return new SimpleDateFormat("d/M h:mm a", new Locale("ar")).format(new Date(f.lastModified()));
    }

    private static SecretKeySpec key(String pass, byte[] salt) throws Exception {
        PBEKeySpec spec = new PBEKeySpec(pass.toCharArray(), salt, 60000, 256);
        return new SecretKeySpec(SecretKeyFactory.getInstance("PBKDF2WithHmacSHA1").generateSecret(spec).getEncoded(), "AES");
    }

    static String encrypt(String text, String pass) {
        try {
            SecureRandom r = new SecureRandom();
            byte[] salt = new byte[16], iv = new byte[12];
            r.nextBytes(salt);
            r.nextBytes(iv);
            Cipher c = Cipher.getInstance("AES/GCM/NoPadding");
            c.init(Cipher.ENCRYPT_MODE, key(pass, salt), new GCMParameterSpec(128, iv));
            byte[] enc = c.doFinal(text.getBytes(StandardCharsets.UTF_8));
            byte[] all = new byte[28 + enc.length];
            System.arraycopy(salt, 0, all, 0, 16);
            System.arraycopy(iv, 0, all, 16, 12);
            System.arraycopy(enc, 0, all, 28, enc.length);
            return MAGIC + Base64.encodeToString(all, Base64.NO_WRAP);
        } catch (Exception e) {
            return "";
        }
    }

    static String decrypt(String text, String pass) {
        try {
            byte[] all = Base64.decode(text.substring(MAGIC.length()), Base64.DEFAULT);
            Cipher c = Cipher.getInstance("AES/GCM/NoPadding");
            c.init(Cipher.DECRYPT_MODE, key(pass, Arrays.copyOfRange(all, 0, 16)), new GCMParameterSpec(128, Arrays.copyOfRange(all, 16, 28)));
            return new String(c.doFinal(all, 28, all.length - 28), StandardCharsets.UTF_8);
        } catch (Exception e) {
            return "";
        }
    }
}
