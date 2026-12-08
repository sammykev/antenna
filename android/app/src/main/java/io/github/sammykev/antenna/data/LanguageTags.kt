package io.github.sammykev.antenna.data

/**
 * Language of a library item, guessed the way IPTV lists tag them: "[EN]", "|UK|", "IR - PERSIAN
 * SUB/DUB" or a plain language word in the group or title. There is no language column, so the
 * group and title are scanned (LanguageTags.cs on Windows does the same, item for item).
 */
object LanguageTags {
 private val names = linkedMapOf(
 "english" to "English", "persian" to "Persian", "farsi" to "Persian", "hindi" to "Hindi",
 "urdu" to "Urdu", "arabic" to "Arabic", "spanish" to "Spanish", "espanol" to "Spanish",
 "french" to "French", "francais" to "French", "german" to "German", "deutsch" to "German",
 "italian" to "Italian", "italiano" to "Italian", "portuguese" to "Portuguese", "tamil" to "Tamil",
 "telugu" to "Telugu", "malayalam" to "Malayalam", "kannada" to "Kannada", "bengali" to "Bengali",
 "marathi" to "Marathi", "punjabi" to "Punjabi", "turkish" to "Turkish", "russian" to "Russian",
 "chinese" to "Chinese", "mandarin" to "Chinese", "cantonese" to "Chinese", "japanese" to "Japanese",
 "korean" to "Korean", "dutch" to "Dutch", "swedish" to "Swedish", "norwegian" to "Norwegian",
 "danish" to "Danish", "polish" to "Polish", "arabic french" to "Arabic",
 )

 private val codes = mapOf(
 "en" to "English", "fa" to "Persian", "hi" to "Hindi", "ur" to "Urdu", "ar" to "Arabic",
 "es" to "Spanish", "fr" to "French", "de" to "German", "it" to "Italian", "pt" to "Portuguese",
 "ta" to "Tamil", "te" to "Telugu", "ml" to "Malayalam", "kn" to "Kannada", "bn" to "Bengali",
 "mr" to "Marathi", "pa" to "Punjabi", "tr" to "Turkish", "ru" to "Russian", "zh" to "Chinese",
 "ja" to "Japanese", "ko" to "Korean", "nl" to "Dutch", "sv" to "Swedish", "no" to "Norwegian",
 "pl" to "Polish",
 )

 /** Every language the item's group and title hint at, in scan order. */
 fun tags(group: String, title: String): List<String> {
 // Group text first — "IR - Johnny English" is a Persian group, not English: a word in the
 // group beats the same word in the title, so scan order is group → title.
 val found = linkedSetOf<String>()
 names.forEach { (word, lang) -> if (group.lowercase().contains(word)) found.add(lang) }
 names.forEach { (word, lang) -> if (title.lowercase().contains(word)) found.add(lang) }
 val text = (group + " | " + title).lowercase()
 // Two-letter codes only where they're tagged: "[en]", "|en|" or as the first word ("en - title").
 val tagged = Regex("""(?:\[|\|)\s*([a-z]{2})(?:\]|\|)""").findAll(text) +
 Regex("""^\s*([a-z]{2})\s*[-:|]""").findAll(title.lowercase())
 tagged.forEach { codes[it.groupValues[1]]?.let { lang -> found.add(lang) } }
 return found.toList()
 }

 fun tag(group: String, title: String): String? = tags(group, title).firstOrNull()
}