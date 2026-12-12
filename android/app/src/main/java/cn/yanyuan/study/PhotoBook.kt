package cn.yanyuan.study

import android.app.Application
import android.content.ContentValues
import android.content.Context
import android.database.sqlite.SQLiteDatabase
import android.database.sqlite.SQLiteOpenHelper
import android.graphics.Bitmap
import android.graphics.ImageDecoder
import android.net.Uri
import android.os.Bundle
import androidx.compose.runtime.*
import androidx.core.content.FileProvider
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.SavedStateHandle
import androidx.lifecycle.viewModelScope
import java.io.File
import android.util.Base64
import org.json.JSONArray
import org.json.JSONObject
import java.time.LocalDate
import java.util.UUID
import kotlinx.coroutines.*

private class PhotoDb(context: Context) : SQLiteOpenHelper(context, "photos.db", null, 1) {
    override fun onCreate(db: SQLiteDatabase) {
        db.execSQL("""CREATE TABLE cards(id TEXT PRIMARY KEY, subject TEXT, title TEXT, reason TEXT,
            note TEXT, lesson TEXT, created INTEGER, due INTEGER, level INTEGER)""")
    }
    override fun onUpgrade(db: SQLiteDatabase, oldVersion: Int, newVersion: Int) = Unit

    fun read(): List<Card> = readableDatabase.rawQuery(
        "SELECT id,subject,title,reason,note,lesson,created,due,level FROM cards ORDER BY rowid DESC", null
    ).use { cursor ->
        buildList {
            with(cursor) {
                while (moveToNext()) add(Card(getString(0), getString(1), getString(2), getString(3),
                    getString(4), getString(5), getLong(6), getLong(7), getInt(8)))
            }
        }
    }

    fun write(card: Card) {
        val values = ContentValues().apply {
            put("id", card.id); put("subject", card.subject); put("title", card.title)
            put("note", card.note); put("reason", card.reason); put("lesson", card.lesson)
            put("due", card.due); put("level", card.level); put("created", card.created)
        }
        val db = writableDatabase
        if (db.update("cards", values, "id=?", arrayOf(card.id)) == 0)
            db.insertOrThrow("cards", null, values)
    }

    fun remove(id: String) = writableDatabase.delete("cards", "id=?", arrayOf(id))
}

fun readImage(source: ImageDecoder.Source, limit: Int): Bitmap {
    return ImageDecoder.decodeBitmap(source) { decoder, info, _ ->
        val w = info.size.width
        val h = info.size.height
        require(w.toLong() * h <= 200_000_000L)
        if (maxOf(w, h) > limit) {
            val scale = limit.toDouble() / maxOf(w, h)
            decoder.setTargetSize((w * scale).toInt().coerceAtLeast(1), (h * scale).toInt().coerceAtLeast(1))
        }
        decoder.allocator = ImageDecoder.ALLOCATOR_SOFTWARE
    }
}

class PhotoBook(private val app: Application, private val saved: SavedStateHandle) : AndroidViewModel(app) {
    private val db = PhotoDb(app)
    private val folder = File(app.filesDir, "photos").apply { mkdirs() }
    private val shot = File(File(app.cacheDir, "capture"), "original.jpg")
    fun image(id: String) = File(folder, "$id.jpg")
    var cards by mutableStateOf(emptyList<Card>())
        private set
    var busy by mutableStateOf(false)
        private set
    var message by mutableStateOf<String?>(null)
    var album by mutableStateOf(saved.get<Boolean>("album") ?: false)
        private set
    var viewing by mutableStateOf<String?>(saved.get<String>("view"))
        private set
    var editing by mutableStateOf<Card?>(null)
        private set
    var chooser by mutableStateOf(false)
        private set

    var filter by mutableStateOf(PhotoFilter.entries.find { it.name == saved.get<String>("filter") } ?: PhotoFilter.ALL)
        private set
    var query by mutableStateOf(saved.get<String>("query").orEmpty())
        private set

    fun filterBy(subject: PhotoFilter = filter, text: String = query) {
        filter = subject
        query = text.take(100)
        saved["filter"] = filter.name
        saved["query"] = query
    }

