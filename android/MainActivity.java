package in.nanthish.kalvinext;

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
        "swayam.gov.in", "internship.aicte-india.org", "www.ncs.gov.in", "www.annauniv.edu",
        "www.bcmbcmw.tn.gov.in","www.bcw.tn.gov.in","www.tnpsc.gov.in","ssc.gov.in","upsc.gov.in",
        "nats.education.gov.in","www.apprenticeshipindia.gov.in","internshala.com","www.linkedin.com",
        "www.google.com","www.mongodb.com","stripe.com"};

    // Only the two reviewed public board endpoints are available to the local guide.
    private WebResourceResponse feed(String board) {
        java.net.HttpURLConnection connection = null;
        try {
            java.net.URL url = new java.net.URL("https://boards-api.greenhouse.io/v1/boards/" + board + "/jobs");
            connection = (java.net.HttpURLConnection)url.openConnection();
            connection.setInstanceFollowRedirects(false);
            connection.setConnectTimeout(6000);
            connection.setReadTimeout(9000);
            connection.setUseCaches(false);
            if (connection.getResponseCode() != 200) throw new IOException();
            java.io.ByteArrayOutputStream data = new java.io.ByteArrayOutputStream();
            try (java.io.InputStream stream = connection.getInputStream()) {
                byte[] buffer = new byte[16384];
                int n;
                while ((n=stream.read(buffer)) != -1) {
                    if (data.size()+n>6000000) throw new IOException();
                    data.write(buffer,0,n);
                }
            }
            return new WebResourceResponse("application/json","UTF-8",new java.io.ByteArrayInputStream(data.toByteArray()));
        } catch(IOException e) {
            return new WebResourceResponse("text/plain","UTF-8",503,"Unavailable",null,null);
        } finally { if (connection!=null) connection.disconnect(); }
    }

    public final class Share {
        @JavascriptInterface public void calendar(final String title, final long start) {
            runOnUiThread(new Runnable() {
                public void run(){
                    Intent event=new Intent(Intent.ACTION_INSERT, android.provider.CalendarContract.Events.CONTENT_URI);
                    event.putExtra(android.provider.CalendarContract.Events.TITLE, title);
                    event.putExtra(android.provider.CalendarContract.EXTRA_EVENT_BEGIN_TIME,start);
                    event.putExtra(android.provider.CalendarContract.EXTRA_EVENT_END_TIME,start+1800000L);
                    try { startActivity(event); }
                    catch(android.content.ActivityNotFoundException e){
                        Toast.makeText(MainActivity.this,"No calendar app installed",Toast.LENGTH_LONG).show();
                    }
                }
            });
        }
        @JavascriptInterface public void printResume() {
            runOnUiThread(new Runnable(){
                public void run(){
                    android.print.PrintManager manager = (android.print.PrintManager)getSystemService(PRINT_SERVICE);
                    if(manager==null){Toast.makeText(MainActivity.this,"Printing unavailable",Toast.LENGTH_SHORT).show();return;}
                    String name="KalviNext Resume";
                    manager.print(name,view.createPrintDocumentAdapter(name),new android.print.PrintAttributes.Builder()
                        .setMediaSize(android.print.PrintAttributes.MediaSize.ISO_A4).build());
                }
            });
        }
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
                    if (url.equals(ROOT+"feed/stripe")) return feed("stripe");
                    if (url.equals(ROOT+"feed/mongodb")) return feed("mongodb");
                    String file = req.getUrl().getLastPathSegment();
                    if (Arrays.asList("index.html","guide.js","guide.css","hills.svg","campus.svg","schools.js","colleges.js","openings.js","hub.js").contains(file)) {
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
