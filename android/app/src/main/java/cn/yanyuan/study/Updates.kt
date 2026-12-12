package cn.yanyuan.study

import android.app.Application
import android.content.Context
import androidx.compose.runtime.*
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import kotlinx.coroutines.*
import java.io.IOException
import java.util.concurrent.TimeUnit

internal class Updates(private val app: Application) : AndroidViewModel(app) {
    private val prefs = app.getSharedPreferences("updates", Context.MODE_PRIVATE)
    private val client = UpdateClient(app)
    var store by mutableStateOf(LessonStore(app))
        private set
    var release by mutableStateOf<Release?>(null)
        private set
    var visible by mutableStateOf(false)
    var announce by mutableStateOf(false)
    var automatic by mutableStateOf(prefs.getBoolean("auto", true))
        private set
    var checked by mutableLongStateOf(prefs.getLong("checked", 0L))
        private set
    var message by mutableStateOf<String?>(null)
    var busy by mutableStateOf<String?>(null)
        private set
    var progress by mutableIntStateOf(-1)
        private set
    var installerReady by mutableStateOf(false)
        private set
    var reloading by mutableStateOf(false)
        private set
    private var job: Job? = null
    private val checking = "正在检查更新"
    val canClose get() = busy == null || busy == checking
    private val tidy = viewModelScope.launch(Dispatchers.IO) {
        store.tidy()
        app.cacheDir.listFiles()?.filter { it.name.startsWith("update-") && it.name.endsWith(".tmp") }
            ?.forEach { it.delete() }
    }
    val appAvailable get() = release?.newerApp(BuildConfig.VERSION_CODE) == true
    val lessonsAvailable get() = release?.newerLessons(BuildConfig.VERSION_CODE, store.revision) == true
    val available get() = appAvailable || lessonsAvailable

    fun toggle(value: Boolean) {
        automatic = value
        prefs.edit().putBoolean("auto", value).apply()
    }

    private fun runTask(label: String, action: suspend () -> Unit) {
        if (busy != null) return
        busy = label
        message = null
        job = viewModelScope.launch {
            try {
                tidy.join()
                action()
            } catch (e: CancellationException) {
                message = "已取消，原有资料不变。"
                throw e
            } catch (_: IOException) {
                message = "无法完成更新，请检查网络或可用空间后重试。离线学习不受影响。"
            } catch (_: Exception) {
                message = "更新验证失败，已保留当前版本。请重新检查更新。"
            } finally {
                busy = null
                progress = -1
                reloading = false
            }
        }
    }

    fun cancel() {
        if (!reloading) job?.cancel()
    }

    fun checkLatest(manual: Boolean) {
        if (!manual && !automatic) return
        if (!manual && System.currentTimeMillis() - checked in 0 until TimeUnit.DAYS.toMillis(1)) {
            val cached = prefs.getString("last-release", null)
            if (cached != null) {
                viewModelScope.launch {
                    val verified = withContext(Dispatchers.IO) { runCatching { client.parse(cached) }.getOrNull() }
                    if (release == null) release = verified
                }
                return
            }
        }
        runTask(checking) {
            val next = withContext(Dispatchers.IO) { client.latest() }
            if (release?.app != next.app) installerReady = false
            release = next
            checked = System.currentTimeMillis()
            prefs.edit().putLong("checked", checked).apply()
            announce = !manual && automatic && available && !visible
        }
    }

    fun download(application: Boolean) {
        val update = release ?: return
        val asset = if (application) update.app else update.content
        runTask(if (application) "正在下载应用" else "正在下载离线题库") {
            val file = withContext(Dispatchers.IO) {
                client.download(update, asset) { value -> progress = value }
            }
            try {
                reloading = true
                if (application) {
                    busy = "正在核对安装包签名"
                    withContext(Dispatchers.IO) { client.prepareApk(file, update) }
                    installerReady = true
                    message = "校验通过，请点「安装更新」并在系统界面确认。"
                } else {
                    busy = "正在载入题库"
                    withContext(Dispatchers.IO) { store.install(file, update.revision) }
                    refresh()
                }
            } finally {
                file.delete()
            }
        }
    }

    fun restore() = runTask("正在恢复内置题库") {
        reloading = true
        withContext(Dispatchers.IO) { store.restore() }
        refresh()
    }

    private fun refresh() {
        visible = false
        store = LessonStore(app)
        message = null
    }

    fun installIntent() = client.installIntent()
}
