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

    @Test fun mathAndCSAreExplicitlyClassified() {
        assertEquals(setOf("calculus","linear-algebra","probability"), subjects.keys.filter { first.copy(subject=it).math }.toSet())
        assertEquals(setOf("structures","architecture","os","networks"), subjects.keys.filter { first.copy(subject=it).cs }.toSet())
    }

    @Test fun dueQueueFollowsSubjectOrderAndReviewOutcome() {
        val early = first.copy(id="early", due=day-1)
        val later = first.copy(id="later", due=day)
        val math = first.copy(id="math", subject="calculus", due=day-2)
        val learned = first.copy(id="known", due=day-5, level=5)
        val cards = listOf(first, math, later, early, learned)
        val cs = selectPhotos(cards, day, PhotoFilter.CS, "")
        assertEquals(listOf(early, later, first, learned), cs.visible)
        assertEquals(listOf(early, later), cs.pending)
        assertEquals(listOf(math), selectPhotos(cards, day, PhotoFilter.MATH, "").pending)
        val after = cards.map { if (it == early) it.reviewed(day,true) else it }
        assertEquals(listOf(later), selectPhotos(after, day, PhotoFilter.CS, "").pending)
        val graduated = selectPhotos(cards, day, PhotoFilter.LEARNED, "")
        assertEquals(listOf(learned), graduated.visible)
        assertTrue(graduated.pending.isEmpty())
    }

    @Test fun publicSubjectsDoNotAppearIn408() {
        val en = first.copy(id="en", subject="english")
        val politics = first.copy(id="p", subject="politics")
        val cards = listOf(en, politics)
        assertTrue(selectPhotos(cards, day, PhotoFilter.CS, "").visible.isEmpty())
        assertTrue(selectPhotos(cards, day, PhotoFilter.ALL, "408").visible.isEmpty())
        assertEquals(listOf(en), selectPhotos(cards, day+1, PhotoFilter.ENGLISH, "英语").pending)
        assertEquals(listOf(politics), selectPhotos(cards, day+1, PhotoFilter.POLITICS, "政治").pending)
    }

    @Test fun searchCombinesNoteTitleSubjectAndReasonWithoutChangingCards() {
        val cpu = first.copy(id="cpu", subject="architecture", title="Cache 映射", note="组号和块号")
        val cards = listOf(first, cpu)
        val day2 = day+1
        val result = selectPhotos(cards, day2, PhotoFilter.ALL, " 408  组成  cache 块号  条件遗漏 ")
        assertEquals(listOf(cpu), result.pending)
        assertEquals(listOf(first), selectPhotos(cards, day2, PhotoFilter.CS, "换算").visible)
        assertTrue(selectPhotos(cards, day2, PhotoFilter.MATH, "Cache").pending.isEmpty())
        assertEquals(cards, selectPhotos(cards, day2, PhotoFilter.ALL, "  ").pending)
    }
}