    private fun source(): Source {
        val value = saved.get<Bundle>("source") ?: return Source()
        return Source(value.getString("subject").orEmpty(), value.getString("name").orEmpty(),
            value.getString("lesson").orEmpty())
    }

    private fun newCard(id: String): Card {
        val src = source()
        return Card(id, src.subject, src.name.take(72), "", "", src.lesson)
    }

    private val initialLoad: Job
    init {
        busy = true
        initialLoad = viewModelScope.launch {
          try {
            val draft = saved.get<String>("edit")
            cards = withContext(Dispatchers.IO) {
                val list = db.read()
                val ids = list.mapTo(mutableSetOf()) { it.id }
                folder.listFiles()?.filter { it.nameWithoutExtension != draft && it.nameWithoutExtension !in ids }
                    ?.forEach { it.delete() }
                list
            }
            if (draft != null && image(draft).exists())
                editing = cards.find { it.id == draft } ?: newCard(draft)
            if (cards.none { it.id == viewing }) show(null)
          } catch (e: CancellationException) {
              throw e
          } catch (_: Exception) {
              message = "无法打开照片错题本"
          } finally { busy = false }
        }
    }

    fun openAlbum(value: Boolean) {
        show(null)
        album = value
        saved["album"] = value
    }

    fun show(id: String?, continuous: Boolean = false) {
        saved["continuous"] = continuous && id != null
        viewing = id
        saved["view"] = id
    }

    fun choose(src: Source) {
        if (busy) return
        saved["source"] = Bundle().apply {
            putString("subject", src.subject)
            putString("name", src.name)
            putString("lesson", src.lesson)
        }
        chooser = true
    }
    fun dismissChooser() { chooser = false }

    fun prepareCamera(): Uri {
        shot.parentFile!!.mkdirs()
        shot.outputStream().close()
        return FileProvider.getUriForFile(app, app.packageName + ".capture", shot)
    }
    fun cameraResult(success: Boolean) {
        if (success && shot.length() > 0) importPhoto(null)
        else {
            shot.delete()
            if (success) message = "相机没有返回照片，请重拍或从相册选择"
        }
    }

    private fun perform(error: String, action: suspend () -> Unit) {
        if (busy) return
        busy = true
        viewModelScope.launch {
            try { action() }
            catch (e: CancellationException) { throw e }
            catch (_: Exception) { message = error }
            finally { busy = false }
        }
    }

    fun importPhoto(uri: Uri?) {
        // 在相机前台时，系统可能回收应用。等现有记录恢复完再接收照片。
        if (!initialLoad.isCompleted) {
            viewModelScope.launch { initialLoad.join(); importPhoto(uri) }
            return
        }
        perform("图片无法读取，请换一张或检查手机可用空间") {
            val id = UUID.randomUUID().toString()
            withContext(Dispatchers.IO) {
                val target = image(id)
                try {
                    val src = if (uri == null) ImageDecoder.createSource(shot)
                        else ImageDecoder.createSource(app.contentResolver, uri)
                    // 按 EXIF 方向解码，再写入私有 JPEG，去掉原图定位等附加信息。
                    val bitmap = readImage(src, 2560)
                    try {
                        target.outputStream().use { check(bitmap.compress(Bitmap.CompressFormat.JPEG, 91, it)) }
                    } finally { bitmap.recycle() }
                } catch (e: Exception) {
                    target.delete()
                    throw e
                } finally {
                    if (uri == null) shot.delete()
                }
            }
            edit(newCard(id))
        }
    }

