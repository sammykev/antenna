package io.github.sammykev.antenna

import android.content.Intent
import android.net.Uri
import android.os.Bundle
import androidx.compose.animation.EnterTransition
import androidx.compose.animation.ExitTransition
import androidx.compose.animation.core.FastOutSlowInEasing
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.slideInHorizontally
import androidx.compose.animation.slideOutHorizontally
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Home
import androidx.compose.material.icons.filled.LiveTv
import androidx.compose.material.icons.filled.Movie
import androidx.compose.material.icons.filled.SportsSoccer
import androidx.compose.material.icons.filled.VideoLibrary
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Icon
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.NavigationRail
import androidx.compose.material3.NavigationRailItem
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.lifecycleScope
import androidx.lifecycle.repeatOnLifecycle
import androidx.navigation.NavGraph.Companion.findStartDestination
import androidx.navigation.NavHostController
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.currentBackStackEntryAsState
import androidx.navigation.compose.rememberNavController
import io.github.sammykev.antenna.alerts.ScoreAlertScheduler
import io.github.sammykev.antenna.pair.PairRequest
import io.github.sammykev.antenna.pair.SendToTvDialog
import io.github.sammykev.antenna.data.MediaKind
import io.github.sammykev.antenna.sync.MobileSync
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.height
import androidx.compose.material3.NavigationBarItemDefaults
import androidx.compose.ui.graphics.Color
import io.github.sammykev.antenna.ui.AddPlaylistScreen
import io.github.sammykev.antenna.ui.AntennaTheme
import io.github.sammykev.antenna.ui.OrbixColors
import io.github.sammykev.antenna.ui.backgroundGradient
import io.github.sammykev.antenna.ui.glassBackground
import io.github.sammykev.antenna.ui.glassBorder
import io.github.sammykev.antenna.ui.DetailsScreen
import io.github.sammykev.antenna.ui.GuideSearchScreen
import io.github.sammykev.antenna.ui.HomeScreen
import io.github.sammykev.antenna.ui.LiveTvScreen
import io.github.sammykev.antenna.ui.LocalTv
import io.github.sammykev.antenna.ui.MatchesScreen
import io.github.sammykev.antenna.ui.MediaGridScreen
import io.github.sammykev.antenna.ui.PlaylistsScreen
import io.github.sammykev.antenna.ui.SyncScreen
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext

private data class Tab(val route: String, val label: String, val icon: ImageVector)

// Motion between the top-level screens: a 300ms fade with a gentle sideways drift, standard easing.
// Restrained on purpose — it's a TV app people switch with a remote, not a demo.
private const val SCREEN_MILLIS = 300
private val screenEasing = FastOutSlowInEasing
private val screenEnter: EnterTransition =
 fadeIn(tween(SCREEN_MILLIS, easing = screenEasing)) + slideInHorizontally(tween(SCREEN_MILLIS, easing = screenEasing)) { it / 24 }
private val screenExit: ExitTransition =
 fadeOut(tween(SCREEN_MILLIS, easing = screenEasing)) + slideOutHorizontally(tween(SCREEN_MILLIS, easing = screenEasing)) { -it / 24 }

// Five at most; playlists open from Home's header.
private val tabs = listOf(
    Tab("home", "Home", Icons.Default.Home),
    Tab("live", "Live TV", Icons.Default.LiveTv),
    Tab("movies", "Movies", Icons.Default.Movie),
    Tab("series", "Series", Icons.Default.VideoLibrary),
    Tab("matches", "Matches", Icons.Default.SportsSoccer),
)

class MainActivity : ComponentActivity() {
    companion object {
        const val FIXTURE_EXTRA = "antenna.fixture"
        const val WATCH_EXTRA = "antenna.watch"
    }

    private var openMatches by mutableStateOf(false)
    /** A TV's code scanned with this phone: offer to send it the playlists. */
    private var pairRequest by mutableStateOf<PairRequest?>(null)

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent { AntennaTheme { AppContent() } }
        handleIntent(intent)

