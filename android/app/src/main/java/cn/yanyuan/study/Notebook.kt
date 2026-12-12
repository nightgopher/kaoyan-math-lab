package cn.yanyuan.study

import android.graphics.ImageDecoder
import androidx.activity.compose.BackHandler
import androidx.compose.foundation.*
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.gestures.detectTransformGestures
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.*
import androidx.compose.foundation.shape.*
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.outlined.ArrowBack
import androidx.compose.material.icons.outlined.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.*
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.*
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.*
import androidx.compose.ui.window.Dialog
import androidx.compose.ui.window.DialogProperties
import kotlinx.coroutines.*
import java.io.File
import java.time.LocalDate

private val rounded = RoundedCornerShape(16.dp)
private val primaryShape = RoundedCornerShape(13.dp)

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun CaptureSheet(close: () -> Unit, select: (Boolean) -> Unit) {
    ModalBottomSheet(onDismissRequest = close, containerColor = Color.White,
        sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true)) {
        Column(Modifier.fillMaxWidth().padding(horizontal = 22.dp).padding(bottom = 24.dp)) {
            Text("收录一道错题", color = Ink, fontSize = 22.sp, fontWeight = FontWeight.Bold)
            Text("默认保存在本机，可在「数据同步」手动备份。建议先拍题干。", color = Muted,
                fontSize = 14.sp, lineHeight = 21.sp, modifier = Modifier.padding(top = 8.dp, bottom = 18.dp))
            Button(onClick = { select(true) }, Modifier.fillMaxWidth().height(54.dp), shape = primaryShape) {
                Icon(Icons.Outlined.PhotoCamera, null)
                Spacer(Modifier.width(10.dp))
                Text("打开相机", fontSize = 16.sp)
            }
            Spacer(Modifier.height(12.dp))
            OutlinedButton(onClick = { select(false) }, Modifier.fillMaxWidth().height(54.dp),
                shape = primaryShape, border = BorderStroke(1.dp, Line)) {
                Icon(Icons.Outlined.Collections, null)
                Spacer(Modifier.width(10.dp))
                Text("从相册选择", fontSize = 16.sp)
            }
        }
    }
}

@Composable
private fun Picture(file: File, modifier: Modifier, size: Int = 1280, crop: Boolean = false) {
    var failed by remember(file) { mutableStateOf(false) }
    var bitmap by remember(file, size) { mutableStateOf<ImageBitmap?>(null) }
    LaunchedEffect(file, size) {
        try {
            bitmap = withContext(Dispatchers.IO) {
                readImage(ImageDecoder.createSource(file), size).asImageBitmap()
            }
        } catch (e: CancellationException) { throw e }
        catch (_: Exception) { failed = true }
    }
    val loaded = bitmap
    if (loaded != null) Image(loaded, "错题照片", modifier, contentScale = if (crop) ContentScale.Crop else ContentScale.Fit)
    else Box(modifier, contentAlignment = Alignment.Center) {
        if (failed) Text("照片不可用", color = Muted)
        else CircularProgressIndicator(Modifier.size(26.dp), strokeWidth = 2.dp)
    }
}

@Composable
private fun Preview(file: File, height: Int) {
    var zoom by remember { mutableStateOf(false) }
    Box(Modifier.fillMaxWidth().height(height.dp).clip(rounded).background(Color(0xffe6ecf6)).clickable { zoom = true }) {
        Picture(file, Modifier.fillMaxSize())
        Box(Modifier.align(Alignment.BottomEnd).padding(10.dp).clip(CircleShape).background(Ink.copy(.65f)).padding(8.dp)) {
            Icon(Icons.Outlined.ZoomIn, "放大照片", tint = Color.White)
        }
    }
    if (zoom) Dialog(onDismissRequest = { zoom = false }, properties = DialogProperties(usePlatformDefaultWidth = false)) {
        var scale by remember { mutableFloatStateOf(1f) }
        var pan by remember { mutableStateOf(Offset.Zero) }
        Box(Modifier.fillMaxSize().background(Color.Black)
            .pointerInput(Unit) {
                detectTransformGestures { _, movement, factor, _ ->
                    scale = (scale * factor).coerceIn(1f, 6f)
                    val x = size.width * (scale - 1) / 2
                    val y = size.height * (scale - 1) / 2
                    pan = Offset((pan.x + movement.x).coerceIn(-x, x), (pan.y + movement.y).coerceIn(-y, y))
                }
            }.pointerInput(Unit) {
                detectTapGestures(onDoubleTap = { scale = if (scale > 1f) 1f else 2.5f; pan = Offset.Zero })
            }) {
            Picture(file, Modifier.fillMaxSize().graphicsLayer {
                scaleX = scale; scaleY = scale; translationX = pan.x; translationY = pan.y
            }, size = 2560)
            IconButton(onClick = { zoom = false }, Modifier.align(Alignment.TopEnd)
                .padding(12.dp).background(Ink.copy(.7f), CircleShape)) {
                Icon(Icons.Outlined.Close, "关闭大图", tint = Color.White)
            }
        }
    }
}

