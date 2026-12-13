package cn.yanyuan.study

import android.content.Intent
import android.provider.Settings
import android.net.Uri
import android.os.Bundle
import android.webkit.WebView
import android.widget.Toast
import androidx.activity.ComponentActivity
import androidx.activity.compose.BackHandler
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.activity.result.PickVisualMediaRequest
import androidx.activity.result.contract.ActivityResultContracts
import androidx.activity.viewModels
import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.*
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.outlined.*
import androidx.compose.material.icons.outlined.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.*
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.*
import androidx.compose.ui.viewinterop.AndroidView
import kotlinx.coroutines.delay

val Blue = Color(0xff2454bd)
val Ink = Color(0xff17273e)
val Muted = Color(0xff586982)
val Tint = Color(0xffeaf1ff)
val Paper = Color(0xfff4f7fc)
val Line = Color(0xffdfe6f1)
private val palette = lightColorScheme(primary = Blue, secondary = Blue, onSurface = Ink, background = Paper,
    onBackground = Ink, surface = Color.White, surfaceContainerLow = Color.White,
    surfaceContainerHigh = Color.White, primaryContainer = Tint, secondaryContainer = Tint, outlineVariant = Line)

class MainActivity : ComponentActivity() {
    private val book by viewModels<PhotoBook>()
    private val updates by viewModels<Updates>()
    private var readerRevision = 0
    private val allowInstall = registerForActivityResult(ActivityResultContracts.StartActivityForResult()) {
        if (packageManager.canRequestPackageInstalls()) installUpdate()
        else updates.message = "尚未允许安装。可再次点「安装更新」授权。"
    }

