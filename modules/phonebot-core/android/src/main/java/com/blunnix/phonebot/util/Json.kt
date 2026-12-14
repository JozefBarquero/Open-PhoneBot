package com.blunnix.phonebot.util

import org.json.JSONArray
import org.json.JSONException
import org.json.JSONObject

/**
 * Minimal JSON helpers on top of `org.json` (built into Android).
 *
 * The bridge receives `Map<String, Any?>` from JS and stores sub-objects as
 * JSON text in SQLite, so both directions have to be lossless enough for the
 * configuration shapes defined in `PhoneBotCore.types.ts`.
 */
object Json {

  fun encode(value: Any?): String = encodeValue(value).toString()

  private fun encodeValue(value: Any?): Any {
    return when (value) {
      null -> JSONObject.NULL
      is JSONObject, is JSONArray -> value
      is Map<*, *> -> mapToJson(value)
      is Iterable<*> -> listToJson(value)
      is Array<*> -> listToJson(value.toList())
      else -> value
    }
  }

  private fun mapToJson(map: Map<*, *>): JSONObject {
    val json = JSONObject()
    map.forEach { (key, value) -> json.put(key.toString(), encodeValue(value)) }
    return json
  }

  private fun listToJson(values: Iterable<*>): JSONArray {
    val array = JSONArray()
    values.forEach { array.put(encodeValue(it)) }
    return array
  }

  fun decodeObject(text: String?): Map<String, Any?> {
    if (text.isNullOrBlank()) {
      return emptyMap()
    }
    return try {
      toMap(JSONObject(text))
    } catch (exception: JSONException) {
      emptyMap()
    }
  }

  fun decodeStringList(text: String?): List<String> {
    if (text.isNullOrBlank()) {
      return emptyList()
    }
    return try {
      val array = JSONArray(text)
      (0 until array.length()).mapNotNull { index ->
        val value = array.opt(index)
        if (value == null || value == JSONObject.NULL) null else value.toString()
      }
    } catch (exception: JSONException) {
      emptyList()
    }
  }

  fun optString(map: Map<String, Any?>, key: String): String? {
    val value = map[key] ?: return null
    val text = value.toString()
    return if (text.isBlank()) null else text
  }

  fun string(map: Map<String, Any?>, key: String, fallback: String = ""): String =
    optString(map, key) ?: fallback

  fun bool(map: Map<String, Any?>, key: String, fallback: Boolean = false): Boolean {
    return when (val value = map[key]) {
      is Boolean -> value
      is Number -> value.toInt() != 0
      is String -> value.equals("true", ignoreCase = true)
      else -> fallback
    }
  }

  fun int(map: Map<String, Any?>, key: String, fallback: Int = 0): Int {
    return when (val value = map[key]) {
      is Number -> value.toInt()
      is String -> value.toIntOrNull() ?: fallback
      else -> fallback
    }
  }

  fun long(map: Map<String, Any?>, key: String, fallback: Long = 0L): Long {
    return when (val value = map[key]) {
      is Number -> value.toLong()
      is String -> value.toLongOrNull() ?: fallback
      else -> fallback
    }
  }

  fun map(map: Map<String, Any?>, key: String): Map<String, Any?> {
    @Suppress("UNCHECKED_CAST")
    return (map[key] as? Map<String, Any?>) ?: emptyMap()
  }

  fun stringList(map: Map<String, Any?>, key: String): List<String> {
    val value = map[key] ?: return emptyList()
    return when (value) {
      is List<*> -> value.mapNotNull { it?.toString() }
      is Array<*> -> value.mapNotNull { it?.toString() }
      else -> emptyList()
    }
  }

  private fun toMap(json: JSONObject): Map<String, Any?> {
    val result = linkedMapOf<String, Any?>()
    val keys = json.keys()
    while (keys.hasNext()) {
      val key = keys.next()
      result[key] = toValue(json.opt(key))
    }
    return result
  }

  private fun toValue(value: Any?): Any? {
    return when (value) {
      null, JSONObject.NULL -> null
      is JSONObject -> toMap(value)
      is JSONArray -> (0 until value.length()).map { index -> toValue(value.opt(index)) }
      else -> value
    }
  }
}
