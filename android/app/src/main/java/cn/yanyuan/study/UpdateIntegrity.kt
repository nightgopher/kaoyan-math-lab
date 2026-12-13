package cn.yanyuan.study

import java.io.File
import java.io.IOException
import java.io.InputStream
import java.io.OutputStream
import java.security.MessageDigest
import java.security.PublicKey
import java.security.Signature
import java.util.zip.ZipInputStream

internal const val MAX_APK = 80L * 1024 * 1024
internal const val MAX_LESSONS = 32L * 1024 * 1024
internal const val MAX_UNPACKED = 96L * 1024 * 1024
internal val requiredPages = setOf(
    "index.html", "plan/index.html", "practice/index.html", "daily/index.html",
    "sync/index.html", "english/index.html", "politics/index.html",
    "notes/index.html", "review/index.html", "courses/index.html", "math1/index.html", "pagefind/pagefind.js"
)

internal data class Asset(val name: String, val size: Long, val sha256: String) {
    init {
        require(name.matches(Regex("Yanyuan-[a-z0-9.-]+\\.(apk|zip)")))
        require(size in 1..(if (name.endsWith(".apk")) MAX_APK else MAX_LESSONS))
        require(sha256.matches(Regex("[0-9a-f]{64}")))
    }
}

internal data class Release(
    val tag: String, val version: String, val code: Int, val revision: Int, val minCode: Int,
    val notes: String, val app: Asset, val content: Asset
) {
    init {
        require(version.matches(Regex("[0-9]+\\.[0-9]+\\.[0-9]+")))
        require(revision > 0 && minCode in 1..code && notes.length <= 600)
        require(tag == "v$version" || tag == "content-$revision")
        require(app.name == "Yanyuan-$version.apk" && content.name == "Yanyuan-content-$revision.zip")
    }

    fun newerApp(installed: Int) = code > installed
    fun newerLessons(installed: Int, current: Int) = revision > current && installed >= minCode
}

internal fun verifyPayload(payload: ByteArray, signature: ByteArray, key: PublicKey) {
    val verifier = Signature.getInstance("SHA256withRSA")
    verifier.initVerify(key)
    verifier.update(payload)
    require(verifier.verify(signature)) { "发布签名无效" }
}

internal fun copyVerified(
    input: InputStream, output: OutputStream, asset: Asset, onProgress: (Int) -> Unit = {}
) {
    val digest = MessageDigest.getInstance("SHA-256")
    val buf = ByteArray(65536)
    var total = 0L
    var percent = -1
    while (true) {
        val n = input.read(buf)
        if (n < 0) break
        total += n
        require(total <= asset.size)
        output.write(buf, 0, n)
        digest.update(buf, 0, n)
        val step = (total * 100 / asset.size).toInt()
        if (step != percent) {
            onProgress(step)
            percent = step
        }
    }
    if (total != asset.size) throw IOException("下载中断")
    require(digest.digest().joinToString("") { "%02x".format(it) } == asset.sha256)
}

// 只解包由发布脚本生成的完整静态站点，暂存区通过检查后再切换。
internal fun unpackLessons(input: InputStream, target: File, limit: Long = MAX_UNPACKED) {
    val seen = mutableSetOf<String>()
    val allowed = Regex("[A-Za-z0-9_./-]{1,240}")
    var total = 0L
    ZipInputStream(input.buffered()).use { zip ->
        val buf = ByteArray(65536)
        while (true) {
            val entry = zip.nextEntry ?: break
            val path = entry.name
            require(allowed.matches(path) && !entry.isDirectory && path.split('/').none { it.isEmpty() || it.startsWith('.') })
            require(seen.add(path) && seen.size <= 4096)
            val file = target.resolve(path)
            file.parentFile!!.mkdirs()
            check(file.createNewFile())
            file.outputStream().buffered().use { out ->
                while (true) {
                    val n = zip.read(buf)
                    if (n < 0) break
                    total += n
                    require(total <= limit)
                    out.write(buf, 0, n)
                }
            }
            zip.closeEntry()
        }
    }
    require(requiredPages.all { target.resolve(it).length() > 0L })
    require(seen.any { it.startsWith("lesson/") && it.endsWith("/index.html") })
    require(seen.any { it.startsWith("_astro/") && it.endsWith(".js") })
}
