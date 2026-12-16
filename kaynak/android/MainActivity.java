package dk.sefblood.echoes;

import android.app.Activity;
import android.os.Build;
import android.os.Bundle;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.view.InputDevice;
import android.view.KeyEvent;
import android.view.MotionEvent;
import android.view.View;
import android.view.Window;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.util.HashMap;

/** Echoes of Sjaelland: oyunu tam ekran WebView'da calistirir, oyun kolu tuslarini oyuna iletir. */
public class MainActivity extends Activity {
    private WebView web;
    private final HashMap<String, Boolean> held = new HashMap<>();
    private boolean backLong = false;

    public static class StUp implements Runnable {
        private final MainActivity m;
        public StUp(MainActivity a) { m = a; }
        public void run() { m.send("st", false); }
    }

    public static class Bridge {
        private final Activity act;
        public Bridge(Activity a) { act = a; }
        @JavascriptInterface public boolean isTV() {
            try { android.app.UiModeManager u = (android.app.UiModeManager) act.getSystemService(UI_MODE_SERVICE);
                return u != null && u.getCurrentModeType() == android.content.res.Configuration.UI_MODE_TYPE_TELEVISION; } catch (Exception e) { return false; }
        }
        @JavascriptInterface public void vibrate(int ms) {
            try {
                Vibrator v = (Vibrator) act.getSystemService(VIBRATOR_SERVICE);
                if (v == null) return;
                if (Build.VERSION.SDK_INT >= 26) v.vibrate(VibrationEffect.createOneShot(Math.max(10, Math.min(ms, 400)), VibrationEffect.DEFAULT_AMPLITUDE));
                else v.vibrate(Math.max(10, Math.min(ms, 400)));
            } catch (Exception e) { }
        }
    }

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        requestWindowFeature(Window.FEATURE_NO_TITLE);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON | WindowManager.LayoutParams.FLAG_FULLSCREEN);
        web = new WebView(this);
        web.setBackgroundColor(0xFF141B1B);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(true);
        s.setSupportZoom(false);
        s.setBuiltInZoomControls(false);
        web.setWebViewClient(new WebViewClient());
        web.setWebChromeClient(new WebChromeClient());
        web.addJavascriptInterface(new Bridge(this), "HHAndroid");
        web.setFocusable(true);
        web.setFocusableInTouchMode(true);
        setContentView(web);
        hideBars();
        if (b != null) web.restoreState(b); else web.loadUrl("file:///android_asset/index.html");
        web.requestFocus();
    }

    @Override protected void onSaveInstanceState(Bundle o) { super.onSaveInstanceState(o); web.saveState(o); }
    @Override protected void onResume() { super.onResume(); web.onResume(); hideBars(); }
    @Override protected void onPause() { web.onPause(); super.onPause(); }
    @Override public void onWindowFocusChanged(boolean f) { super.onWindowFocusChanged(f); if (f) hideBars(); }

    @SuppressWarnings("deprecation")
    private void hideBars() {
        web.setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN
            | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_STABLE
            | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN);
    }

    /* oyun kolu / klavye tusu -> oyundaki tus */
    private String map(int code) {
        switch (code) {
            case KeyEvent.KEYCODE_BUTTON_A: case KeyEvent.KEYCODE_ENTER: case KeyEvent.KEYCODE_DPAD_CENTER: return "a";
            case KeyEvent.KEYCODE_BUTTON_B: case KeyEvent.KEYCODE_PROG_RED: case KeyEvent.KEYCODE_MEDIA_REWIND: return "b";
            case KeyEvent.KEYCODE_BUTTON_X: case KeyEvent.KEYCODE_PROG_BLUE: case KeyEvent.KEYCODE_MEDIA_FAST_FORWARD: return "x";
            case KeyEvent.KEYCODE_BUTTON_Y: case KeyEvent.KEYCODE_PROG_GREEN: case KeyEvent.KEYCODE_CHANNEL_UP: return "y";
            case KeyEvent.KEYCODE_BUTTON_START: case KeyEvent.KEYCODE_MENU: case KeyEvent.KEYCODE_MEDIA_PLAY_PAUSE: case KeyEvent.KEYCODE_MEDIA_PLAY: return "st";
            case KeyEvent.KEYCODE_BUTTON_SELECT: case KeyEvent.KEYCODE_INFO: case KeyEvent.KEYCODE_GUIDE: case KeyEvent.KEYCODE_PROG_YELLOW: case KeyEvent.KEYCODE_CHANNEL_DOWN: return "se";
            case KeyEvent.KEYCODE_BUTTON_L1: case KeyEvent.KEYCODE_MEDIA_PREVIOUS: return "q";
            case KeyEvent.KEYCODE_BUTTON_R1: case KeyEvent.KEYCODE_MEDIA_NEXT: return "e";
            case KeyEvent.KEYCODE_DPAD_UP: return "u";
            case KeyEvent.KEYCODE_DPAD_DOWN: return "d";
            case KeyEvent.KEYCODE_DPAD_LEFT: return "l";
            case KeyEvent.KEYCODE_DPAD_RIGHT: return "r";
        }
        return null;
    }

    private boolean isPad(android.view.InputEvent e) {
        int src = e.getSource();
        return (src & InputDevice.SOURCE_GAMEPAD) == InputDevice.SOURCE_GAMEPAD
            || (src & InputDevice.SOURCE_JOYSTICK) == InputDevice.SOURCE_JOYSTICK
            || (src & InputDevice.SOURCE_DPAD) == InputDevice.SOURCE_DPAD;
    }

    void send(String k, boolean down) {
        Boolean was = held.get(k);
        if (was != null && was == down) return;
        held.put(k, down);
        web.evaluateJavascript("window.HHpad&&HHpad." + (down ? "kd" : "ku") + "('" + k + "')", null);
    }

    @Override public boolean dispatchKeyEvent(KeyEvent e) {
        int c = e.getKeyCode();
        if (c == KeyEvent.KEYCODE_BACK) {
            // geri tusu oyundan cikmasin: B gibi davranir
            // TV kumandasi: kisa basis = B, uzun basis = START (duraklat menusu)
            if (e.getAction() == KeyEvent.ACTION_DOWN && e.getRepeatCount() == 0) { backLong = false; send("b", true); }
            if (e.getAction() == KeyEvent.ACTION_DOWN && e.getRepeatCount() == 8 && !backLong) { backLong = true; send("b", false); send("st", true); web.postDelayed(new StUp(this), 90); }
            if (e.getAction() == KeyEvent.ACTION_UP) send("b", false);
            return true;
        }
        if (isPad(e)) {
            String k = map(c);
            if (k != null) {
                if (e.getAction() == KeyEvent.ACTION_DOWN && e.getRepeatCount() == 0) send(k, true);
                else if (e.getAction() == KeyEvent.ACTION_UP) send(k, false);
                return true;
            }
        }
        return super.dispatchKeyEvent(e);
    }

    /* analog cubuk ve HAT (bazi kollarda yon tuslari) */
    @Override public boolean dispatchGenericMotionEvent(MotionEvent e) {
        if ((e.getSource() & InputDevice.SOURCE_JOYSTICK) == InputDevice.SOURCE_JOYSTICK && e.getAction() == MotionEvent.ACTION_MOVE) {
            float x = e.getAxisValue(MotionEvent.AXIS_X), y = e.getAxisValue(MotionEvent.AXIS_Y);
            float hx = e.getAxisValue(MotionEvent.AXIS_HAT_X), hy = e.getAxisValue(MotionEvent.AXIS_HAT_Y);
            float d = 0.45f;
            send("l", x < -d || hx < -0.5f);
            send("r", x > d || hx > 0.5f);
            send("u", y < -d || hy < -0.5f);
            send("d", y > d || hy > 0.5f);
            return true;
        }
        return super.dispatchGenericMotionEvent(e);
    }
}
