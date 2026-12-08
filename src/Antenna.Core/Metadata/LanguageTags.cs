namespace Antenna.Core.Metadata;

/// <summary>
/// Language of a library item, guessed the way IPTV lists tag them: "[EN]", "|UK|", "IR - PERSIAN
/// SUB/DUB" or a plain language word in the group or title. There is no language column, so the
/// group and title are scanned. The same logic as the Android app's LanguageTags.kt, item for item.
/// </summary>
public static class LanguageTags
{
 private static readonly (string Word, string Lang)[] Names =
 [
 ("english", "English"), ("persian", "Persian"), ("farsi", "Persian"), ("hindi", "Hindi"),
 ("urdu", "Urdu"), ("arabic", "Arabic"), ("spanish", "Spanish"), ("espanol", "Spanish"),
 ("french", "French"), ("francais", "French"), ("german", "German"), ("deutsch", "German"),
 ("italian", "Italian"), ("italiano", "Italian"), ("portuguese", "Portuguese"), ("tamil", "Tamil"),
 ("telugu", "Telugu"), ("malayalam", "Malayalam"), ("kannada", "Kannada"), ("bengali", "Bengali"),
 ("marathi", "Marathi"), ("punjabi", "Punjabi"), ("turkish", "Turkish"), ("russian", "Russian"),
 ("chinese", "Chinese"), ("mandarin", "Chinese"), ("cantonese", "Chinese"), ("japanese", "Japanese"),
 ("korean", "Korean"), ("dutch", "Dutch"), ("swedish", "Swedish"), ("norwegian", "Norwegian"),
 ("danish", "Danish"), ("polish", "Polish"),
 ];

 private static readonly Dictionary<string, string> Codes = new(StringComparer.Ordinal)
 {
 ["en"] = "English", ["fa"] = "Persian", ["hi"] = "Hindi", ["ur"] = "Urdu", ["ar"] = "Arabic",
 ["es"] = "Spanish", ["fr"] = "French", ["de"] = "German", ["it"] = "Italian", ["pt"] = "Portuguese",
 ["ta"] = "Tamil", ["te"] = "Telugu", ["ml"] = "Malayalam", ["kn"] = "Kannada", ["bn"] = "Bengali",
 ["mr"] = "Marathi", ["pa"] = "Punjabi", ["tr"] = "Turkish", ["ru"] = "Russian", ["zh"] = "Chinese",
 ["ja"] = "Japanese", ["ko"] = "Korean", ["nl"] = "Dutch", ["sv"] = "Swedish", ["no"] = "Norwegian",
 ["pl"] = "Polish",
 };

 /// <summary>Every language the item's group and title hint at, in scan order.</summary>
 public static IReadOnlyList<string> Tags(string group, string title)
 {
 // Group text first — "IR - Johnny English" is a Persian group, not English: a word in the
 // group beats the same word in the title, so scan order is group → title, not array order.
 var found = new List<string>();
 foreach (var (word, lang) in Names)
 if (group.Contains(word, StringComparison.OrdinalIgnoreCase) && !found.Contains(lang))
 found.Add(lang);
 foreach (var (word, lang) in Names)
 if (title.Contains(word, StringComparison.OrdinalIgnoreCase) && !found.Contains(lang))
 found.Add(lang);
 var text = (group + " | " + title).ToLowerInvariant();
 // Two-letter codes only where they're tagged: "[en]", "|en|" or as the first word ("en - title").
 foreach (System.Text.RegularExpressions.Match m in System.Text.RegularExpressions.Regex.Matches(text, @"(?:\[|\|)\s*([a-z]{2})(?:\]|\|)"))
 if (Codes.TryGetValue(m.Groups[1].Value, out var lang) && !found.Contains(lang))
 found.Add(lang);
 foreach (System.Text.RegularExpressions.Match m in System.Text.RegularExpressions.Regex.Matches(title.ToLowerInvariant(), @"^\s*([a-z]{2})\s*[-:|]"))
 if (Codes.TryGetValue(m.Groups[1].Value, out var lang) && !found.Contains(lang))
 found.Add(lang);
 return found;
 }

 /// <summary>The first language the item is tagged with, or null.</summary>
 public static string? Tag(string group, string title)
 {
 var tags = Tags(group, title);
 return tags.Count == 0 ? null : tags[0];
 }
}