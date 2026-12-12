package cn.yanyuan.study

import java.time.LocalDate

val subjects = linkedMapOf(
    "calculus" to "高等数学", "linear-algebra" to "线性代数", "probability" to "概率统计",
    "structures" to "数据结构", "architecture" to "计算机组成原理", "os" to "操作系统", "networks" to "计算机网络",
)
val reasons = listOf("概念混淆", "条件遗漏", "方法不熟", "计算失误", "时间不够")
val intervals = listOf(1, 3, 7, 15, 30)
fun today() = LocalDate.now().toEpochDay()

data class Source(val subject: String = "", val name: String = "", val lesson: String = "")
data class Card(
    val id: String, val subject: String, val title: String, val reason: String, val note: String,
    val lesson: String, val created: Long = today(), val due: Long = created + 1, val level: Int = 0,
) {
    val learned get() = level >= intervals.size
    val math get() = subject in subjects.keys.take(3)
    fun dueOn(day: Long) = !learned && due <= day
    fun reviewed(day: Long, correct: Boolean): Card {
        if (!correct) return copy(due = day + 1, level = 0)
        if (!dueOn(day)) return this
        val step = level + 1
        return copy(level = step, due = day + (intervals.getOrNull(step) ?: 0))
    }
}

enum class PhotoFilter(val label: String) {
    ALL("全部"), MATH("数学一"), CS("408"), LEARNED("已掌握")
}

data class PhotoSelection(val visible: List<Card>, val pending: List<Card>)

fun selectPhotos(cards: List<Card>, day: Long, filter: PhotoFilter, query: String): PhotoSelection {
    val words = query.trim().split(Regex("\\s+")).filter { it.isNotEmpty() }
    val visible = cards.filter { card ->
        val matches = when (filter) {
            PhotoFilter.MATH -> card.math
            PhotoFilter.CS -> !card.math
            PhotoFilter.LEARNED -> card.learned
            PhotoFilter.ALL -> true
        }
        if (!matches || words.isEmpty()) return@filter matches
        val fields = listOf(card.title, card.note, card.reason, subjects[card.subject].orEmpty(),
            if (card.math) "数学一" else "408")
        words.all { word -> fields.any { it.contains(word, ignoreCase = true) } }
    }.sortedBy { if (it.learned) Long.MAX_VALUE else it.due }
    return PhotoSelection(visible, visible.filter { it.dueOn(day) })
}