private fun Card.whenDue(day: Long): String {
    val date = LocalDate.ofEpochDay(due)
    return when {
        learned -> "已掌握"
        due <= day -> "今天复习"
        due == day + 1 -> "明天复习"
        else -> "${date.monthValue} 月 ${date.dayOfMonth} 日复习"
    }
}

@Composable
fun Album(book: PhotoBook, day: Long) {
    val (display, pending) = remember(book.cards, day, book.filter, book.query) {
        selectPhotos(book.cards, day, book.filter, book.query)
    }
    val filtered = book.filter != PhotoFilter.ALL || book.query.isNotBlank()
    LazyColumn(Modifier.fillMaxSize().background(Paper), contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)) {
        item {
            Column(Modifier.fillMaxWidth().background(Blue, rounded).padding(19.dp)) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Text(if (filtered) "筛选结果 · 今天待复习" else "今天待复习", fontSize = 15.sp, color = Color.White.copy(.9f))
                    Spacer(Modifier.weight(1f))
                    Icon(Icons.Outlined.Bookmarks, null, tint = Color.White)
                }
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Text("${pending.size} 道", fontSize = 32.sp, color = Color.White, fontWeight = FontWeight.Bold)
                    Spacer(Modifier.weight(1f))
                    Button(onClick = {
                        when {
                            pending.isNotEmpty() -> book.show(pending.first().id, continuous = true)
                            filtered -> book.filterBy(PhotoFilter.ALL, "")
                            else -> book.choose(Source())
                        }
                    }, shape = primaryShape, colors = ButtonDefaults.buttonColors(containerColor = Color.White, contentColor = Blue)) {
                        Text(when {
                            pending.isNotEmpty() -> "开始复习"
                            filtered -> "清除筛选"
                            else -> "拍一题"
                        })
                    }
                }
                Text("首次隔天复习，通过后依次间隔 3、7、15、30 天。", color = Tint, fontSize = 12.sp)
            }
        }
        if (book.cards.isNotEmpty() || filtered) item {
            Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                OutlinedTextField(book.query, { book.filterBy(text = it) }, singleLine = true,
                    placeholder = { Text("搜题名、科目、错因或笔记", fontSize = 14.sp) },
                    leadingIcon = { Icon(Icons.Outlined.Search, null) },
                    trailingIcon = {
                        if (book.query.isNotEmpty()) IconButton(onClick = { book.filterBy(text = "") }) {
                            Icon(Icons.Outlined.Close, "清空搜索")
                        }
                    },
                    shape = primaryShape, modifier = Modifier.fillMaxWidth())
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.horizontalScroll(rememberScrollState())) {
                    PhotoFilter.entries.forEach { opt ->
                        FilterChip(selected = book.filter == opt, onClick = { book.filterBy(opt) }, label = { Text(opt.label) })
                    }
                }
            }
        }
        if (display.isEmpty()) item {
            Column(Modifier.fillMaxWidth().padding(22.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                Icon(Icons.Outlined.AddAPhoto, null, tint = Blue, modifier = Modifier.size(38.dp))
                Text(if (filtered) "没找到符合条件的错题" else "把纸上的错题也带进复习计划",
                    fontWeight = FontWeight.SemiBold, color = Ink, modifier = Modifier.padding(top = 16.dp))
                if (filtered) TextButton(onClick = { book.filterBy(PhotoFilter.ALL, "") }) { Text("查看全部错题") }
                else Text("点下方「拍题」，拍照或从相册选图。", fontSize = 14.sp, color = Muted)
            }
        }
        items(display, key = { it.id }) { card ->
            Row(Modifier.fillMaxWidth().clip(rounded).background(Color.White)
                .clickable { book.show(card.id) }.padding(12.dp), verticalAlignment = Alignment.CenterVertically) {
                Picture(book.image(card.id), Modifier.size(86.dp).clip(RoundedCornerShape(10.dp)), 320, true)
                Column(Modifier.padding(start = 14.dp).weight(1f), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    Text(subjects[card.subject].orEmpty() + "  ·  " + card.reason, fontSize = 12.sp, color = Muted)
                    Text(card.title, fontWeight = FontWeight.SemiBold, color = Ink, maxLines = 2, overflow = TextOverflow.Ellipsis)
                    Text(card.whenDue(day) + "   ${card.level}/5", color = if (card.dueOn(day)) Blue else Muted, fontSize = 13.sp)
                }
            }
        }
    }
}

