package cn.yanyuan.study

import android.content.Context
import android.content.pm.PackageInfo
import android.content.pm.PackageManager
import androidx.core.content.FileProvider
import android.content.Intent
import java.io.ByteArrayInputStream
import java.io.File
import java.io.IOException
import java.io.InputStream
import java.net.HttpURLConnection
import java.net.URL
import java.security.cert.CertificateFactory
import java.util.Base64
import kotlinx.coroutines.currentCoroutineContext
import kotlinx.coroutines.ensureActive
import org.json.JSONObject

private const val repository = "https://github.com/nightgopher/kaoyan-math-lab/releases"
private const val mirror = "https://math.hwj123hwj.asia/updates"
private val hosts = setOf("github.com", "release-assets.githubusercontent.com", "objects.githubusercontent.com",
    "github-releases.githubusercontent.com", "math.hwj123hwj.asia")

// 只在连接失败时切换源。清单或文件校验失败则终止本轮。
internal fun <T> fromSources(urls: List<String>, fetch: (String) -> T): T {
    var error: IOException? = null
    for (url in urls) {
        try { return fetch(url) }
        catch (e: IOException) { error = e }
    }
    throw error ?: IOException()
}

private fun <T> readUrl(address: String, block: (InputStream) -> T): T {
    var url = URL(address)
    repeat(5) {
        require(url.protocol == "https" && url.host in hosts && url.userInfo == null && url.port in listOf(-1, 443))
        val conn = url.openConnection() as HttpURLConnection
        try {
            conn.connectTimeout = 8500
            conn.readTimeout = 15000
            conn.instanceFollowRedirects = false
            conn.useCaches = false
            conn.setRequestProperty("Accept-Encoding", "identity")
            conn.setRequestProperty("User-Agent", "YanyuanStudy-Android")
            when (conn.responseCode) {
                200 -> return conn.inputStream.use(block)
                301, 302, 303, 307, 308 -> url = URL(url, conn.getHeaderField("Location") ?: throw IOException())
                else -> throw IOException()
            }
        } finally {
            conn.disconnect()
        }
    }
    throw IOException()
}

private fun PackageInfo.signer(): ByteArray =
    requireNotNull(signingInfo?.apkContentsSigners?.singleOrNull()).toByteArray()

@Suppress("DEPRECATION")
internal class UpdateClient(private val context: Context) {
    private val manager = context.packageManager
    private val installed by lazy {
        manager.getPackageInfo(context.packageName, PackageManager.GET_SIGNING_CERTIFICATES)
    }

    fun latest(): Release {
        val raw = fromSources(listOf("$repository/latest/download/update.json", "$mirror/update.json")) { url ->
            readUrl(url) { stream ->
                val bytes = ByteArray(16 * 1024)
                var size = 0
                while (size < bytes.size) {
                    val n = stream.read(bytes, size, bytes.size - size)
                    if (n < 0) break
                    size += n
                }
                require(size in 1 until bytes.size)
                String(bytes, 0, size, Charsets.UTF_8)
            }
        }
        val release = parse(raw)
        context.getSharedPreferences("updates", Context.MODE_PRIVATE).edit().putString("last-release", raw).apply()
        return release
    }

    fun parse(raw: String): Release {
        val envelope = JSONObject(raw)
        val data = Base64.getDecoder().decode(envelope.getString("payload"))
        val signature = Base64.getDecoder().decode(envelope.getString("signature"))
        val cert = CertificateFactory.getInstance("X.509").generateCertificate(ByteArrayInputStream(installed.signer()))
        verifyPayload(data, signature, cert.publicKey)
        val body = JSONObject(data.toString(Charsets.UTF_8))
        require(body.getInt("schema") == 1 && body.getString("package") == context.packageName)
        fun asset(id: String) = body.getJSONObject(id).run {
            Asset(getString("name"), getLong("size"), getString("sha256"))
        }
        return Release(body.getString("tag"), body.getString("version"), body.getInt("code"),
            body.getInt("revision"), body.getInt("minCode"), body.getString("notes"), asset("app"), asset("content"))
    }

    suspend fun download(release: Release, asset: Asset, onProgress: (Int) -> Unit): File {
        val job = currentCoroutineContext()
        val temp = File.createTempFile("update-", ".tmp", context.cacheDir)
        val urls = listOf("$repository/download/${release.tag}/${asset.name}", "$mirror/${asset.name}")
        try {
            fromSources(urls) { url ->
                job.ensureActive()
                readUrl(url) { input ->
                    temp.outputStream().buffered().use { out ->
                        copyVerified(input, out, asset) { percent ->
                            job.ensureActive()
                            onProgress(percent)
                        }
                    }
                }
            }
            job.ensureActive()
            return temp
        } catch (e: Exception) {
            temp.delete()
            throw e
        }
    }

    private val installer get() = context.cacheDir.resolve("installer/update.apk")

    fun prepareApk(file: File, release: Release) {
        val apk = installer
        apk.parentFile!!.mkdirs()
        check(file.renameTo(apk))
        try {
            val info = requireNotNull(manager.getPackageArchiveInfo(apk.path, PackageManager.GET_SIGNING_CERTIFICATES))
            require(info.packageName == context.packageName && info.longVersionCode == release.code.toLong())
            require(info.versionName == release.version && info.longVersionCode > installed.longVersionCode)
            require(info.signer().contentEquals(installed.signer()))
        } catch (e: Exception) {
            apk.delete()
            throw e
        }
    }

    fun installIntent(): Intent {
        val apk = installer
        check(apk.isFile)
        val uri = FileProvider.getUriForFile(context, context.packageName + ".capture", apk)
        return Intent(Intent.ACTION_VIEW)
            .setDataAndType(uri, "application/vnd.android.package-archive")
            .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
    }
}
