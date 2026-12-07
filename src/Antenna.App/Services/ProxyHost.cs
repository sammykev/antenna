using System.Net;

namespace Antenna.App.Services;

/// <summary>
/// A local HTTP server that forwards requests to a remote Xtream Codes provider, hiding the real credentials.
/// Other devices on the LAN point their playlist at http://this-pc:port/proxy/username/password/... and never see the real login.
/// </summary>
public sealed class ProxyHost : IAsyncDisposable
{
    readonly HttpListener _listener = new();
    readonly CancellationTokenSource _cts = new();
    Task? _runTask;
    int _activeConnections;

    public bool IsRunning => _runTask is { IsCompleted: false };
    public string? Url { get; private set; }

    /// <summary>
    /// Starts listening on the given port. Upstream is the real provider (host, username, password).
    /// Clients connect to http://0.0.0.0:port/p/{fakeUser}/{fakePass}/... — those are replaced with the real credentials before forwarding.
    /// </summary>
    public void Start(int port, string upstreamHost, string upstreamUser, string upstreamPass)
    {
        if (IsRunning) throw new InvalidOperationException("Already running.");
        Url = $"http://0.0.0.0:{port}/";
        _listener.Prefixes.Add(Url);
        _listener.Start();
        _runTask = Task.Run(() => RunLoop(upstreamHost.TrimEnd('/'), upstreamUser, upstreamPass));
    }

    async Task RunLoop(string upstreamHost, string upstreamUser, string upstreamPass)
    {
        using var http = new HttpClient { Timeout = TimeSpan.FromMinutes(30) };
        while (!_cts.IsCancellationRequested)
        {
            HttpListenerContext ctx;
            try { ctx = await _listener.GetContextAsync().WaitAsync(_cts.Token); }
            catch (OperationCanceledException) { break; }
            catch (Exception) { break; }

            Interlocked.Increment(ref _activeConnections);
            _ = Task.Run(() => HandleRequest(ctx, http, upstreamHost, upstreamUser, upstreamPass));
        }
    }

    async Task HandleRequest(HttpListenerContext ctx, HttpClient http, string upstreamHost, string upstreamUser, string upstreamPass)
    {
        try
        {
            var path = ctx.Request.Url?.AbsolutePath ?? "/";
            // Strip /p/ prefix and replace the fake credentials with the real ones.
            // Expected: /p/{fakeUser}/{fakePass}/player_api.php?... or /p/{fakeUser}/{fakePass}/live/...
            if (!path.StartsWith("/p/", StringComparison.OrdinalIgnoreCase))
            {
                ctx.Response.StatusCode = 404;
                ctx.Response.Close();
                return;
            }

            var rest = path[3..]; // after "/p/"
            var firstSlash = rest.IndexOf('/');
            if (firstSlash < 0)
            {
                ctx.Response.StatusCode = 404;
                ctx.Response.Close();
                return;
            }

            // The next two segments are the credentials the client thinks it's using; we ignore them and use the real ones.
            var afterCreds = rest[(firstSlash + 1)..];
            var secondSlash = afterCreds.IndexOf('/');
            if (secondSlash < 0)
            {
                ctx.Response.StatusCode = 404;
                ctx.Response.Close();
                return;
            }

            var realPath = "/" + afterCreds[(secondSlash + 1)..];
            var query = ctx.Request.Url?.Query ?? "";
            var upstreamUrl = $"{upstreamHost}{realPath}?username={Uri.EscapeDataString(upstreamUser)}&password={Uri.EscapeDataString(upstreamPass)}{query}";

            using var req = new HttpRequestMessage(new HttpMethod(ctx.Request.HttpMethod), upstreamUrl);
            foreach (var key in ctx.Request.Headers.AllKeys)
            {
                if (key.Equals("Host", StringComparison.OrdinalIgnoreCase) || key.StartsWith("X-", StringComparison.OrdinalIgnoreCase)) continue;
                var val = ctx.Request.Headers[key];
                if (val is null) continue;
                if (req.Headers.TryGetValues(key, out _)) continue;
                req.Headers.TryAddWithoutValidation(key, val);
            }

            if (ctx.Request.HasEntityBody)
            {
                using var body = new MemoryStream();
                await ctx.Request.InputStream.CopyToAsync(body, _cts.Token);
                body.Position = 0;
                req.Content = new StreamContent(body);
            }

            using var resp = await http.SendAsync(req, HttpCompletionOption.ResponseHeadersRead, _cts.Token);
            ctx.Response.StatusCode = (int)resp.StatusCode;
            foreach (var h in resp.Headers)
                foreach (var v in h.Value)
                    try { ctx.Response.Headers[h.Key] = v; } catch { /* some headers can't be set */ }
            // HttpListenerResponse doesn't have ContentHeaders, so merge content headers into the main Headers collection.
            foreach (var h in resp.Content.Headers)
                foreach (var v in h.Value)
                    try { ctx.Response.Headers[h.Key] = v; } catch { }

            await resp.Content.CopyToAsync(ctx.Response.OutputStream, _cts.Token);
            ctx.Response.Close();
        }
        catch (OperationCanceledException) { try { ctx.Response.Abort(); } catch { } }
        catch (Exception) { try { ctx.Response.StatusCode = 502; ctx.Response.Close(); } catch { } }
        finally { Interlocked.Decrement(ref _activeConnections); }
    }

    public async ValueTask DisposeAsync()
    {
        _cts.Cancel();
        try { _listener.Stop(); } catch { }
        if (_runTask is not null)
            try { await _runTask; } catch { }
        _listener.Close();
    }
}
