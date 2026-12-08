package io.github.sammykev.antenna.ui

import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.interaction.collectIsPressedAsState
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.RowScope
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.unit.dp

/**
 * Neon gradient CTA button: violet-to-cyan gradient background.
 *
 * Primary action button with Orbix Studio's electric gradient aesthetic.
 */
@Composable
fun NeonButton(
	onClick: () -> Unit,
	modifier: Modifier = Modifier,
	content: @Composable RowScope.() -> Unit
) {
	val interaction = remember { MutableInteractionSource() }
	val pressed by interaction.collectIsPressedAsState()
	val scale by animateFloatAsState(if (pressed) 0.96f else 1f, tween(120), label = "neonPress")
	Button(
		onClick = onClick,
		modifier = modifier
			.graphicsLayer { scaleX = scale; scaleY = scale }
			.clip(RoundedCornerShape(16.dp))
			.background(PrimaryGradient),
		interactionSource = interaction,
		shape = RoundedCornerShape(16.dp),
		colors = ButtonDefaults.buttonColors(
			containerColor = Color.Transparent,
			contentColor = Color.White
		),
		contentPadding = ButtonDefaults.ContentPadding
	) {
		content()
	}
}

/**
 * Secondary neon button: purple-to-pink gradient.
 */
@Composable
fun SecondaryNeonButton(
	onClick: () -> Unit,
	modifier: Modifier = Modifier,
	content: @Composable RowScope.() -> Unit
) {
	Button(
		onClick = onClick,
		modifier = modifier,
		shape = RoundedCornerShape(16.dp),
		colors = ButtonDefaults.buttonColors(
			containerColor = OrbixColors.Violet.copy(alpha = 0.8f)
		)
	) {
		content()
	}
}

/**
 * Pill-shaped gradient chip for filters, categories, and tags.
 */
@Composable
fun GradientChip(
	selected: Boolean,
	onClick: () -> Unit,
	modifier: Modifier = Modifier,
	content: @Composable RowScope.() -> Unit
) {
	val backgroundColor = if (selected) OrbixColors.Violet.copy(alpha = 0.3f) else Color.Transparent
	val borderColor = if (selected) OrbixColors.Cyan else glassBorder()

	Row(
		modifier = modifier
			.clip(RoundedCornerShape(20.dp))
			.background(backgroundColor)
			.border(1.dp, borderColor, RoundedCornerShape(20.dp))
			.clickable(onClick = onClick),
		verticalAlignment = Alignment.CenterVertically,
		content = content
	)
}