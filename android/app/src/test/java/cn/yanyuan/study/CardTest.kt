package cn.yanyuan.study

import java.time.LocalDate
import org.junit.Assert.*
import org.junit.Test

class CardTest {
    private val day = LocalDate.of(2026,12,31).toEpochDay()
    private val first = Card("id","os","分页","条件遗漏","页大小先换算","os/pages/basic", created=day)

    @Test fun earlyCorrectKeepsDateAndStage() {
        assertFalse(first.dueOn(day))
        assertEquals(day+1, first.due)
        assertEquals(first, first.reviewed(day,true))
    }

    @Test fun spacedPracticeRetainsPhotoAndNotesAfterGraduation() {
        var c = first
        for (interval in listOf(3,7,15,30)) {
            val now = c.due
            assertTrue(c.dueOn(now))
            c = c.reviewed(now,true)
            assertEquals(now + interval, c.due)
            assertFalse(c.dueOn(now))
        }
        c = c.reviewed(c.due,true)
        assertTrue(c.learned)
        assertFalse(c.dueOn(day+999))
        assertEquals(first.note, c.note)
        assertEquals(first.id, c.id)
    }

    @Test fun missedQuestionCanAlwaysBeReactivated() {
        val day2 = day+22
        val reset = first.copy(level=5).reviewed(day2,false)
        assertEquals(0,reset.level)
        assertEquals(day2+1,reset.due)
        assertEquals(first.lesson, reset.lesson)
    }

    @Test fun allSevenSubjectsAreClassified() {
        assertEquals(setOf("calculus","linear-algebra","probability"), subjects.keys.filter { first.copy(subject=it).math }.toSet())
        assertEquals(setOf("structures","architecture","os","networks"), subjects.keys.filterNot { first.copy(subject=it).math }.toSet())
    }
}
