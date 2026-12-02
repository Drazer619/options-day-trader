package com.phyquest.app;

import android.app.Activity;
import android.content.Context;
import android.content.SharedPreferences;
import android.os.Bundle;
import android.view.Window;
import android.webkit.JavascriptInterface;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

/**
 * Thin native shell: shows the offline web app bundled in assets/www.
 * Progress is stored in SharedPreferences through a small JS bridge,
 * so it survives app updates and WebView cache clears.
 */
public class MainActivity extends Activity {
    private WebView webView;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        requestWindowFeature(Window.FEATURE_NO_TITLE);
        Window w = getWindow();
        w.setStatusBarColor(0xFF5B4BDB);

        webView = new WebView(this);
        WebSettings s = webView.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        webView.setWebViewClient(new WebViewClient());
        webView.addJavascriptInterface(new Store(getSharedPreferences("phyquest", Context.MODE_PRIVATE)), "AndroidStore");
        setContentView(webView);

        if (savedInstanceState != null) {
            webView.restoreState(savedInstanceState);
        } else {
            webView.loadUrl("file:///android_asset/www/index.html");
        }
    }

    @Override
    protected void onSaveInstanceState(Bundle outState) {
        super.onSaveInstanceState(outState);
        webView.saveState(outState);
    }

    @Override
    public void onBackPressed() {
        // Let the web app close dialogs / leave a lesson first.
        webView.evaluateJavascript("window.handleBack ? window.handleBack() : false", new BackCallback(this));
    }

    void reallyGoBack() {
        super.onBackPressed();
    }

    static class BackCallback implements android.webkit.ValueCallback<String> {
        private final MainActivity a;
        BackCallback(MainActivity a) { this.a = a; }
        @Override
        public void onReceiveValue(String value) {
            if (!"true".equals(value)) a.reallyGoBack();
        }
    }

    static class Store {
        private final SharedPreferences prefs;
        Store(SharedPreferences prefs) { this.prefs = prefs; }

        @JavascriptInterface
        public String load() { return prefs.getString("state", ""); }

        @JavascriptInterface
        public void save(String json) { prefs.edit().putString("state", json).apply(); }
    }
}
