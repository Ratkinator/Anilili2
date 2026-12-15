package com.ratkinator.anilili;

import android.app.DownloadManager;
import android.content.pm.ActivityInfo;
import android.os.Build;
import android.view.View;
import android.view.Window;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.content.Context;
import android.net.Uri;
import android.os.Bundle;
import android.os.Environment;
import android.webkit.CookieManager;
import android.webkit.DownloadListener;
import android.webkit.JavascriptInterface;
import android.webkit.URLUtil;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.widget.Toast;
import com.getcapacitor.BridgeActivity;
import com.getcapacitor.BridgeWebViewClient;
import java.io.File;

public class MainActivity extends BridgeActivity {

    public class AndroidPlayerModeInterface {
        private int previousRequestedOrientation = ActivityInfo.SCREEN_ORIENTATION_UNSPECIFIED;
        private int previousSystemUiVisibility = 0;
        private boolean playerModeActive = false;

        @JavascriptInterface
        public void setPlayerMode(boolean enabled) {
            runOnUiThread(() -> {
                Window window = getWindow();
                View decor = window.getDecorView();

                if (enabled) {
                    if (!playerModeActive) {
                        previousRequestedOrientation = getRequestedOrientation();
                        previousSystemUiVisibility = decor.getSystemUiVisibility();
                        playerModeActive = true;
                    }

                    setRequestedOrientation(ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE);
                    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
                        WindowInsetsController controller = window.getInsetsController();
                        if (controller != null) {
                            controller.setSystemBarsBehavior(
                                WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
                            );
                            controller.hide(WindowInsets.Type.statusBars() | WindowInsets.Type.navigationBars());
                        }
                    } else {
                        decor.setSystemUiVisibility(
                            View.SYSTEM_UI_FLAG_FULLSCREEN
                            | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                            | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                            | View.SYSTEM_UI_FLAG_LAYOUT_STABLE
                            | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
                            | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                        );
                    }
                } else if (playerModeActive) {
                    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
                        WindowInsetsController controller = window.getInsetsController();
                        if (controller != null) controller.show(
                            WindowInsets.Type.statusBars() | WindowInsets.Type.navigationBars()
                        );
                    }
                    decor.setSystemUiVisibility(previousSystemUiVisibility);
                    setRequestedOrientation(previousRequestedOrientation);
                    playerModeActive = false;
                }
            });
        }
    }

    public class AndroidDownloaderInterface {
        Context mContext;

        AndroidDownloaderInterface(Context c) {
            mContext = c;
        }

        @JavascriptInterface
        public void download(String fileUrl, String fileName) {
            try {
                if (fileUrl == null || fileUrl.isEmpty()) return;

                // Ensure Animes lili folder exists inside Download directory
                File dir = new File(Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS), "Animes lili");
                if (!dir.exists()) {
                    dir.mkdirs();
                }

                DownloadManager.Request request = new DownloadManager.Request(Uri.parse(fileUrl));
                String safeName = (fileName != null && !fileName.isEmpty()) ? fileName : "anime_episode.mp4";
                if (!safeName.endsWith(".mp4") && !safeName.endsWith(".mkv")) {
                    safeName += ".mp4";
                }

                request.setTitle(safeName);
                request.setDescription("Saving episode to Download/Animes lili");
                request.setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED);
                request.setDestinationInExternalPublicDir(Environment.DIRECTORY_DOWNLOADS, "Animes lili/" + safeName);

                DownloadManager dm = (DownloadManager) mContext.getSystemService(Context.DOWNLOAD_SERVICE);
                if (dm != null) {
                    dm.enqueue(request);
                    Toast.makeText(mContext, "Saving to Download/Animes lili...", Toast.LENGTH_SHORT).show();
                }
            } catch (Exception e) {
                e.printStackTrace();
            }
        }
    }

    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        try {
            WebView webView = getBridge() != null ? getBridge().getWebView() : null;
            if (webView != null) {
                WebSettings settings = webView.getSettings();
                settings.setSupportMultipleWindows(false);
                settings.setJavaScriptCanOpenWindowsAutomatically(false);
                settings.setAllowFileAccess(true);
                settings.setDomStorageEnabled(true);

                // Add Javascript Interface for 1-click native downloading to Download/Animes lili
                webView.addJavascriptInterface(new AndroidDownloaderInterface(this), "AndroidDownloader");
                webView.addJavascriptInterface(new AndroidPlayerModeInterface(), "AndroidPlayerMode");

                // Download listener for any web view download requests
                webView.setDownloadListener(new DownloadListener() {
                    @Override
                    public void onDownloadStart(String url, String userAgent, String contentDisposition, String mimetype, long contentLength) {
                        try {
                            File dir = new File(Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS), "Animes lili");
                            if (!dir.exists()) {
                                dir.mkdirs();
                            }
                            String filename = URLUtil.guessFileName(url, contentDisposition, mimetype);
                            DownloadManager.Request request = new DownloadManager.Request(Uri.parse(url));
                            request.setMimeType(mimetype);
                            String cookies = CookieManager.getInstance().getCookie(url);
                            request.addRequestHeader("cookie", cookies);
                            request.addRequestHeader("User-Agent", userAgent);
                            request.setDescription("Downloading anime episode...");
                            request.setTitle(filename);
                            request.setDestinationInExternalPublicDir(Environment.DIRECTORY_DOWNLOADS, "Animes lili/" + filename);
                            request.setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED);
                            DownloadManager dm = (DownloadManager) getSystemService(DOWNLOAD_SERVICE);
                            if (dm != null) {
                                dm.enqueue(request);
                                Toast.makeText(getApplicationContext(), "Downloading to Download/Animes lili", Toast.LENGTH_SHORT).show();
                            }
                        } catch (Exception e) {
                            e.printStackTrace();
                        }
                    }
                });

                // Silently block popups and rogue ad / casino redirects
                webView.setWebViewClient(new BridgeWebViewClient(getBridge()) {
                    @Override
                    public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                        Uri uri = request.getUrl();
                        String host = uri.getHost();
                        if (host == null || host.equals("localhost") || 
                            host.contains("anixo.buzz") || host.contains("megavid.buzz") || 
                            host.contains("megaplay.buzz") || host.contains("anikotoapi.site") ||
                            host.contains("youtube.com") || host.contains("anilist.co") || host.contains("jwpcdn.com")) {
                            return false;
                        }
                        // Consumed: never launch external browser for ads or popups
                        return true;
                    }

                    @Override
                    public boolean shouldOverrideUrlLoading(WebView view, String url) {
                        Uri uri = Uri.parse(url);
                        String host = uri.getHost();
                        if (host == null || host.equals("localhost") || 
                            host.contains("anixo.buzz") || host.contains("megavid.buzz") || 
                            host.contains("megaplay.buzz") || host.contains("anikotoapi.site") ||
                            host.contains("youtube.com") || host.contains("anilist.co") || host.contains("jwpcdn.com")) {
                            return false;
                        }
                        return true;
                    }
                });
            }
        } catch (Exception e) {
            e.printStackTrace();
        }
    }
}
