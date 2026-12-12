plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
    id("org.jetbrains.kotlin.plugin.compose")
}

// 单独构建应用资源，网页预览使用的 dist 不受影响。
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
        versionCode = 2
        versionName = "1.0.1"
        vectorDrawables.useSupportLibrary = true
        resourceConfigurations += listOf("zh", "en")
    }
    sourceSets["main"].assets.srcDir(offline)
    androidResources { ignoreAssetsPattern = "!.svn:!.git:.*:!CVS:!thumbs.db:!picasa.ini:!*~" }
    buildFeatures { compose = true }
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