    fun edit(card: Card) {
        saved["edit"] = card.id
        editing = card
    }
    fun cancelEdit() {
        val id = editing?.id ?: return
        if (cards.none { it.id == id }) image(id).delete()
        editing = null
        saved.remove<String>("edit")
    }
    private suspend fun update(card: Card) {
        cards = withContext(Dispatchers.IO) {
            check(image(card.id).exists())
            db.write(card)
            db.read()
        }
    }
    fun save(card: Card) = perform("保存失败，请检查手机空间后再试") {
        val fresh = cards.none { it.id == card.id }
        update(card)
        cancelEdit()
        if (fresh) {
            filterBy(PhotoFilter.ALL, "")
            openAlbum(true)
        }
        message = if (fresh) "已存入拍照错题，明天首次复习" else "修改已保存"
    }
    fun review(card: Card, correct: Boolean, day: Long) = perform("保存复习记录失败") {
        val next = card.reviewed(day, correct)
        update(next)
        // 只有从「开始复习」进入才连续出题，单独点开的题答完回到原筛选列表。
        if (viewing == card.id) {
            val following = if (saved.get<Boolean>("continuous") == true)
                selectPhotos(cards, day, filter, query).pending.firstOrNull() else null
            show(following?.id, continuous = true)
        }
        message = when {
            next.learned -> "五次到期复习已完成，照片仍保留"
            correct -> "已记录，下次复习在 " + LocalDate.ofEpochDay(next.due)
            else -> "明天再练这道题"
        }
    }
    fun delete(id: String) = perform("删除失败，请重试") {
        cards = withContext(Dispatchers.IO) {
            db.remove(id)
            image(id).delete()
            db.read()
        }
        show(null)
        message = "已删除这条拍照错题"
    }
    // Only the bundled sync page receives this channel. Requests can address saved cards, never file paths.
    private fun encodeCard(c: Card) = JSONObject().apply {
        put("id", c.id); put("subject", c.subject); put("title", c.title)
        put("reason", c.reason); put("note", c.note); put("lesson", c.lesson)
        put("created", c.created); put("due", c.due); put("level", c.level)
    }

    private fun restorePhoto(data: JSONObject) {
        val o = data.getJSONObject("card")
        val id = o.getString("id")
        require(UUID.fromString(id).toString() == id && UUID.fromString(id).version() == 4)
        val c = Card(id, o.getString("subject"), o.getString("title"), o.getString("reason"),
            o.getString("note"), o.getString("lesson"), o.getLong("created"), o.getLong("due"), o.getInt("level"))
        require(c.subject in subjects && c.level in 0..intervals.size)
        require(c.lesson.isEmpty() || c.lesson.matches(Regex("[a-z0-9-]+/[a-z0-9-]+/[a-z0-9-]+")))
        LocalDate.ofEpochDay(c.created)
        LocalDate.ofEpochDay(c.due)
        if (db.read().any { it.id == id }) return
        val bytes = Base64.decode(data.getString("jpeg"), Base64.NO_WRAP)
        require(bytes.size in 3..10_485_760)
        val options = android.graphics.BitmapFactory.Options().apply { inJustDecodeBounds = true }
        android.graphics.BitmapFactory.decodeByteArray(bytes, 0, bytes.size, options)
        require(options.outMimeType == "image/jpeg" && options.outWidth in 1..2560 && options.outHeight in 1..2560)
        val file = image(id)
        check(file.createNewFile())
        try { file.writeBytes(bytes); db.write(c) } catch (e: Exception) { file.delete(); throw e }
    }

    fun photoRequest(raw: String, reply: (String) -> Unit) {
        viewModelScope.launch {
            initialLoad.join()
            val request = withContext(Dispatchers.Default) { runCatching { JSONObject(raw) }.getOrNull() } ?: return@launch
            val result = JSONObject().put("id", request.optInt("id"))
            if (busy || editing != null) {
                reply(result.put("error", "请先完成正在编辑的照片。").toString())
                return@launch
            }
            busy = true
            try {
                val savedCards = cards
                val command = request.getString("op")
                val value = withContext(Dispatchers.IO) {
                    when (command) {
                        "list" -> JSONArray().apply { savedCards.forEach { put(encodeCard(it)) } }
                        "image" -> {
                            val c = savedCards.first { it.id == request.getString("data") }
                            require(image(c.id).length() in 1L..10_485_760L)
                            Base64.encodeToString(image(c.id).readBytes(), Base64.NO_WRAP)
                        }
                        "restore" -> { restorePhoto(request.getJSONObject("data")); true }
                        else -> error("Unknown operation")
                    }
                }
                if (command == "restore") cards = withContext(Dispatchers.IO) { db.read() }
                result.put("value", value)
            } catch (e: CancellationException) { throw e }
            catch (_: Exception) { result.put("error", "照片处理失败，请检查文件和存储空间。") }
            finally { busy = false }
            reply(withContext(Dispatchers.Default) { result.toString() })
        }
    }

    override fun onCleared() { db.close() }
}