        // Sync with the PC while Antenna is open: now, and every five minutes.
        lifecycleScope.launch {
            repeatOnLifecycle(Lifecycle.State.STARTED) {
                while (true) {
                    MobileSync.run(this@MainActivity)
                    delay(5 * 60_000L)
                }
            }
        }
        lifecycleScope.launch(Dispatchers.IO) { ScoreAlertScheduler.schedule(applicationContext) }
        // Refresh stale playlists and guides now and then while Antenna is open (off the main thread: it takes a while).
        lifecycleScope.launch {
            repeatOnLifecycle(Lifecycle.State.STARTED) {
                while (true) {
                    withContext(Dispatchers.IO) { AutoRefresh.run() }
                    delay(30 * 60_000L)
                }
            }
        }
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        handleIntent(intent)
    }

    /** A tapped score notification: Watch opens the channel, anything else the Matches page. */
    private fun handleIntent(intent: Intent?) {
        PairRequest.from(intent?.data)?.let {
            pairRequest = it
            intent?.data = null
            return
        }
        val watch = intent?.getStringExtra(WATCH_EXTRA)
        val fixture = intent?.getStringExtra(FIXTURE_EXTRA)
        if (watch == null && fixture == null) return
        intent.removeExtra(WATCH_EXTRA)
        intent.removeExtra(FIXTURE_EXTRA)
        val parts = watch?.split('|', limit = 2)
        if (parts?.size == 2) {
            lifecycleScope.launch {
                val entry = withContext(Dispatchers.IO) { Services.library.getItem(parts[0], parts[1], MediaKind.Live) }
                if (entry != null) Playback.playItems(this@MainActivity, listOf(entry.item), 0) else openMatches = true
            }
        } else {
            openMatches = true
        }
    }

    @Composable
    private fun AppContent() {
        val nav = rememberNavController()
        val entry by nav.currentBackStackEntryAsState()
        val route = entry?.destination?.route
        var update by remember { mutableStateOf<Update?>(null) }

        LaunchedEffect(Unit) { update = withContext(Dispatchers.IO) { Updates.check() } }
        LaunchedEffect(openMatches) {
            if (openMatches) {
                openMatches = false
                nav.switchTab("matches")
            }
        }

        val tv = LocalTv.current
        // Orbix Studio: the whole screen sits on the theme-aware gradient background.
        Box(Modifier.fillMaxSize().background(backgroundGradient())) {
        Scaffold(containerColor = Color.Transparent, bottomBar = {
            if (!tv && tabs.any { it.route == route })
                // Orbix Studio glass bar: translucent surface with a hairline on top, violet pill + cyan
                // icon on the selected tab.
                Column(Modifier.background(glassBackground())) {
                    // Hairline separator above the bar.
                    Box(Modifier.fillMaxWidth().height(1.dp).background(glassBorder()))
                    NavigationBar(containerColor = Color.Transparent, tonalElevation = 0.dp) {
                        for (tab in tabs) NavigationBarItem(
                            selected = route == tab.route, onClick = { nav.switchTab(tab.route) },
                            icon = { Icon(tab.icon, null) }, label = { Text(tab.label) },
                            colors = NavigationBarItemDefaults.colors(
                                selectedIconColor = OrbixColors.Cyan,
                                selectedTextColor = OrbixColors.Cyan,
                                indicatorColor = OrbixColors.Violet.copy(alpha = 0.25f)
                            )
                        )
                    }
                }
        }) { padding ->
          // A TV gets the menu down the left (as on Windows), and room around the edges that TVs can cut off.
          Row(Modifier.padding(padding).fillMaxSize().then(if (tv) Modifier.padding(vertical = 18.dp) else Modifier)) {
            if (tv && tabs.any { it.route == route }) NavigationRail(Modifier.padding(start = 24.dp)) {
                Spacer(Modifier.weight(1f))
                for (tab in tabs) NavigationRailItem(selected = route == tab.route, onClick = { nav.switchTab(tab.route) },
                    icon = { Icon(tab.icon, null) }, label = { Text(tab.label) }, modifier = Modifier.padding(vertical = 4.dp))
                Spacer(Modifier.weight(1f))
            }
            NavHost(nav, startDestination = "home", modifier = Modifier.weight(1f).fillMaxHeight().then(if (tv) Modifier.padding(end = 32.dp) else Modifier)) {
                composable("home", enterTransition = { screenEnter }, exitTransition = { screenExit }) {
                    HomeScreen(openDetails = { nav.navigate(details(it.item.kind, it.item.sourceId, it.item.externalId)) },
                        openPlaylists = { nav.navigate("playlists") }, openGuideSearch = { nav.navigate("guide") },
                        openTab = { nav.switchTab(it) })
                }
                composable("live", enterTransition = { screenEnter }, exitTransition = { screenExit }) {
                    LiveTvScreen(openGuideSearch = { nav.navigate("guide") })
                }
                composable("guide") { GuideSearchScreen(back = { nav.popBackStack() }) }
                composable("movies", enterTransition = { screenEnter }, exitTransition = { screenExit }) {
                    MediaGridScreen(MediaKind.Movie) { nav.navigate(details(it.item.kind, it.item.sourceId, it.item.externalId)) }
                }
                composable("series", enterTransition = { screenEnter }, exitTransition = { screenExit }) {
                    MediaGridScreen(MediaKind.Series) { nav.navigate(details(it.item.kind, it.item.sourceId, it.item.externalId)) }
                }
                composable("details/{kind}/{source}/{id}") { e ->
                    val args = e.arguments!!
                    DetailsScreen(args.getString("source")!!, Uri.decode(args.getString("id")!!), MediaKind.valueOf(args.getString("kind")!!),
                        back = { nav.popBackStack() })
                }
                composable("matches", enterTransition = { screenEnter }, exitTransition = { screenExit }) { MatchesScreen() }
                composable("playlists") { PlaylistsScreen(add = { nav.navigate("add") }, openSync = { nav.navigate("sync") }) }
                // Back to Home to see what loaded. Not switchTab: Home's saved stack is this very form, and it would come back.
                composable("add") { AddPlaylistScreen(back = { nav.popBackStack() }, done = { nav.popBackStack("home", inclusive = false) }) }
                composable("sync") { SyncScreen(back = { nav.popBackStack() }) }
            }
          }
        }
        }

        update?.let { u -> UpdateDialog(u) { update = null } }
        pairRequest?.let { r -> SendToTvDialog(r) { pairRequest = null } }
    }

    /** Set while Android's "allow installs" screen is open, so the update carries on when the user comes back. */
    private var pendingUpdate: Update? = null
    private var resumeUpdate by androidx.compose.runtime.mutableIntStateOf(0)

    override fun onResume() {
        super.onResume()
        if (pendingUpdate != null) resumeUpdate++
    }

    /** Update offered in the app: download with progress, then Android's own "Update" confirmation. */
    @Composable
    private fun UpdateDialog(u: Update, close: () -> Unit) {
        var progress by remember { mutableStateOf<Float?>(null) }
        var error by remember { mutableStateOf<String?>(null) }
        val scope = androidx.compose.runtime.rememberCoroutineScope()

        fun start() {
            if (!Updater.canInstall(this@MainActivity)) {
                // One-time switch: Android asks the user to let Antenna install updates.
                pendingUpdate = u
                try {
                    startActivity(Updater.allowInstallsIntent(this@MainActivity))
                } catch (e: android.content.ActivityNotFoundException) {
                    // Some TVs don't have the per-app screen; the switch is in their Settings instead.
                    pendingUpdate = null
                    error = "Let Antenna install updates first: Settings → Device Preferences → Security & restrictions → Unknown sources → Antenna. Then try again."
                }
                return
            }
            pendingUpdate = null
            progress = 0f
            error = null
            scope.launch {
                try {
                    val apk = withContext(Dispatchers.IO) { Updater.download(this@MainActivity, u) { p -> runOnUiThread { progress = p } } }
                    withContext(Dispatchers.IO) { Updater.install(this@MainActivity, apk) }
                    close()
                } catch (e: Exception) {
                    Log.error("In-app update", e)
                    progress = null
                    error = e.message ?: "The update couldn't be downloaded."
                }
            }
        }

        LaunchedEffect(resumeUpdate) { if (resumeUpdate > 0 && pendingUpdate == u && Updater.canInstall(this@MainActivity)) start() }

        AlertDialog(onDismissRequest = { if (progress == null) close() }, title = { Text("Update available") },
            text = {
                androidx.compose.foundation.layout.Column {
                    when {
                        error != null -> Text(error!!)
                        progress != null -> {
                            Text("Downloading Antenna ${u.version}… ${((progress ?: 0f) * 100).toInt()}%")
                            androidx.compose.material3.LinearProgressIndicator(progress = { progress ?: 0f },
                                modifier = Modifier.fillMaxWidth().padding(top = 12.dp))
                        }
                        else -> Text("Antenna ${u.version} is out. Update now? Your playlists and favourites are kept.")
                    }
                }
            },
            confirmButton = {
                if (progress == null) TextButton(onClick = ::start) { Text(if (error != null) "Try again" else "Update") }
            },
            dismissButton = {
                if (progress == null) TextButton(onClick = close) { Text("Later") }
                if (error != null) TextButton(onClick = { close(); runCatching { startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(u.url))) } }) { Text("Download in browser") }
            })
    }

    private fun details(kind: MediaKind, source: String, id: String) = "details/${kind.name}/${Uri.encode(source)}/${Uri.encode(id)}"

    private fun NavHostController.switchTab(route: String) = navigate(route) {
        popUpTo(graph.findStartDestination().id) { saveState = true }
        launchSingleTop = true
        restoreState = true
    }
}
