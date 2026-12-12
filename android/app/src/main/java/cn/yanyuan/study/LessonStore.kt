package cn.yanyuan.study

import android.content.Context
import java.io.File

internal class LessonStore(context: Context) {
    private val prefs = context.getSharedPreferences("lesson-updates", Context.MODE_PRIVATE)
    private val root = context.noBackupFilesDir.resolve("lesson-updates")
    private val builtIn = BuildConfig.LESSON_VERSION
    private val selected = prefs.getInt("current", builtIn)
    val directory: File? = root.resolve(selected.toString()).takeIf { dir ->
        selected > builtIn && requiredPages.all { dir.resolve(it).length() > 0L }
    }
    val revision = if (directory == null) builtIn else selected

    // 读页面的 WebView 自始至终使用同一份快照，完整解包成功后才切换指针。
    fun install(archive: File, revision: Int) {
        require(revision > this.revision)
        val stage = root.resolve("incoming")
        val target = root.resolve(revision.toString())
        stage.deleteRecursively()
        check(stage.mkdirs())
        try {
            archive.inputStream().use { unpackLessons(it, stage) }
            target.deleteRecursively()
            check(stage.renameTo(target))
            check(prefs.edit().putInt("current", revision).commit())
        } finally {
            stage.deleteRecursively()
        }
    }

    fun restore() {
        check(prefs.edit().remove("current").commit())
    }

    fun tidy() {
        root.listFiles()?.filter { it != directory }?.forEach { it.deleteRecursively() }
    }
}
