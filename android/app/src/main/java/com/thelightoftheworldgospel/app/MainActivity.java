package com.thelightoftheworldgospel.app;

import android.net.Uri;
import android.os.Bundle;
import android.webkit.WebResourceRequest;
import android.webkit.WebView;
import com.getcapacitor.BridgeActivity;
import com.getcapacitor.BridgeWebViewClient;
import java.util.Locale;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        if (this.bridge != null) {
            this.bridge.setWebViewClient(new BridgeWebViewClient(this.bridge) {
                @Override
                public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                    Uri url = request.getUrl();
                    if (isBlockedExternalYouTubeNavigation(url, request.isForMainFrame())) {
                        return true;
                    }
                    return super.shouldOverrideUrlLoading(view, request);
                }

                @Deprecated
                @Override
                public boolean shouldOverrideUrlLoading(WebView view, String url) {
                    Uri parsed = Uri.parse(url);
                    if (isBlockedExternalYouTubeNavigation(parsed, true)) {
                        return true;
                    }
                    return super.shouldOverrideUrlLoading(view, url);
                }
            });
        }
    }

    /**
     * Prevents un-gated child navigation to external YouTube pages or the YouTube app
     * from inside the WebView while still allowing privacy-enhanced embeds in subframes.
     * Explicit external links remain available behind the in-app math Parental Gate via
     * Capacitor Browser / system intent.
     */
    private boolean isBlockedExternalYouTubeNavigation(Uri url, boolean isMainFrame) {
        if (url == null) {
            return false;
        }

        String scheme = url.getScheme() != null ? url.getScheme().toLowerCase(Locale.US) : "";
        if ("vnd.youtube".equals(scheme) || "vnd.youtube.launch".equals(scheme)) {
            return true;
        }

        String host = url.getHost() != null ? url.getHost().toLowerCase(Locale.US) : "";
        String path = url.getPath() != null ? url.getPath().toLowerCase(Locale.US) : "";

        boolean isYouTubeHost = host.equals("youtube.com")
            || host.endsWith(".youtube.com")
            || host.equals("youtu.be")
            || host.equals("youtube-nocookie.com")
            || host.endsWith(".youtube-nocookie.com");

        if (!isYouTubeHost) {
            return false;
        }

        boolean isPrivacyEnhancedEmbed =
            (host.equals("youtube-nocookie.com") || host.endsWith(".youtube-nocookie.com"))
                && path.startsWith("/embed/");

        if (!isMainFrame && isPrivacyEnhancedEmbed) {
            return false;
        }

        return true;
    }
}
