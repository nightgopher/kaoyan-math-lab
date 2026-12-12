package cn.yanyuan.study

import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.*
import java.text.DateFormat
import java.util.Date
import java.util.Locale

private fun sizeOf(file: Asset) = String.format(Locale.CHINA, "%.1f MB", file.size / 1048576.0)

@OptIn(ExperimentalMaterial3Api::class)
@Composable
internal fun UpdateSheet(model: Updates, install: () -> Unit) {
    val release = model.release
    val busy = model.busy
    val available = model.available
    val shape = RoundedCornerShape(14.dp)
    var confirm by remember { mutableStateOf<String?>(null) }
    val close = { if (model.canClose) model.visible = false }
    ModalBottomSheet(onDismissRequest = close, containerColor = Color.White,
        sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true,
            confirmValueChange = { it != SheetValue.Hidden || model.canClose })) {
        Column(Modifier.fillMaxWidth().verticalScroll(rememberScrollState())
            .padding(start = 22.dp, end = 22.dp, bottom = 22.dp),
            verticalArrangement = Arrangement.spacedBy(14.dp)) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Text("应用与题库更新", Modifier.weight(1f), color = Ink, fontSize = 22.sp, fontWeight = FontWeight.Bold)
                IconButton(onClick = close, enabled = model.canClose) { Icon(Icons.Outlined.Close, "关闭更新") }
            }
            Column(Modifier.fillMaxWidth().background(Tint, shape).padding(16.dp),
                verticalArrangement = Arrangement.spacedBy(7.dp)) {
                Text("燕园自习室  ${BuildConfig.VERSION_NAME}   ·   题库第 ${model.store.revision} 版",
                    color = Blue, fontSize = 16.sp, fontWeight = FontWeight.Bold)
                Text(when {
                    busy != null -> busy
                    model.message != null -> model.message.orEmpty()
                    available -> listOfNotNull(
                        if (model.appAvailable) "应用 ${release?.version}" else null,
                        if (model.lessonsAvailable) "题库第 ${release?.revision} 版" else null
                    ).joinToString("、") + " 可更新"
                    release != null -> "应用和题库均已是最新版本"
                    model.checked != 0L -> "上次检查 " + DateFormat.getDateTimeInstance(DateFormat.SHORT, DateFormat.SHORT).format(Date(model.checked))
                    else -> "可分别更新应用和离线学习资料"
                }, fontSize = 14.sp, lineHeight = 21.sp, color = Ink)
                if (busy != null) {
                    if (model.progress < 0) LinearProgressIndicator(Modifier.fillMaxWidth())
                    else {
                        LinearProgressIndicator(progress = { model.progress / 100f }, modifier = Modifier.fillMaxWidth())
                        Text("${model.progress}%", color = Blue, fontSize = 13.sp)
                    }
                }
            }
            if (release != null && available) {
                if (release.notes.isNotBlank()) Text(release.notes, fontSize = 14.sp, lineHeight = 22.sp, color = Ink)
                if (model.appAvailable) {
                    Button(onClick = { if (model.installerReady) install() else model.download(true) },
                        enabled = busy == null, modifier = Modifier.fillMaxWidth().heightIn(min = 52.dp), shape = shape) {
                        Text(if (model.installerReady) "安装更新" else "下载应用 ${release.version} · ${sizeOf(release.app)}")
                    }
                }
                if (model.lessonsAvailable) {
                    OutlinedButton(onClick = { confirm = "update" }, enabled = busy == null,
                        modifier = Modifier.fillMaxWidth().heightIn(min = 52.dp), shape = shape) {
                        Text("仅更新题库 · ${sizeOf(release.content)}")
                    }
                } else if (release.revision > model.store.revision) {
                    Text("本次题库需要新版应用，请先安装应用更新。", color = Muted, fontSize = 14.sp)
                }
            }
            Row(verticalAlignment = Alignment.CenterVertically) {
                Column(Modifier.weight(1f).padding(end = 12.dp)) {
                    Text("自动检查更新", fontSize = 16.sp, color = Ink, fontWeight = FontWeight.SemiBold)
                    Text("启动时自动检查，每 24 小时一次。确认后才下载。", fontSize = 13.sp, lineHeight = 19.sp, color = Muted)
                }
                Switch(checked = model.automatic, onCheckedChange = model::toggle)
            }
            HorizontalDivider(color = Line)
            Text("更新只联网获取版本和文件。打卡、笔记和照片保存在本机，断网也能学习。",
                fontSize = 13.sp, lineHeight = 20.sp, color = Muted)
            Row(verticalAlignment = Alignment.CenterVertically, modifier = Modifier.fillMaxWidth()) {
                if (model.store.directory != null) {
                    TextButton(onClick = { confirm = "restore" }, enabled = busy == null) { Text("恢复内置题库") }
                }
                Spacer(Modifier.weight(1f))
                Button(onClick = { if (busy == null) model.checkLatest(true) else model.cancel() },
                    enabled = !model.reloading, shape = shape, modifier = Modifier.heightIn(min = 48.dp)) {
                    Text(if (busy == null) "检查更新" else "取消")
                }
            }
        }
    }
    if (confirm != null) {
        val restore = confirm == "restore"
        AlertDialog(onDismissRequest = { confirm = null },
            title = { Text(if (restore) "恢复内置题库？" else "更新离线题库？") },
            text = { Text("完成后会重新载入当前页面。请先保存正在填写的内容。学习记录和照片都会保留。") },
            confirmButton = { TextButton(onClick = {
                confirm = null
                if (restore) model.restore() else model.download(false)
            }) { Text(if (restore) "恢复并重载" else "下载并重载") } },
            dismissButton = { TextButton(onClick = { confirm = null }) { Text("稍后") } })
    }
}
