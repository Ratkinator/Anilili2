package com.ratkinator.anilili;

import android.app.DownloadManager;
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
