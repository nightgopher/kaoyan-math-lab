package cn.yanyuan.study

import android.annotation.SuppressLint
import android.app.AlertDialog
import android.content.ActivityNotFoundException
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.webkit.*
import android.widget.Toast
import java.io.ByteArrayInputStream
import java.io.IOException

const val origin = "https://appassets.androidplatform.net"
private fun Uri.local() = scheme == "https" && authority == "appassets.androidplatform.net"
private val lessonId = Regex("[a-z0-9-]+/[a-z0-9-]+/[a-z0-9-]+")

fun sourceFor(url: String, title: String?): Source {
    val uri = Uri.parse(url)
    if (!uri.local()) return Source()
    val parts = uri.pathSegments
    val lesson = when (parts.firstOrNull()) {
        "lesson" -> parts.drop(1).joinToString("/")
        "capture" -> uri.getQueryParameter("lesson").orEmpty()
        else -> ""
    }.takeIf { it.matches(lessonId) }.orEmpty()
    val topic = when (parts.firstOrNull()) {
        "lesson" -> parts.getOrNull(1)
        "course" -> parts.getOrNull(1)
        "english", "politics" -> parts.first()
        "capture" -> uri.getQueryParameter("course")
        "practice" -> uri.getQueryParameter("scope")
        else -> null
    }.takeIf { it in subjects }.orEmpty()
    val name = when (parts.firstOrNull()) {
        "lesson" -> title?.substringBefore(" · ")
        "capture" -> uri.getQueryParameter("name")
        else -> null
    }
    return Source(topic, name.orEmpty().take(72), lesson)
}

private val mime = mapOf(
    "html" to "text/html", "js" to "application/javascript", "mjs" to "application/javascript",
    "css" to "text/css", "json" to "application/json", "wasm" to "application/wasm",
    "woff2" to "font/woff2", "woff" to "font/woff", "ttf" to "font/ttf",
    "svg" to "image/svg+xml", "png" to "image/png", "webp" to "image/webp", "jpg" to "image/jpeg",
    "jpeg" to "image/jpeg", "webmanifest" to "application/manifest+json"
)

internal const val syncHost = "sync-study.hwj123hwj.asia"

private class OfflineClient(
    context: Context,
    val changed: (String) -> Unit,
    val capture: (Source) -> Unit,
    val book: PhotoBook,
) : WebViewClient() {
    private val assets = context.assets
    private val directory = LessonStore(context).directory

    private fun missing() = WebResourceResponse("text/plain", "UTF-8", 404, "Not Found",
        emptyMap(), ByteArrayInputStream("找不到这份学习资料，请返回上一页".toByteArray()))

    override fun shouldInterceptRequest(view: WebView, request: WebResourceRequest): WebResourceResponse? {
        val uri = request.url
        if (!request.isForMainFrame && uri.scheme == "https" && uri.authority == syncHost &&
            uri.path?.startsWith("/v1/") == true && request.method in setOf("OPTIONS","GET","POST")) return null
        if (!uri.local() || request.method != "GET") return missing()
        val path = uri.path.orEmpty().removePrefix("/")
        if (path.startsWith('/') || path.split('/').any { it == ".." || it == "." } || '\\' in path || '\u0000' in path) return missing()
        val file = when {
            path.isEmpty() || path.endsWith('/') -> path + "index.html"
            '.' !in path.substringAfterLast('/') -> "$path/index.html"
            else -> path
        }
        return try {
            val type = mime[file.substringAfterLast('.')].orEmpty().ifEmpty { "application/octet-stream" }
            val encoding = if (type.startsWith("text/") || type.endsWith("javascript") || type.endsWith("json")) "UTF-8" else null
            val stream = if (directory == null) assets.open("www/$file") else directory.resolve(file).inputStream()
            WebResourceResponse(type, encoding, stream)
        } catch (_: IOException) { missing() }
    }

    override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean {
        val uri = request.url
        if (uri.local()) {
            if (uri.path == "/capture/") {
                if (request.isForMainFrame && request.hasGesture()) capture(sourceFor(uri.toString(), null))
                return true
            }
            return false
        }
        if (uri.scheme == "https" && request.isForMainFrame && request.hasGesture()) {
            try { view.context.startActivity(Intent(Intent.ACTION_VIEW, uri).addCategory(Intent.CATEGORY_BROWSABLE)) }
            catch (_: ActivityNotFoundException) { Toast.makeText(view.context, "没有可用的浏览器", Toast.LENGTH_SHORT).show() }
        }
        return true
    }
    override fun doUpdateVisitedHistory(view: WebView, url: String, isReload: Boolean) { changed(url) }
    private var port: WebMessagePort? = null
    override fun onPageStarted(view: WebView, url: String, favicon: android.graphics.Bitmap?) {
        port?.close()
        port = null
    }

    override fun onPageFinished(view: WebView, url: String) {
        changed(view.url ?: url)
        if (view.url != "$origin/sync/" || url != view.url || port != null) return
        val pair = view.createWebMessageChannel()
        val local = pair[0]
        port = local
        local.setWebMessageCallback(object: WebMessagePort.WebMessageCallback() {
            override fun onMessage(channel: WebMessagePort, message: WebMessage) {
                if (port !== local || view.url != "$origin/sync/") return
                book.photoRequest(message.data.orEmpty()) { reply ->
                    if (port === local && view.url == "$origin/sync/") runCatching { local.postMessage(WebMessage(reply)) }
                }
            }
        })
        view.postWebMessage(WebMessage("yanyuan-photos-v1", arrayOf(pair[1])), Uri.parse(origin))
    }
}

@SuppressLint("SetJavaScriptEnabled")
fun studyReader(context: Context, changed: (String) -> Unit, capture: (Source) -> Unit, book: PhotoBook, choose: (ValueCallback<Array<Uri>>) -> Unit): WebView {
    return WebView(context).apply {
        settings.apply {
            javaScriptEnabled = true
            domStorageEnabled = true
            allowFileAccess = false
            allowContentAccess = false
            mixedContentMode = WebSettings.MIXED_CONTENT_NEVER_ALLOW
            blockNetworkLoads = false
            cacheMode = WebSettings.LOAD_NO_CACHE
            setGeolocationEnabled(false)
            setSupportZoom(false)
        }
        webChromeClient = object : WebChromeClient() {
            override fun onShowFileChooser(view: WebView, callback: ValueCallback<Array<Uri>>, params: FileChooserParams): Boolean {
                if (view.url?.startsWith("$origin/") != true || "image/*" !in params.acceptTypes) return false
                choose(callback)
                return true
            }
            private fun dialog(text: String, result: JsResult, confirm: Boolean): Boolean {
                val builder = AlertDialog.Builder(context).setTitle("燕园自习室").setMessage(text)
                    .setPositiveButton("确认") { _, _ -> result.confirm() }
                    .setOnCancelListener { result.cancel() }
                if (confirm) builder.setNegativeButton("取消") { _, _ -> result.cancel() }
                builder.show()
                return true
            }
            override fun onJsConfirm(view: WebView, url: String, message: String, result: JsResult) =
                dialog(message, result, true)
            override fun onJsAlert(view: WebView, url: String, message: String, result: JsResult) =
                dialog(message, result, false)
        }
        webViewClient = OfflineClient(context, changed, capture, book)
        isVerticalScrollBarEnabled = false
    }
}
