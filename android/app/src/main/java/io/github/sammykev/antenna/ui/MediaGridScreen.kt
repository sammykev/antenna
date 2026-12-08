package io.github.sammykev.antenna.ui

import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.ui.input.nestedscroll.nestedScroll
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.foundation.lazy.grid.itemsIndexed
import androidx.compose.foundation.lazy.grid.rememberLazyGridState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.DropdownMenu
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.LargeTopAppBar
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.material3.TopAppBarDefaults
import androidx.compose.material3.rememberTopAppBarState
import androidx.compose.ui.graphics.Color
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.lifecycle.viewmodel.compose.viewModel
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import io.github.sammykev.antenna.Services
import io.github.sammykev.antenna.data.LibraryEntry
import io.github.sammykev.antenna.data.MediaKind
import io.github.sammykev.antenna.data.WatchRecord
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext

private const val GRID_PAGE = 120

/** Movies or series as a poster grid, with category chips (continue watching and favourites first) and search. */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun MediaGridScreen(kind: MediaKind, open: (LibraryEntry) -> Unit) {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    val version by Services.libraryVersion.collectAsState()
    val noun = if (kind == MediaKind.Movie) "movies" else "series"
    val prefKey = if (kind == MediaKind.Movie) "movies.group" else "series.group"
    val prefs = remember { context.getSharedPreferences("antenna", 0) }
    var query by rememberSaveable { mutableStateOf("") }
    val search = debounced(query)
    // Kept while the screen is in the back stack, so Back (from a film or series) returns to the same place.
    val state: MediaGridState = viewModel(key = "grid-${kind.name}")
    var chips by state::chips
    var chip by state::chip
    val rows = state.rows
    var loading by remember { mutableStateOf(false) }
    var exhausted by state::exhausted
    // Year + blockbuster filter: years parsed from titles, newest first; blockbuster = IMDb ≥ 7 or RT ≥ 60.
    var year by remember { mutableStateOf<Int?>(null) }
    var blockbusters by remember { mutableStateOf(false) }
    var years by remember { mutableStateOf<List<Int>>(emptyList()) }
    // Language filter: languages tagged in the group or title ("IR - PERSIAN SUB/DUB", "|EN|").
    var language by remember { mutableStateOf<String?>(null) }
    var languages by remember { mutableStateOf<List<String>>(emptyList()) }

    LaunchedEffect(version, kind) {
        val lib = Services.library
        years = withContext(Dispatchers.IO) { lib.getYears(kind) }
        languages = withContext(Dispatchers.IO) { lib.getLanguages(kind) }
    }

    LaunchedEffect(version) {
        if (state.chipsFor == version) return@LaunchedEffect
        state.chipsFor = version
        val lib = Services.library
        val (groups, favs, resumable) = withContext(Dispatchers.IO) {
            Triple(lib.getGroups(kind), lib.getFavourites(kind).isNotEmpty(),
                kind == MediaKind.Movie && lib.getHistory(200).any { it.kind == MediaKind.Movie && it.isResumable })
        }
        chips = buildList {
            if (resumable) add(GroupChip("Continue watching", null, continueWatching = true))
            if (favs) add(GroupChip("★ Favourites", null, favourites = true))
            add(GroupChip(if (kind == MediaKind.Movie) "All movies" else "All series", null))
            groups.forEach { add(GroupChip(it.ifEmpty { "Other" }, it)) }
        }
        chip = chips.firstOrNull { it.name == (chip?.name ?: prefs.getString(prefKey, null)) } ?: chips.first()
    }

    fun load(reset: Boolean) {
        if (loading || (!reset && exhausted)) return
        loading = true
        val current = chip
        val offset = if (reset) 0 else rows.size
        scope.launch {
            val page = withContext(Dispatchers.IO) {
                val lib = Services.library
                // Films show how far you got; series progress is per episode, on the series page.
                val history: Map<Pair<String, String>, WatchRecord> = if (kind == MediaKind.Movie)
                    lib.getHistory(500).filter { it.kind == MediaKind.Movie }.associateBy { it.sourceId to it.externalId } else emptyMap()
                val entries = when {
                    language != null -> lib.getItemsByLanguage(kind, language!!, year, blockbusters)
                    year != null -> lib.getItemsByYear(kind, year!!, blockbusters)
                    search.isNotBlank() -> lib.search(search, kind, GRID_PAGE)
                    current?.continueWatching == true -> history.values.filter { it.isResumable }.sortedByDescending { it.watchedAt }
                        .mapNotNull { lib.getItem(it.sourceId, it.externalId, kind) }
                    current?.favourites == true -> lib.getFavourites(kind)
                    else -> lib.getItems(kind, group = current?.group, limit = GRID_PAGE, offset = offset)
                }
                entries.map { e -> e to (history[e.item.sourceId to e.item.externalId]?.takeIf { it.isResumable }?.progress ?: 0f) }
            }
            if (reset) rows.clear()
            rows.addAll(page)
            exhausted = page.size < GRID_PAGE || search.isNotBlank() || year != null || language != null || current?.favourites == true || current?.continueWatching == true
            loading = false
        }
    }

    LaunchedEffect(chip, search, version, year, blockbusters, language) {
        if (chip == null) return@LaunchedEffect
        val key = listOf(chip?.name, search, version, year, blockbusters, language)
        if (state.loadedFor == key && rows.isNotEmpty()) return@LaunchedEffect
        state.loadedFor = key
        loading = false
        load(reset = true)
    }

    val gridState = rememberLazyGridState()
    LoadMoreEffect(gridState) { load(reset = false) }

    // A large top app bar that shrinks as the grid scrolls, the expressive way to open a list screen.
    val scrollBehavior = TopAppBarDefaults.exitUntilCollapsedScrollBehavior(rememberTopAppBarState())
    Scaffold(topBar = {
        LargeTopAppBar(
            title = { Text(if (kind == MediaKind.Movie) "Movies" else "Series") },
            scrollBehavior = scrollBehavior,
            windowInsets = WindowInsets(0, 0, 0, 0),
            colors = TopAppBarDefaults.topAppBarColors(containerColor = Color.Transparent, scrolledContainerColor = MaterialTheme.colorScheme.surface),
        )
    }) { inner ->
        Column(Modifier.padding(inner).fillMaxSize()) {
            SearchField(query, { query = it }, "Search $noun")
            if (chips.isNotEmpty()) ChipRow(chips, chip, { it.name }) {
                chip = it
                prefs.edit().putString(prefKey, it.name).apply()
            }
            // Language + year dropdowns and the blockbuster toggle: filters combine, whatever category is picked.
            if (languages.isNotEmpty() || years.isNotEmpty()) Row(
                Modifier.fillMaxWidth().padding(horizontal = 16.dp, vertical = 4.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                if (languages.isNotEmpty()) LanguageDropdown(languages, language) { language = it }
                if (years.isNotEmpty()) YearDropdown(years, year) { year = it }
                OrbixChip(selected = blockbusters, onClick = { blockbusters = !blockbusters }, text = "★ Blockbusters")
            }
            // The whole grid cross-fades (300ms) when the category or search changes.
            AnimatedContent(
                targetState = listOf(chip?.name ?: "", search, year, blockbusters, language),
                transitionSpec = { fadeIn(tween(300)) togetherWith fadeOut(tween(300)) },
                label = "grid",
            ) { _ ->
                Box(Modifier.fillMaxSize().nestedScroll(scrollBehavior.nestedScrollConnection)) {
                    LazyVerticalGrid(GridCells.Adaptive(112.dp), state = gridState, contentPadding = PaddingValues(start = 16.dp, end = 16.dp, top = 8.dp, bottom = 24.dp),
                        horizontalArrangement = Arrangement.spacedBy(12.dp), verticalArrangement = Arrangement.spacedBy(18.dp),
                        modifier = Modifier.fillMaxSize()) {
                        // The index too: playlists can list the same film twice, and a repeated key crashes the grid.
                        itemsIndexed(rows, key = { i, r -> "$i|" + r.first.item.sourceId + "|" + r.first.item.externalId }) { _, (entry, progress) ->
                            PosterCard(entry, width = null, progress = progress) { open(entry) }
                        }
                    }
                    if (rows.isEmpty() && !loading) EmptyText(when {
                        language != null && year != null && blockbusters -> "No $language blockbusters from $year."
                        language != null && year != null -> "No $language $noun from $year."
                        language != null && blockbusters -> "No $language blockbusters."
                        language != null -> "No $language $noun."
                        year != null && blockbusters -> "No blockbusters from $year."
                        year != null -> "Nothing from $year."
                        search.isNotBlank() -> "No $noun match “$search”."
                        chips.size > 1 -> "Nothing in this category."
                        else -> "No $noun yet. Xtream Codes logins bring their $noun in; M3U playlists may have some too."
                    })
                    if (loading && rows.isEmpty()) CircularProgressIndicator(Modifier.align(Alignment.TopCenter).padding(24.dp))
                }
            }
        }
    }
}

/** Glass pill that opens the language list; "All languages" clears the filter, the picked one turns cyan. */
@Composable
private fun LanguageDropdown(languages: List<String>, selected: String?, onPick: (String?) -> Unit) {
    var expanded by remember { mutableStateOf(false) }
    Box {
        val shape = RoundedCornerShape(999.dp)
        Row(
            Modifier
                .clip(shape)
                .background(glassBackground(), shape)
                .border(1.dp, glassBorder(), shape)
                .clickable { expanded = true }
                .padding(horizontal = 14.dp, vertical = 8.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Text(
                selected ?: "All languages",
                style = MaterialTheme.typography.labelLarge,
                color = if (selected == null) muted() else OrbixColors.Cyan,
            )
            Spacer(Modifier.width(6.dp))
            Text("▾", color = muted())
        }
        DropdownMenu(expanded = expanded, onDismissRequest = { expanded = false }) {
            DropdownMenuItem(text = { Text("All languages") }, onClick = { onPick(null); expanded = false })
            languages.forEach { lang ->
                DropdownMenuItem(
                    text = { Text(lang, color = if (lang == selected) OrbixColors.Cyan else MaterialTheme.colorScheme.onSurface) },
                    onClick = { onPick(lang); expanded = false },
                )
            }
        }
    }
}

/** Glass pill that opens the year list; "All years" clears the filter, the picked year turns cyan. */
@Composable
private fun YearDropdown(years: List<Int>, selected: Int?, onPick: (Int?) -> Unit) {
    var expanded by remember { mutableStateOf(false) }
    Box {
        val shape = RoundedCornerShape(999.dp)
        Row(
            Modifier
                .clip(shape)
                .background(glassBackground(), shape)
                .border(1.dp, glassBorder(), shape)
                .clickable { expanded = true }
                .padding(horizontal = 14.dp, vertical = 8.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Text(
                if (selected == null) "All years" else "$selected",
                style = MaterialTheme.typography.labelLarge,
                color = if (selected == null) muted() else OrbixColors.Cyan,
            )
            Spacer(Modifier.width(6.dp))
            Text("▾", color = muted())
        }
        DropdownMenu(expanded = expanded, onDismissRequest = { expanded = false }) {
            DropdownMenuItem(text = { Text(if (selected == null) "All years" else "All years") }, onClick = { onPick(null); expanded = false })
            years.forEach { y ->
                DropdownMenuItem(
                    text = { Text("$y", color = if (y == selected) OrbixColors.Cyan else MaterialTheme.colorScheme.onSurface) },
                    onClick = { onPick(y); expanded = false },
                )
            }
        }
    }
}
