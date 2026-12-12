import groovy.json.JsonOutput
import java.security.PrivateKey
import java.security.KeyStore
import java.security.MessageDigest
import java.security.Signature
import java.util.Base64
import java.util.zip.ZipEntry
import java.util.zip.ZipOutputStream

plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
    id("org.jetbrains.kotlin.plugin.compose")
}

// 单独构建应用资源，网页预览使用的 dist 不受影响。
val lessonVersion = 1
val minimumReader = 4
val site = rootProject.projectDir.parentFile
val offline = layout.buildDirectory.dir("generated/siteAssets")
val packageLessons by tasks.registering(Exec::class) {
    workingDir(site)
    inputs.files(fileTree(site) {
        include("src/**", "public/**", "astro.config.mjs", "package*.json", "android/bundle.mjs")
    })
    outputs.dir(offline)
    commandLine("node", "android/bundle.mjs", offline.get().dir("www").asFile.absolutePath)
}
android {
    namespace = "cn.yanyuan.study"
    compileSdk = 35
    defaultConfig {
        applicationId = "cn.yanyuan.study"
        minSdk = 28
        targetSdk = 35
        versionCode = 4
        versionName = "1.1.0"
        buildConfigField("int", "LESSON_VERSION", lessonVersion.toString())
        vectorDrawables.useSupportLibrary = true
        resourceConfigurations += listOf("zh", "en")
    }
    sourceSets["main"].assets.srcDir(offline)
    androidResources { ignoreAssetsPattern = "!.svn:!.git:.*:!CVS:!thumbs.db:!picasa.ini:!*~" }
    buildFeatures { compose = true; buildConfig = true }
    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    buildTypes {
        // 仅供个人侧载，正式发布需单独配置发布签名。
        create("local") {
            initWith(getByName("release"))
            signingConfig = signingConfigs.getByName("debug")
            isDebuggable = false
            isMinifyEnabled = true
            isShrinkResources = true
            proguardFiles(getDefaultProguardFile("proguard-android-optimize.txt"))
            matchingFallbacks += "release"
        }
    }
}
kotlin { jvmToolchain(17) }
tasks.named("preBuild") { dependsOn(packageLessons) }
dependencies {
    implementation("org.jetbrains.kotlinx:kotlinx-coroutines-android:1.9.0")
    implementation("androidx.core:core-ktx:1.15.0")
    implementation("androidx.activity:activity-compose:1.9.3")
    implementation("androidx.lifecycle:lifecycle-viewmodel-ktx:2.8.7")
    implementation(platform("androidx.compose:compose-bom:2024.10.01"))
    implementation("androidx.compose.material3:material3")
    implementation("androidx.compose.material:material-icons-extended")
    implementation("androidx.compose.foundation:foundation")
    testImplementation("junit:junit:4.13.2")
}

// 内容版复用已发布的原 APK。新应用版和内容版使用同一份可验证的发布清单。
val publishedApk = providers.gradleProperty("publishedApk")
val updateNotes = providers.gradleProperty("updateNotes").orElse("更新应用与离线学习资料")
val appVersion = android.defaultConfig.versionName!!
val code = android.defaultConfig.versionCode!!
val signing = android.signingConfigs.getByName("debug")
val output = layout.buildDirectory.dir("updates")
tasks.register("prepareUpdates") {
    dependsOn(if (publishedApk.isPresent) "packageLessons" else "assembleLocal")
    doLast {
        val contentOnly = publishedApk.isPresent
        val tag = if (contentOnly) "content-$lessonVersion" else "v$appVersion"
        val dir = output.get().asFile.resolve(tag).apply { mkdirs() }
        val apk = dir.resolve("Yanyuan-$appVersion.apk")
        val source = if (contentOnly) rootProject.file(publishedApk.get())
            else project.layout.buildDirectory.file("outputs/apk/local/app-local.apk").get().asFile
        require(source.canonicalFile != apk.canonicalFile && code >= minimumReader)
        val www = offline.get().asFile.resolve("www")
        require(!www.resolve("circuit").exists()) { "请在仅含已确认发布内容的源码中打包" }
        source.copyTo(apk, overwrite = true)
        val lessons = dir.resolve("Yanyuan-content-$lessonVersion.zip")
        ZipOutputStream(lessons.outputStream().buffered()).use { zip ->
            www.walkTopDown().filter { it.isFile }.sortedBy { it.path }.forEach { file ->
                val path = file.relativeTo(www).invariantSeparatorsPath
                zip.putNextEntry(ZipEntry(path).apply { time = 0L })
                file.inputStream().use { it.copyTo(zip) }
                zip.closeEntry()
            }
        }
        fun asset(file: File): Map<String, Any> {
            val digest = MessageDigest.getInstance("SHA-256")
            file.inputStream().use { input ->
                val buf = ByteArray(65536)
                while (true) {
                    val n = input.read(buf)
                    if (n < 0) break
                    digest.update(buf, 0, n)
                }
            }
            val hash = digest.digest().joinToString("") { "%02x".format(it) }
            dir.resolve(file.name + ".sha256").writeText("$hash  ${file.name}\n")
            return mapOf("name" to file.name, "size" to file.length(), "sha256" to hash)
        }
        val payload = JsonOutput.toJson(mapOf(
            "schema" to 1, "package" to android.defaultConfig.applicationId, "tag" to tag,
            "version" to appVersion, "code" to code, "notes" to updateNotes.get().take(600),
            "revision" to lessonVersion, "minCode" to minimumReader,
            "app" to asset(apk), "content" to asset(lessons)
        )).toByteArray()
        val store = KeyStore.getInstance(signing.storeFile!!, signing.storePassword!!.toCharArray())
        val signer = Signature.getInstance("SHA256withRSA")
        signer.initSign(store.getKey(signing.keyAlias, signing.keyPassword!!.toCharArray()) as PrivateKey)
        signer.update(payload)
        val base64 = Base64.getEncoder()
        dir.resolve("update.json").writeText(JsonOutput.toJson(mapOf(
            "payload" to base64.encodeToString(payload), "signature" to base64.encodeToString(signer.sign())
        )))
        println("Prepared $tag in $dir")
    }
}
