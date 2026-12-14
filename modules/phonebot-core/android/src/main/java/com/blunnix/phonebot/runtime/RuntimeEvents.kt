package com.blunnix.phonebot.runtime

import android.util.Log
import com.blunnix.phonebot.util.NativeStrings
import com.blunnix.phonebot.util.NativeText

/**
 * Bridge between the native pipeline (which may run with no JS engine) and the
 * Expo module instance that forwards events to JavaScript.
 *
 * The forwarder is only attached while JS is actually listening, so a delivery
 * finishing with the app killed never touches a dead React context.
 */
object RuntimeEvents {

  private const val TAG = "PhoneBotEvents"

  @Volatile
  private var forwarder: ((String, Map<String, Any?>) -> Unit)? = null

  fun attach(callback: (String, Map<String, Any?>) -> Unit) {
    forwarder = callback
  }

  fun detach() {
    forwarder = null
  }

  fun emit(name: String, payload: Map<String, Any?>, language: String = "en") {
    val callback = forwarder ?: return
    try {
      callback(name, payload)
    } catch (exception: Exception) {
      Log.w(TAG, NativeStrings.get(language, NativeText.RUNTIME_EMIT_FAILED, name), exception)
    }
  }
}
