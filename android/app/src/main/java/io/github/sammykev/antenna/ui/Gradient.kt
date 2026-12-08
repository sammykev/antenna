package io.github.sammykev.antenna.ui

import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color

/**
 * Orbix Studio design language: gradients and neon accents, adapting to dark/light mode.
 *
 * Core gradient system for backgrounds, CTAs and progress indicators.
 */

/** Deep navy background gradient (dark mode): top-to-bottom subtle darkening. */
private val BackgroundGradientDark = Brush.verticalGradient(
	colorStops = arrayOf(
		0.0f to Color(0xFF0F0F23),
		1.0f to Color(0xFF1E1B4B)
	)
)

/** Soft white-to-gray background gradient (light mode). */
private val BackgroundGradientLight = Brush.verticalGradient(
	colorStops = arrayOf(
		0.0f to Color(0xFFFAFAFC),
		1.0f to Color(0xFFEFF1F6)
	)
)

/** Theme-aware background gradient: follows the device dark/light setting. */
@Composable
fun backgroundGradient(): Brush = if (isSystemInDarkTheme()) BackgroundGradientDark else BackgroundGradientLight

/** Primary CTA gradient: electric violet to cyan. */
val PrimaryGradient = Brush.horizontalGradient(
	colorStops = arrayOf(
		0.0f to Color(0xFF7C3AED),
		1.0f to Color(0xFF06B6D4)
	)
)

/** Secondary gradient: neon purple to pink. */
val SecondaryGradient = Brush.horizontalGradient(
	colorStops = arrayOf(
		0.0f to Color(0xFFA855F7),
		1.0f to Color(0xFFEC4899)
	)
)

/** Progress bar gradient: violet to cyan. */
val ProgressGradient = Brush.horizontalGradient(
	colorStops = arrayOf(
		0.0f to Color(0xFF7C3AED),
		1.0f to Color(0xFF06B6D4)
	)
)

/** Hero fade gradient: transparent to the theme's background color. */
@Composable
fun heroFadeGradient(startFraction: Float = 0.3f): Brush {
	val endColor = if (isSystemInDarkTheme()) Color(0xFF0F0F23) else Color(0xFFFAFAFC)
	return Brush.verticalGradient(
		colorStops = arrayOf(
			0.0f to Color.Transparent,
			startFraction to Color.Transparent,
			1.0f to endColor
		)
	)
}

/** Orbix accent colors as constants. */
object OrbixColors {
	val Violet = Color(0xFF7C3AED)
	val Cyan = Color(0xFF06B6D4)
	val Pink = Color(0xFFEC4899)
	val Emerald = Color(0xFF10B981)
	val Red = Color(0xFFEF4444)

	val GlassBackground = Color(0x14FFFFFF) // rgba(255,255,255,0.08)
	val GlassBorder = Color(0x1FFFFFFF) // rgba(255,255,255,0.12)

	val TextPrimary = Color.White
	val TextSecondary = Color(0x99FFFFFF) // 60% opacity white

	// Light mode variants.
	val GlassBackgroundLight = Color(0x14000000) // rgba(0,0,0,0.08)
	val GlassBorderLight = Color(0x1F000000) // rgba(0,0,0,0.12)

	val TextPrimaryLight = Color(0xFF0F172A)
	val TextSecondaryLight = Color(0xFF64748B)
}

/** Theme-aware glass card background: translucent white in dark mode, translucent black in light mode. */
@Composable
fun glassBackground(): Color = if (isSystemInDarkTheme()) OrbixColors.GlassBackground else OrbixColors.GlassBackgroundLight

/** Theme-aware glass card border. */
@Composable
fun glassBorder(): Color = if (isSystemInDarkTheme()) OrbixColors.GlassBorder else OrbixColors.GlassBorderLight