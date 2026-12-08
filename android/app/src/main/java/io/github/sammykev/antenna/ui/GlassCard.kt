package io.github.sammykev.antenna.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxScope
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp

/**
 * Glassmorphic card: frosted glass effect with translucent background and subtle border.
 *
 * Inspired by Orbix Studio's finance app design — layered depth, vibrant backgrounds,
 * soft rounded corners.
 */
@Composable
fun GlassCard(
	modifier: Modifier = Modifier,
	cornerRadius: Dp = 16.dp,
	borderWidth: Dp = 1.dp,
	content: @Composable BoxScope.() -> Unit
) {
	val shape = RoundedCornerShape(cornerRadius)
	Box(
		modifier = modifier
			.clip(shape)
			.background(glassBackground(), shape)
			.border(borderWidth, glassBorder(), shape),
		content = content
	)
}

/**
 * Elevated glass card with stronger background for hero sections and modals.
 * Adapts to dark/light mode: deep navy in dark, near-white in light.
 */
@Composable
fun ElevatedGlassCard(
	modifier: Modifier = Modifier,
	cornerRadius: Dp = 28.dp,
	content: @Composable BoxScope.() -> Unit
) {
	val elevatedBackground = if (isSystemInDarkTheme()) Color(0xD9161A24) else Color(0xD9FFFFFF)
	val shape = RoundedCornerShape(cornerRadius)
	Box(
		modifier = modifier
			.clip(shape)
			.background(elevatedBackground, shape)
			.border(1.dp, glassBorder(), shape),
		content = content
	)
}