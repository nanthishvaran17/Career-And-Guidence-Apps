package in.nanthish.trustpath;

import android.app.Activity;
import android.os.Bundle;
import android.content.Intent;
import android.webkit.*;
import android.widget.Toast;
import android.view.WindowInsets;
import java.io.IOException;
import java.util.Arrays;

public final class MainActivity extends Activity {
    private WebView view;
    private static final String ROOT = "https://guide.invalid/";
    private static final String[] HOSTS = {"scholarships.gov.in", "www.nirfindia.org",
        "swayam.gov.in", "internship.aicte-india.org", "www.ncs.gov.in"};

    public final class Share {
        @JavascriptInterface public void share(final String text) {
            runOnUiThread(new Runnable() {
                public void run() {
                    Intent send = new Intent(Intent.ACTION_SEND).setType("text/plain");
                    send.putExtra(Intent.EXTRA_TEXT, text);
                    startActivity(Intent.createChooser(send, "Share with"));
                }
            });
        }
    }

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        view = new WebView(this);
        view.setOnApplyWindowInsetsListener(new android.view.View.OnApplyWindowInsetsListener() { public WindowInsets onApplyWindowInsets(android.view.View v, WindowInsets insets) {
            if (android.os.Build.VERSION.SDK_INT >= 35) {
                android.graphics.Insets bars = insets.getInsets(WindowInsets.Type.systemBars()
                    | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                v.setPadding(bars.left,bars.top,bars.right,bars.bottom);
            }
            return insets; }
        });
        WebSettings settings = view.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        view.addJavascriptInterface(new Share(), "AndroidGuide");
        view.setWebChromeClient(new WebChromeClient());
        view.setWebViewClient(new WebViewClient(){
            @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest req) {
                String url = req.getUrl().toString();
                if (url.startsWith(ROOT)) {
                    String file = req.getUrl().getLastPathSegment();
                    if (Arrays.asList("index.html","guide.js","guide.css","hills.svg").contains(file)) {
                        String mime = file.endsWith(".js") ? "application/javascript" :
                            file.endsWith(".css") ? "text/css" : file.endsWith(".svg") ? "image/svg+xml" : "text/html";
                        try { return new WebResourceResponse(mime,"UTF-8",getAssets().open(file)); }
                        catch (IOException ignored) { }
                    }
                }
                return new WebResourceResponse("text/plain","UTF-8",null);
            }
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest req) {
                android.net.Uri u = req.getUrl();
                if (u.toString().startsWith(ROOT)) return false;
                if ("https".equals(u.getScheme()) && Arrays.asList(HOSTS).contains(u.getHost())) {
                    try { startActivity(new Intent(Intent.ACTION_VIEW,u)); }
                    catch (android.content.ActivityNotFoundException ex) {
                        Toast.makeText(MainActivity.this,"Install a browser to open this link",Toast.LENGTH_LONG).show();
                    }
                }
                return true;
            }
        });
        setContentView(view);
        if (state == null || view.restoreState(state)==null) view.loadUrl(ROOT+"index.html");
    }
    @Override protected void onSaveInstanceState(Bundle state) {
        super.onSaveInstanceState(state);
        view.saveState(state);
    }
    @Override public void onBackPressed() {
        if (view.canGoBack()) view.goBack();
        else super.onBackPressed();
    }
}
