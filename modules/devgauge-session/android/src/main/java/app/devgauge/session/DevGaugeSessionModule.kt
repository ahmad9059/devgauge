package app.devgauge.session

import android.content.Context
import android.graphics.Bitmap
import android.graphics.Color
import android.net.Uri
import android.os.Handler
import android.os.Looper
import android.util.Log
import android.view.View
import android.webkit.CookieManager
import android.webkit.JavascriptInterface
import android.webkit.WebResourceRequest
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.webkit.WebViewCompat
import androidx.webkit.WebViewFeature
import expo.modules.kotlin.Promise
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import java.util.Collections
import java.util.concurrent.ConcurrentHashMap

/**
 * Off-screen WebView used by the six-hour background refresh. It loads the
 * provider's own usage page with the app's persisted cookies, runs the same
 * bridge script the foreground session uses, and returns the raw bridge
 * messages for JavaScript to normalise.
 *
 * The WebView is never attached to a window (the app is backgrounded), so it is
 * measured and laid out manually. DOM text is still produced through the
 * bridge's innerText/textContent fallback.
 */
class DevGaugeSessionModule : Module() {
  private val sessions = ConcurrentHashMap<String, CaptureSession>()
  private val mainHandler = Handler(Looper.getMainLooper())

  override fun definition() = ModuleDefinition {
    Name("DevGaugeSession")

    AsyncFunction("capture") {
        id: String,
        url: String,
        hosts: List<String>,
        script: String,
        userAgent: String,
        promise: Promise,
      ->
      val context =
        appContext.reactContext ?: appContext.currentActivity?.applicationContext
      if (context == null) {
        promise.reject("E_NO_CONTEXT", "No Android context is available", null)
        return@AsyncFunction
      }
      mainHandler.post {
        if (sessions.containsKey(id)) {
          promise.reject(
            "E_DUPLICATE",
            "A capture with this id is already running",
            null,
          )
          return@post
        }
        val session =
          CaptureSession(
            id = id,
            url = url,
            allowedHosts = hosts,
            script = script,
            userAgent = userAgent,
            context = context,
            promise = promise,
          ) { finished -> sessions.remove(finished.id, finished) }
        sessions[id] = session
        session.start()
      }
    }

    AsyncFunction("cancel") { id: String ->
      mainHandler.post { sessions.remove(id)?.cancel() }
    }

    OnDestroy {
      mainHandler.post {
        sessions.values.forEach { it.cancel() }
        sessions.clear()
      }
    }
  }
}