@Composable
private fun PageBar(title: String, back: () -> Unit, actions: @Composable RowScope.() -> Unit = {}) {
    Row(Modifier.fillMaxWidth().height(56.dp).background(Color.White), verticalAlignment = Alignment.CenterVertically) {
        IconButton(onClick = back) { Icon(Icons.AutoMirrored.Outlined.ArrowBack, "返回") }
        Text(title, fontSize = 19.sp, fontWeight = FontWeight.Bold, color = Ink, modifier = Modifier.weight(1f))
        actions()
    }
    HorizontalDivider(color = Line)
}

@Composable
private fun Confirm(title: String, body: String, action: String, close: () -> Unit, accept: () -> Unit) {
    AlertDialog(onDismissRequest = close, title = { Text(title) }, text = { Text(body) },
        confirmButton = { TextButton(onClick = accept) { Text(action, color = MaterialTheme.colorScheme.error) } },
        dismissButton = { TextButton(onClick = close) { Text("取消") } })
}

@Composable
private fun FieldLabel(text: String) {
    Text(text, Modifier.padding(top = 16.dp, bottom = 6.dp), fontSize = 15.sp, color = Ink, fontWeight = FontWeight.Bold)
}

@OptIn(ExperimentalLayoutApi::class)
@Composable
fun EditCard(book: PhotoBook, draft: Card, editing: Boolean) {
    var title by rememberSaveable { mutableStateOf(draft.title) }
    var subject by rememberSaveable { mutableStateOf(draft.subject) }
    var reason by rememberSaveable { mutableStateOf(draft.reason) }
    var note by rememberSaveable { mutableStateOf(draft.note) }
    var cancel by remember { mutableStateOf(false) }
    val back = { if (!book.busy) cancel = true }
    BackHandler { back() }
    Column(Modifier.fillMaxSize().background(Color.White)) {
        PageBar(if (editing) "编辑拍照错题" else "添加拍照错题", back)
        Column(Modifier.weight(1f).verticalScroll(rememberScrollState()).padding(16.dp)) {
            Preview(book.image(draft.id), 192)
            Spacer(Modifier.height(16.dp))
            OutlinedTextField(title, { title = it.take(72) }, label = { Text("题目名称（选填）") },
                placeholder = { Text("例如，二重积分换元") }, singleLine = true,
                shape = primaryShape, modifier = Modifier.fillMaxWidth())
            FieldLabel("科目")
            FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                subjects.forEach { (id, label) ->
                    FilterChip(selected = subject == id, onClick = { subject = id }, label = { Text(label) })
                }
            }
            FieldLabel("失分原因（选填）")
            FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                reasons.forEach { label ->
                    FilterChip(selected = reason == label, onClick = { reason = if (reason == label) "" else label },
                        label = { Text(label) })
                }
            }
            OutlinedTextField(note, { note = it.take(2000) }, minLines = 3, maxLines = 7,
                label = { Text("解题思路与检查点（选填）") }, placeholder = { Text("写下第一步和容易漏掉的条件") },
                shape = primaryShape, modifier = Modifier.fillMaxWidth().padding(top = 12.dp))
            Text("卸载会清除本机照片，请先在「数据同步」备份。", color = Muted, fontSize = 13.sp,
                modifier = Modifier.padding(vertical = 12.dp))
        }
        Button(onClick = {
            val fallback = subjects[subject].orEmpty() + " · " + LocalDate.ofEpochDay(draft.created)
            book.save(draft.copy(title = title.trim().ifEmpty { fallback }, subject = subject,
                reason = reason.ifEmpty { "未归类" }, note = note.trim(),
                lesson = if (subject == draft.subject) draft.lesson else ""))
        }, enabled = !book.busy && subject.isNotEmpty(), shape = primaryShape,
            modifier = Modifier.fillMaxWidth().padding(16.dp, 8.dp).height(50.dp)) {
            Text(if (subject.isEmpty()) "请选择科目" else if (editing) "保存修改" else "保存到错题本", fontSize = 16.sp)
        }
    }
    if (cancel) Confirm("放弃本次编辑？", if (editing) "保留原有照片和笔记。" else "尚未保存的照片和笔记将被移除。",
        "放弃", { cancel = false }, book::cancelEdit)
}