    private fun installUpdate() {
        try {
            if (packageManager.canRequestPackageInstalls()) startActivity(updates.installIntent())
            else allowInstall.launch(Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:$packageName")))
        } catch (_: Exception) {
            updates.message = "无法打开安装界面，请重新下载安装包或检查系统安装设置。"
        }
    }
    private lateinit var reader: WebView
    private var current by mutableStateOf("$origin/")
    private var day by mutableLongStateOf(today())
    private var hasBack by mutableStateOf(false)
    private val camera = registerForActivityResult(ActivityResultContracts.TakePicture()) { book.cameraResult(it) }
    private val picker = registerForActivityResult(ActivityResultContracts.PickVisualMedia()) { uri ->
        if (uri != null) book.importPhoto(uri)
    }

    private var attachment: android.webkit.ValueCallback<Array<Uri>>? = null
    private var captureUri: Uri? = null

    private fun finishAttachment(uri: Uri?) {
        val callback = attachment
        attachment = null
        captureUri = null
        callback?.onReceiveValue(uri?.let { arrayOf(it) })
    }

    private val notePicker = registerForActivityResult(ActivityResultContracts.PickVisualMedia()) {
        finishAttachment(it)
    }
    private val noteCamera = registerForActivityResult(ActivityResultContracts.TakePicture()) {
        finishAttachment(if (it) captureUri else null)
    }

    private fun chooseAttachment(callback: android.webkit.ValueCallback<Array<Uri>>) {
        if (attachment != null) return callback.onReceiveValue(null)
        attachment = callback
        android.app.AlertDialog.Builder(this).setTitle("添加笔记图解")
            .setItems(arrayOf("从相册选择", "拍照")) { _, index ->
                try {
                    if (index == 0) {
                        notePicker.launch(PickVisualMediaRequest(ActivityResultContracts.PickVisualMedia.ImageOnly))
                    } else {
                        val file = cacheDir.resolve("capture/notebook.jpg")
                        file.parentFile?.mkdirs()
                        val uri = androidx.core.content.FileProvider.getUriForFile(this, "$packageName.capture", file)
                        captureUri = uri
                        noteCamera.launch(uri)
                    }
                } catch (_: Exception) {
                    finishAttachment(null)
                    Toast.makeText(this, "无法打开，请尝试其他方式", Toast.LENGTH_SHORT).show()
                }
            }.setOnCancelListener { finishAttachment(null) }.show()
    }

    private fun selectImage(useCamera: Boolean) {
        book.dismissChooser()
        try {
            if (useCamera) camera.launch(book.prepareCamera())
            else picker.launch(PickVisualMediaRequest(ActivityResultContracts.PickVisualMedia.ImageOnly))
        } catch (_: Exception) {
            if (useCamera) book.cameraResult(false)
            book.message = if (useCamera) "无法启动相机，请从相册选择图片" else "无法启动系统图片选择器"
        }
    }

    override fun onCreate(state: Bundle?) {
        super.onCreate(state)
        enableEdgeToEdge()
        readerRevision = updates.store.revision
        reader = studyReader(this, {
            current = it
            hasBack = reader.canGoBack()
        }, book::choose, book, ::chooseAttachment)
        val last = state?.getString("url")?.takeIf { it.startsWith("$origin/") }
        reader.loadUrl(last ?: "$origin/")
        if (state == null) updates.checkLatest(manual = false)
        setContent {
            MaterialTheme(colorScheme = palette) {
                LaunchedEffect(Unit) {
                    while (true) { refreshDay(); delay(60_000) }
                }
                LaunchedEffect(book.message) {
                    book.message?.let { Toast.makeText(this@MainActivity, it, Toast.LENGTH_SHORT).show() }
                    book.message = null
                }
                StudyApp()
            }
        }
    }

    override fun onSaveInstanceState(outState: Bundle) {
        outState.putString("url", current)
        super.onSaveInstanceState(outState)
    }
    private fun refreshDay() {
        val now = today()
        if (now != day && Uri.parse(current).path == "/") reader.reload()
        day = now
    }
    override fun onResume() { super.onResume(); refreshDay(); reader.onResume() }
    override fun onPause() { reader.onPause(); super.onPause() }
    override fun onDestroy() { super.onDestroy(); reader.destroy() }

    private fun go(path: String) {
        book.openAlbum(false)
        val url = origin + path
        if (reader.url == url) reader.scrollTo(0, 0) else reader.loadUrl(url)
    }
    private fun back() {
        when {
            book.busy -> Unit
            book.viewing != null -> book.show(null)
            book.album -> book.openAlbum(false)
            reader.canGoBack() -> reader.goBack()
            current != "$origin/" -> go("/")
            else -> finish()
        }
    }

    @Composable
    private fun StudyApp() {
        val selected = book.cards.find { it.id == book.viewing }
        val editor = book.editing
        val due = book.cards.count { it.dueOn(day) }
        val path = Uri.parse(current).path.orEmpty()
        val wrongPage = path == "/review/"
        val isBook = book.album || wrongPage
        val onTop = selected != null || editor != null
        val active = when {
            isBook -> 4
            path.startsWith("/course") || path.startsWith("/lesson") || path in listOf("/english/","/politics/","/labs/","/formulas/","/sprint/") -> 1
            path in listOf("/practice/", "/daily/", "/math1/") -> 3
            path == "/" || path == "/plan/" -> 0
            else -> -1
        }
        LaunchedEffect(updates.store.revision) {
            if (readerRevision != updates.store.revision) {
                Toast.makeText(this@MainActivity, "已载入第 ${updates.store.revision} 版题库", Toast.LENGTH_SHORT).show()
                recreate()
            }
        }
        LaunchedEffect(updates.announce) {
            if (updates.announce) {
                updates.announce = false
                if (!onTop && !book.album && !book.chooser && path == "/") updates.visible = true
            }
        }
        val showBack = book.album || path !in listOf("/", "/courses/", "/review/", "/practice/") || current.contains('?')
        BackHandler(enabled = book.album || hasBack || current != "$origin/" || book.busy) { back() }
        Column(Modifier.fillMaxSize().background(Color.White).safeDrawingPadding().imePadding()) {
            if (!onTop) {
                Header(showBack, ::back, ::go, updates.available) { updates.visible = true }
                if (isBook) {
                    Row(Modifier.padding(horizontal = 16.dp, vertical = 8.dp).fillMaxWidth()
                        .clip(RoundedCornerShape(12.dp)).background(Paper).padding(4.dp)) {
                        listOf("站内错题", "拍照错题 · ${book.cards.size}").forEachIndexed { i, label ->
                            val sel = (i == 1) == book.album
                            Box(Modifier.weight(1f).clip(RoundedCornerShape(9.dp)).background(if (sel) Color.White else Color.Transparent)
                                .clickable { if (i == 0) go("/review/") else book.openAlbum(true) }
                                .padding(vertical = 10.dp), contentAlignment = Alignment.Center) {
                                Text(label, color = if(sel) Blue else Muted, fontSize = 14.sp, fontWeight = FontWeight.SemiBold)
                            }
                        }
                    }
                }
            }
            Box(Modifier.weight(1f).fillMaxWidth()) {
                AndroidView(factory = { reader }, modifier = Modifier.fillMaxSize(), update = {
                    it.visibility = if (book.album || editor != null) android.view.View.INVISIBLE else android.view.View.VISIBLE
                })
                when {
                    editor != null -> key(editor.id) { EditCard(book, editor, book.cards.any { it.id == editor.id }) }
                    selected != null -> key(selected.id) { ReviewCard(book, selected, day, ::go) }
                    book.album -> Album(book, day)
                }
                if (book.busy) Box(Modifier.fillMaxSize().background(Color.White.copy(.7f)), contentAlignment = Alignment.Center) {
                    CircularProgressIndicator()
                }
            }
            if (!onTop && WindowInsets.ime.getBottom(androidx.compose.ui.platform.LocalDensity.current) == 0) {
                StudyBar(active, due) {
                    when (it) {
                        0 -> go("/")
                        1 -> go("/courses/")
                        2 -> book.choose(if (book.album) Source() else sourceFor(current,reader.title))
                        3 -> go("/practice/")
                        4 -> if (book.cards.isNotEmpty() && !isBook) book.openAlbum(true) else go("/review/")
                    }
                }
            }
        }
        if (book.chooser) CaptureSheet(book::dismissChooser, ::selectImage)
        if (updates.visible) UpdateSheet(updates, ::installUpdate)
    }
}

@Composable
private fun Header(showBack: Boolean, back: () -> Unit, go: (String) -> Unit,
                   available: Boolean, updates: () -> Unit) {
    Row(Modifier.fillMaxWidth().height(54.dp).padding(end = 6.dp), verticalAlignment = Alignment.CenterVertically) {
        if (showBack) IconButton(onClick = back) { Icon(Icons.AutoMirrored.Outlined.ArrowBack, "返回", tint = Ink) }
        else Icon(painterResource(R.drawable.tower), null, Modifier.size(50.dp), tint = Blue)
        Text("燕园自习室", Modifier.weight(1f), fontWeight = FontWeight.Bold, fontSize = 19.sp, color = Ink, maxLines = 1)
        IconButton(onClick = { go("/search/") }) { Icon(Icons.Outlined.Search, "搜索考点", tint = Muted) }
        IconButton(onClick = { go("/plan/") }) { Icon(Icons.Outlined.CalendarMonth, "全年计划与设置", tint = Muted) }
        IconButton(onClick = updates) {
            Box {
                Icon(Icons.Outlined.SystemUpdate, if (available) "有更新可用" else "应用与题库更新", tint = if (available) Blue else Muted)
                if (available) Badge(Modifier.align(Alignment.TopEnd).offset(x = 3.dp))
            }
        }
    }
    HorizontalDivider(color = Line)
}

@Composable
private fun StudyBar(selected: Int, due: Int, click: (Int) -> Unit) {
    val icons = listOf(Icons.Outlined.Home, Icons.AutoMirrored.Outlined.MenuBook, Icons.Outlined.PhotoCamera,
        Icons.Outlined.EditNote, Icons.Outlined.Bookmarks)
    HorizontalDivider(color = Line)
    Row(Modifier.fillMaxWidth().height(70.dp), verticalAlignment = Alignment.CenterVertically) {
        listOf("今日","课程","拍题","训练","错题").forEachIndexed { i, label ->
            val color = if (i == selected || i == 2) Blue else Muted
            Column(Modifier.weight(1f).fillMaxHeight().clickable(role = Role.Tab) { click(i) },
                verticalArrangement = Arrangement.Center, horizontalAlignment = Alignment.CenterHorizontally) {
                if (i == 2) {
                    Box(Modifier.size(53.dp,36.dp).background(Blue, RoundedCornerShape(14.dp)), contentAlignment = Alignment.Center) {
                        Icon(icons[i], null, tint = Color.White)
                    }
                } else Box(Modifier.height(33.dp), contentAlignment = Alignment.Center) {
                    Icon(icons[i], null, Modifier.size(26.dp), tint = color)
                    if (i == 4 && due > 0) Badge(Modifier.align(Alignment.TopEnd).offset(x=12.dp)) { Text(due.toString()) }
                }
                Text(label, color = color, fontSize = 12.sp, fontWeight = if (color == Blue) FontWeight.Bold else FontWeight.Medium)
            }
        }
    }
}
