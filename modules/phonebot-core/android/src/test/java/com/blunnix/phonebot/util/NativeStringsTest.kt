package com.blunnix.phonebot.util

import com.blunnix.phonebot.engine.TriggerTypes
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class NativeStringsTest {

  @Test
  fun translatesCoreMessages() {
    assertEquals(
      "En pausa",
      NativeStrings.get("es", NativeText.STATUS_PAUSED)
    )
    assertEquals(
      "Paused",
      NativeStrings.get("en", NativeText.STATUS_PAUSED)
    )
  }

  @Test
  fun replacesPlaceholders() {
    assertEquals(
      "Método HTTP no soportado: PATCH.",
      NativeStrings.get("es", NativeText.WEBHOOK_UNSUPPORTED_METHOD, "PATCH")
    )
    assertEquals(
      "Unsupported HTTP method: PATCH.",
      NativeStrings.get("en", NativeText.WEBHOOK_UNSUPPORTED_METHOD, "PATCH")
    )
  }

  @Test
  fun fallsBackToEnglishForUnsupportedLanguages() {
    assertEquals(
      "Battery low",
      NativeStrings.get("fr", NativeText.TRIGGER_BATTERY_LOW)
    )
    assertEquals(
      "Battery low",
      NativeStrings.get(null, NativeText.TRIGGER_BATTERY_LOW)
    )
    assertEquals(
      "Batería baja",
      NativeStrings.get("es-MX", NativeText.TRIGGER_BATTERY_LOW)
    )
  }

  @Test
  fun triggerLabelsFollowTheLanguage() {
    assertEquals(
      "Batería baja",
      TriggerTypes.label(TriggerTypes.BATTERY_LOW, "es")
    )
    assertEquals(
      "Battery low",
      TriggerTypes.label(TriggerTypes.BATTERY_LOW, "en")
    )
    assertEquals(
      "Device rebooted",
      TriggerTypes.label(TriggerTypes.BOOT, "en")
    )
  }

  @Test
  fun everyTextHasBothLanguagesAndMatchingPlaceholders() {
    val placeholders = Regex("\\{\\d+\\}")

    NativeText.entries.forEach { text ->
      val spanish = text.translations["es"]
      val english = text.translations["en"]

      assertFalse("Missing Spanish text for $text", spanish.isNullOrBlank())
      assertFalse("Missing English text for $text", english.isNullOrBlank())

      val spanishPlaceholders = placeholders.findAll(spanish.orEmpty())
        .map { it.value }
        .sorted()
        .toList()
      val englishPlaceholders = placeholders.findAll(english.orEmpty())
        .map { it.value }
        .sorted()
        .toList()

      assertTrue(
        "Placeholders differ for $text: $spanishPlaceholders vs $englishPlaceholders",
        spanishPlaceholders == englishPlaceholders
      )
    }
  }
}