@Composable
fun ReviewCard(book: PhotoBook, card: Card, day: Long, go: (String) -> Unit) {
    var reveal by rememberSaveable { mutableStateOf(false) }
    var deleting by remember { mutableStateOf(false) }
    val back = { book.show(null) }
    BackHandler { back() }
    Column(Modifier.fillMaxSize().background(Color.White)) {
        PageBar("拍照错题", back) {
            IconButton(onClick = { book.edit(card) }) { Icon(Icons.Outlined.EditNote, "编辑") }
            IconButton(onClick = { deleting = true }) { Icon(Icons.Outlined.DeleteOutline, "删除") }
        }
        Column(Modifier.weight(1f).verticalScroll(rememberScrollState()).padding(16.dp)) {
            Text(subjects[card.subject].orEmpty() + "    ·    " + card.whenDue(day) + "    ·    ${card.level}/5", color = Blue, fontSize = 14.sp)
            Text(card.title, fontSize = 21.sp, fontWeight = FontWeight.Bold, lineHeight = 29.sp,
                modifier = Modifier.padding(vertical = 12.dp))
            Preview(book.image(card.id), 300)
            Text("点照片可放大。先独立重做，再对照思路。", color = Muted, fontSize = 14.sp, modifier = Modifier.padding(vertical = 12.dp))
            if (reveal) {
                Column(Modifier.fillMaxWidth().background(Paper, rounded).padding(16.dp)) {
                    Text("失分原因 · " + card.reason, fontWeight = FontWeight.Bold)
                    Text(card.note.ifBlank { "还没有解题笔记，可以点右上角编辑。" }, color = Ink,
                        modifier = Modifier.padding(top = 8.dp), lineHeight = 25.sp)
                    if (card.lesson.isNotBlank()) {
                        TextButton(onClick = { go("/lesson/${card.lesson}/") }) { Text("回看关联课时 →") }
                    }
                }
                if (!card.dueOn(day)) Text(if (card.learned) "已经完成五轮复习，仍可重新安排。" else "提前练习不会延长复习间隔。",
                    color = Muted, fontSize = 14.sp, modifier = Modifier.padding(vertical = 12.dp))
            }
        }
        Row(Modifier.fillMaxWidth().padding(16.dp, 8.dp), horizontalArrangement = Arrangement.spacedBy(12.dp)) {
            if (reveal) {
                OutlinedButton(onClick = { book.review(card, false, day) }, enabled = !book.busy,
                    modifier = Modifier.weight(1f).height(50.dp), shape = primaryShape) { Text("明天再练") }
            }
            Button(onClick = {
                when {
                    !reveal -> reveal = true
                    card.dueOn(day) -> book.review(card, true, day)
                    else -> back()
                }
            }, enabled = !book.busy, modifier = Modifier.weight(1f).height(50.dp), shape = primaryShape) {
                Text(when { !reveal -> "查看解题笔记"; card.dueOn(day) -> "独立做对"; else -> "返回错题本" })
            }
        }
    }
    if (deleting) Confirm("删除这道错题？", "应用内的照片和解题笔记将一起删除，无法恢复。", "删除",
        { deleting = false }, { deleting = false; book.delete(card.id) })
}
