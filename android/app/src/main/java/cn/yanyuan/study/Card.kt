package cn.yanyuan.study

import java.time.LocalDate

val subjects = linkedMapOf(
    "calculus" to "高等数学", "linear-algebra" to "线性代数", "probability" to "概率统计",
    "structures" to "数据结构", "architecture" to "计算机组成原理", "os" to "操作系统", "networks" to "计算机网络",
    "english" to "英语一", "politics" to "思想政治理论",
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
    val math get() = subject in listOf("calculus", "linear-algebra", "probability")
    val cs get() = subject in listOf("structures", "architecture", "os", "networks")
    fun dueOn(day: Long) = !learned && due <= day
    fun reviewed(day: Long, correct: Boolean): Card {
        if (!correct) return copy(due = day + 1, level = 0)
        if (!dueOn(day)) return this
        val step = level + 1
        return copy(level = step, due = day + (intervals.getOrNull(step) ?: 0))
    }
}

enum class PhotoFilter(val label: String) {
    ALL("全部"), MATH("数学一"), CS("408"), ENGLISH("英语一"), POLITICS("政治"), LEARNED("已掌握")
}

data class PhotoSelection(val visible: List<Card>, val pending: List<Card>)

fun selectPhotos(cards: List<Card>, day: Long, filter: PhotoFilter, query: String): PhotoSelection {
    val words = query.trim().split(Regex("\\s+")).filter { it.isNotEmpty() }
    val visible = cards.filter { card ->
        val matches = when (filter) {
            PhotoFilter.MATH -> card.math
            PhotoFilter.CS -> card.cs
            PhotoFilter.ENGLISH -> card.subject == "english"
            PhotoFilter.POLITICS -> card.subject == "politics"
            PhotoFilter.LEARNED -> card.learned
            PhotoFilter.ALL -> true
        }
        if (!matches || words.isEmpty()) return@filter matches
        val fields = listOf(card.title, card.note, card.reason, subjects[card.subject].orEmpty(),
            when {
                card.math -> "数学一"
                card.cs -> "408"
                else -> ""
            })
        words.all { word -> fields.any { it.contains(word, ignoreCase = true) } }
    }.sortedBy { if (it.learned) Long.MAX_VALUE else it.due }
    return PhotoSelection(visible, visible.filter { it.dueOn(day) })
}
