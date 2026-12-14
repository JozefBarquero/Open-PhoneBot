package com.blunnix.phonebot.engine

/**
 * Strict, minimal template engine.
 *
 * Supported syntax is only `{{variable}}` (optional inner spaces). There are no
 * conditionals, loops or JSON. Unknown variables become an empty string and are
 * reported so the JS preview can warn about them, but a literal `{{foo}}` never
 * reaches a delivery.
 */
object TemplateRenderer {

  private val VARIABLE = Regex("\\{\\{\\s*([A-Za-z0-9_]+)\\s*\\}\\}")

  data class Result(
    val text: String,
    val unknownVariables: List<String>
  )

  fun render(template: String, context: Map<String, String>): Result {
    val unknown = linkedSetOf<String>()

    val text = VARIABLE.replace(template) { match ->
      val name = match.groupValues[1]
      val value = context[name]
      if (value == null) {
        unknown.add(name)
        ""
      } else {
        value
      }
    }

    return Result(text, unknown.toList())
  }

  /** Lists every variable used by a template, in order of appearance. */
  fun variablesOf(template: String): List<String> {
    return VARIABLE.findAll(template).map { it.groupValues[1] }.distinct().toList()
  }
}
