package cn.yanyuan.study

import java.io.ByteArrayOutputStream
import java.io.IOException
import java.nio.file.Files
import java.security.KeyPairGenerator
import java.security.Signature
import java.util.zip.ZipEntry
import java.util.zip.ZipOutputStream
import org.junit.Assert.*
import org.junit.Test

class UpdateTest {
    private val hash = "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad"
    private val apk = Asset("Yanyuan-1.1.0.apk", 3, hash)
    private val content = Asset("Yanyuan-content-2.zip", 3, hash)
    private val release = Release("v1.1.0", "1.1.0", 4, 2, 3, "", apk, content)

    @Test fun independentRevisionsAndNoDowngrades() {
        assertTrue(release.newerApp(3))
        assertFalse(release.newerApp(4))
        assertFalse(release.newerApp(5))
        assertTrue(release.copy(tag = "content-2").newerLessons(4, 1))
        assertFalse(release.newerLessons(2, 1))
        assertFalse(release.newerLessons(4, 2))
        assertFalse(release.newerLessons(4, 3))
        assertThrows(IllegalArgumentException::class.java) { release.copy(tag = "../another") }
        assertThrows(IllegalArgumentException::class.java) { release.copy(app = content) }
        assertThrows(IllegalArgumentException::class.java) { content.copy(size = MAX_LESSONS + 1) }
    }

    @Test fun signedManifestMustMatchTheInstalledKeyAndExactPayload() {
        val gen = KeyPairGenerator.getInstance("RSA").apply { initialize(2048) }
        val key = gen.generateKeyPair()
        val value = "release".toByteArray()
        val signature = Signature.getInstance("SHA256withRSA").run {
            initSign(key.private)
            update(value)
            sign()
        }
        verifyPayload(value, signature, key.public)
        assertThrows(IllegalArgumentException::class.java) { verifyPayload(value + 1, signature, key.public) }
        assertThrows(IllegalArgumentException::class.java) { verifyPayload(value, signature, gen.generateKeyPair().public) }
    }

    @Test fun sizeAndDigestMustBothMatch() {
        val out = ByteArrayOutputStream()
        copyVerified("abc".byteInputStream(), out, apk)
        assertEquals("abc", out.toString())
        assertThrows(IOException::class.java) { copyVerified("a".byteInputStream(), out, apk) }
        assertThrows(IllegalArgumentException::class.java) { copyVerified("bad".byteInputStream(), out, apk) }
        assertThrows(IllegalArgumentException::class.java) { copyVerified("abcd".byteInputStream(), out, apk) }
    }

    @Test fun onlyTransportErrorsCanUseTheMirror() {
        val urls = listOf("primary", "mirror")
        assertEquals("mirror", fromSources(urls) { if (it == "primary") throw IOException() else it })
        assertThrows(IllegalArgumentException::class.java) {
            fromSources(urls) { if (it == "primary") throw IllegalArgumentException() else it }
        }
        assertThrows(IOException::class.java) { fromSources<String>(urls) { throw IOException() } }
    }

    private fun archive(entries: Set<String>) = ByteArrayOutputStream().apply {
        ZipOutputStream(this).use { zip ->
            entries.forEach {
                zip.putNextEntry(ZipEntry(it))
                zip.write("data".toByteArray())
                zip.closeEntry()
            }
        }
    }.toByteArray().inputStream()

    @Test fun verifyCompleteBoundedSiteBeforeActivation() {
        val parent = Files.createTempDirectory("lessons-test").toFile()
        val pages = requiredPages + "lesson/math/test/index.html" + "_astro/main.123.js"
        try {
            val full = parent.resolve("full")
            unpackLessons(archive(pages), full)
            assertEquals("data", full.resolve("index.html").readText())
            assertThrows(IllegalArgumentException::class.java) {
                unpackLessons(archive(pages - "daily/index.html"), parent.resolve("incomplete"))
            }
            assertThrows(IllegalArgumentException::class.java) {
                unpackLessons(archive(pages), parent.resolve("large"), limit = 5)
            }
            for (name in listOf("../outside", "/root", "a/../b", "a\\b", ".hidden")) {
                assertThrows(IllegalArgumentException::class.java) {
                    unpackLessons(archive(setOf(name)), parent.resolve("invalid"))
                }
            }
            assertFalse(parent.resolve("outside").exists())
        } finally {
            parent.deleteRecursively()
        }
    }
}