private class CaptureSession(
  val id: String,
  private val url: String,
  private val allowedHosts: List<String>,
  private val script: String,
  private val userAgent: String,
  private val context: Context,
  private val promise: Promise,
  private val onFinished: (CaptureSession) -> Unit,
) {
  private val handler = Handler(Looper.getMainLooper())
  private val messages = Collections.synchronizedList(mutableListOf<String>())
  private var webView: WebView? = null
  private var finished = false
  private var usageSeen = false
  private var pageFinished = false

  fun start() {
    Log.d(TAG, "start $id $url hosts=$allowedHosts")
    val view = WebView(context)
    webView = view
    CookieManager.getInstance().setAcceptCookie(true)
    CookieManager.getInstance().setAcceptThirdPartyCookies(view, true)

    view.setBackgroundColor(Color.WHITE)
    view.settings.apply {
      javaScriptEnabled = true
      domStorageEnabled = true
      databaseEnabled = true
      javaScriptCanOpenWindowsAutomatically = false
      setSupportMultipleWindows(false)
      userAgentString = userAgent
      cacheMode = WebSettings.LOAD_DEFAULT
      mixedContentMode = WebSettings.MIXED_CONTENT_NEVER_ALLOW
      allowFileAccess = false
      allowContentAccess = false
    }
    view.addJavascriptInterface(Bridge(), "ReactNativeWebView")
    view.webViewClient =
      object : WebViewClient() {
        override fun shouldOverrideUrlLoading(
          view: WebView,
          request: WebResourceRequest,
        ): Boolean = !isAllowed(request.url)

        override fun onPageStarted(
          view: WebView,
          url: String?,
          favicon: Bitmap?,
        ) {
          super.onPageStarted(view, url, favicon)
          // The first URL may redirect to an identity provider; only the
          // provider's own hosts may be loaded.
          if (url != null && !isAllowed(Uri.parse(url))) {
            view.stopLoading()
            finish()
          }
        }

        override fun onPageFinished(view: WebView, url: String?) {
          super.onPageFinished(view, url)
          Log.d(TAG, "pageFinished $id $url")
          pageFinished = true
          // Fallback for Android versions without document-start scripting.
          view.evaluateJavascript(script, null)
          forceLayout(view)
          if (!usageSeen) scheduleFinish(FALLBACK_AFTER_PAGE_FINISH_MS)
        }
      }

    if (WebViewFeature.isFeatureSupported(WebViewFeature.DOCUMENT_START_SCRIPT)) {
      WebViewCompat.addDocumentStartJavaScript(view, script, setOf("*"))
    }

    forceLayout(view)
    view.loadUrl(url)
    handler.postDelayed({ finish() }, HARD_TIMEOUT_MS)
  }

  fun cancel() {
    if (finished) return
    finished = true
    handler.removeCallbacksAndMessages(null)
    onFinished(this)
    promise.resolve(emptyList<String>())
    destroy()
  }

  private inner class Bridge {
    @JavascriptInterface
    fun postMessage(message: String?) {
      if (message == null || finished) return
      if (message.length > MAX_MESSAGE_CHARS) return
      if (messages.size >= MAX_MESSAGES) return
      val kind = if (message.contains("\"type\":\"usage\"")) "usage" else "text"
      Log.d(TAG, "msg $id $kind len=${message.length}")
      messages.add(message)
      if (!usageSeen && message.contains("\"type\":\"usage\"")) {
        usageSeen = true
        handler.post { scheduleFinish(AFTER_USAGE_MS) }
      }
    }
  }

  private fun scheduleFinish(delayMs: Long) {
    if (finished) return
    handler.postDelayed({ finish() }, delayMs)
  }

  private fun finish() {
    if (finished) return
    finished = true
    handler.removeCallbacksAndMessages(null)
    val result = synchronized(messages) { ArrayList(messages) }
    Log.d(TAG, "finish $id messages=${result.size} usageSeen=$usageSeen")
    onFinished(this)
    promise.resolve(result)
    destroy()
  }

  private fun destroy() {
    val view = webView ?: return
    webView = null
    try {
      view.stopLoading()
      view.removeJavascriptInterface("ReactNativeWebView")
      view.webViewClient = WebViewClient()
      view.destroy()
    } catch (_: Throwable) {
      // Destroying a WebView that already crashed must not fail the task.
    }
  }

  private fun isAllowed(uri: Uri): Boolean {
    if (uri.scheme != "https") return false
    val host = uri.host?.lowercase() ?: return false
    return allowedHosts.any { allowed ->
      val entry = allowed.lowercase()
      host == entry || host.endsWith(".$entry")
    }
  }

  /** A detached WebView never gets a window frame, so lay it out explicitly. */
  private fun forceLayout(view: WebView) {
    val width = View.MeasureSpec.makeMeasureSpec(VIEWPORT_WIDTH, View.MeasureSpec.EXACTLY)
    val height =
      View.MeasureSpec.makeMeasureSpec(VIEWPORT_HEIGHT, View.MeasureSpec.EXACTLY)
    view.measure(width, height)
    view.layout(0, 0, VIEWPORT_WIDTH, VIEWPORT_HEIGHT)
  }

  companion object {
    private const val TAG = "DevGaugeSession"
    private const val HARD_TIMEOUT_MS = 30_000L
    private const val AFTER_USAGE_MS = 2_000L
    private const val FALLBACK_AFTER_PAGE_FINISH_MS = 18_000L
    private const val MAX_MESSAGE_CHARS = 260_000
    private const val MAX_MESSAGES = 120
    private const val VIEWPORT_WIDTH = 1080
    private const val VIEWPORT_HEIGHT = 1920
  }
}
