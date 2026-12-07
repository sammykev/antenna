package io.github.sammykev.antenna.ui

import android.os.Build
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.ripple.RippleAlpha
import androidx.compose.material3.ColorScheme
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.LocalRippleConfiguration
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.RippleConfiguration
import androidx.compose.material3.Shapes
import androidx.compose.material3.Typography
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.dynamicDarkColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

// The brand's own palette, used below Android 12 (and wherever dynamic color is unavailable).
val Accent = Color(0xFF4F7CFF)
val Background = Color(0xFF0B0C10)
val Surface = Color(0xFF16181E)
val SurfaceHigh = Color(0xFF1E2129)
val Stroke = Color(0x14FFFFFF)
val Muted = Color(0xA6FFFFFF)
val Live = Color(0xFFFF453A)
val Gold = Color(0xFFFFC531)

/** The branded dark scheme: a near-black stage, raised cards, artwork first (as on Windows). */
private val AntennaScheme = darkColorScheme(
    primary = Accent, onPrimary = Color.White, background = Background, surface = Background, surfaceVariant = Surface,
    surfaceContainer = Surface, surfaceContainerHigh = SurfaceHigh, surfaceContainerLow = Background,
    secondaryContainer = Accent.copy(alpha = 0.3f), onSurfaceVariant = Muted, outlineVariant = Stroke,
)

/**
 * Expressive shapes: extra-large rounded corners on cards, sheets and dialogs, so surfaces read as soft
 * and friendly rather than boxed in.
 */
private val AntennaShapes = Shapes(
    extraSmall = RoundedCornerShape(8.dp),
    small = RoundedCornerShape(12.dp),
    medium = RoundedCornerShape(18.dp),
    large = RoundedCornerShape(24.dp),
    extraLarge = RoundedCornerShape(28.dp),
)

private val base = Typography()

/**
 * Expressive type: the M3 scheme with a larger, tighter-tuned display scale, so page titles stand well
 * above shelf headings and body text.
 */
private val AntennaTypography = base.copy(
    // Page titles, like a large title on Apple platforms.
    displaySmall = TextStyle(fontSize = 38.sp, lineHeight = 44.sp, fontWeight = FontWeight.Bold, letterSpacing = (-0.5).sp),
    headlineLarge = TextStyle(fontSize = 32.sp, lineHeight = 38.sp, fontWeight = FontWeight.Bold),
    // Shelf headings ("Continue watching").
    titleLarge = TextStyle(fontSize = 21.sp, lineHeight = 26.sp, fontWeight = FontWeight.SemiBold),
)

/**
 * Dark, whatever the phone's theme: it's a video player.
 *
 * On Android 12+, the palette comes from Material You: the wallpaper's colours run through dark tonal
 * palettes, so the app follows the system while staying dark. Below 12 (or where dynamic colour is
 * unavailable), the branded palette above is used.
 */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun AntennaTheme(content: @Composable () -> Unit) {
    val tv = LocalContext.current.isTv()
    // On a TV, buttons, chips and rows under the remote's focus are lit clearly (a phone's focus tint is barely visible).
    val ripple = if (tv) RippleConfiguration(Color.White, RippleAlpha(0.16f, 0.28f, 0.12f, 0.24f)) else RippleConfiguration()
    CompositionLocalProvider(LocalTv provides tv, LocalRippleConfiguration provides ripple) { Themed(content) }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun Themed(content: @Composable () -> Unit) {
    val context = LocalContext.current
    // dynamicDarkColorScheme needs Android 12; below it, the branded palette.
    val scheme: ColorScheme =
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S)
            dynamicDarkColorScheme(context)
        else AntennaScheme
    MaterialTheme(
        colorScheme = scheme,
        typography = AntennaTypography,
        shapes = AntennaShapes,
        content = content,
    )
}