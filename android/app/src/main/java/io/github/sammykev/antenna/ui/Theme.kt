package io.github.sammykev.antenna.ui

import android.os.Build
import androidx.compose.foundation.isSystemInDarkTheme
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
import androidx.compose.material3.dynamicLightColorScheme
import androidx.compose.material3.lightColorScheme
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

/** Orbix Studio dark scheme: deep navy background with neon cyan/violet accents. */
private val AntennaScheme = darkColorScheme(
    primary = OrbixColors.Cyan, onPrimary = Color.Black,
    background = Color(0xFF0F0F23), surface = Color(0xFF0F0F23),
    surfaceVariant = Color(0xFF1E1B4B),
    surfaceContainer = Color(0xFF16181E),
    surfaceContainerHigh = Color(0xFF1E2129),
    surfaceContainerLow = Color(0xFF0B0C10),
    secondaryContainer = OrbixColors.Violet.copy(alpha = 0.3f),
    onSurfaceVariant = OrbixColors.TextSecondary,
    outlineVariant = OrbixColors.GlassBorder,
)

/** Orbix Studio light scheme: clean white/soft gray with the same violet/cyan accents. */
private val AntennaLightScheme = lightColorScheme(
    primary = OrbixColors.Violet, onPrimary = Color.White,
    background = Color(0xFFFAFAFC), surface = Color.White,
    surfaceVariant = Color(0xFFF0F2F7),
    surfaceContainer = Color.White,
    surfaceContainerHigh = Color(0xFFF5F6FA),
    surfaceContainerLow = Color(0xFFFAFAFC),
    secondaryContainer = OrbixColors.Violet.copy(alpha = 0.15f),
    onSurfaceVariant = Color(0xFF64748B),
    outlineVariant = Color(0x1F000000),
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
 // Body text: M3's 14 sp is too small for episode plots, cast lists and meta lines — bump for readability.
 bodyLarge = TextStyle(fontSize = 16.sp, lineHeight = 24.sp),
 bodyMedium = TextStyle(fontSize = 15.sp, lineHeight = 22.sp),
 bodySmall = TextStyle(fontSize = 14.sp, lineHeight = 20.sp),
 labelLarge = TextStyle(fontSize = 14.sp, lineHeight = 20.sp, fontWeight = FontWeight.Medium),
 labelMedium = TextStyle(fontSize = 13.sp, lineHeight = 18.sp, fontWeight = FontWeight.Medium),
)

/**
 * Orbix Studio adaptive theme: follows the device's dark/light setting.
 *
 * The branded palettes are used in both modes so the violet/cyan Orbix look is guaranteed;
 * wallpaper-derived dynamic colour washed out the brand accents and text contrast.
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
    MaterialTheme(
        colorScheme = if (isSystemInDarkTheme()) AntennaScheme else AntennaLightScheme,
        typography = AntennaTypography,
        shapes = AntennaShapes,
        content = content,
    )
}

/** Secondary text colour that reads on both the dark and the light background. */
@Composable
fun muted(): Color = if (isSystemInDarkTheme()) Muted else Color(0xFF64748B)