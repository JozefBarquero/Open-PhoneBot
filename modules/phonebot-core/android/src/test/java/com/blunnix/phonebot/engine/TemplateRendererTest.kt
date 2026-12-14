package com.blunnix.phonebot.engine

import java.io.File
import org.json.JSONObject
import org.junit.Assert.assertEquals
import org.junit.Test

/**
 * Runs the same fixtures as the TypeScript preview
 * (`shared/template-fixtures.json`). The Gradle build exposes the file through
 * the `phonebot.fixtures` system property, so both renderers cannot drift.
 */
class TemplateRendererTest {

  @Test
  fun matchesSharedFixtures() {
    val path = System.getProperty("phonebot.fixtures")
      ?: error("The phonebot.fixtures system property is not set.")
    val file = File(path)
    check(file.exists()) { "Fixture file not found: $path" }

    val cases = JSONObject(file.readText()).getJSONArray("cases")

    for (index in 0 until cases.length()) {
      val case = cases.getJSONObject(index)
      val name = case.getString("name")

      val contextJson = case.getJSONObject("context")
      val context = mutableMapOf<String, String>()
      contextJson.keys().forEach { key -> context[key] = contextJson.getString(key) }

      val unknownJson = case.getJSONArray("unknownVariables")
      val expectedUnknown = (0 until unknownJson.length()).map { unknownJson.getString(it) }

      val result = TemplateRenderer.render(case.getString("template"), context)

      assertEquals("text for case: $name", case.getString("expected"), result.text)
      assertEquals(
        "unknown variables for case: $name",
        expectedUnknown,
        result.unknownVariables
      )
    }
  }

  @Test
  fun keepsWhitespaceOutsideVariables() {
    val result = TemplateRenderer.render("  {{evento}}  ", mapOf("evento" to "Hola"))

    assertEquals("  Hola  ", result.text)
  }

  @Test
  fun listsVariablesInOrderWithoutDuplicates() {
    val variables = TemplateRenderer.variablesOf("{{b}} {{a}} {{b}}")

    assertEquals(listOf("b", "a"), variables)
  }
}
