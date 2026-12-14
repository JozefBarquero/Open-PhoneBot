package com.blunnix.phonebot.config

import android.content.Context
import android.content.SharedPreferences
import androidx.security.crypto.EncryptedSharedPreferences
import androidx.security.crypto.MasterKey
import com.blunnix.phonebot.service.RuntimeState
import com.blunnix.phonebot.util.NativeStrings
import com.blunnix.phonebot.util.NativeText

/**
 * Encrypted storage for credentials that must be available while the JS engine
 * is not running (Telegram bot token, SMTP password, webhook authorization).
 *
 * Values are never exposed to JS: the module only reports whether a secret
 * exists.
 */
class SecretStore(context: Context) {

  private val appContext = context.applicationContext

  private val prefs: SharedPreferences by lazy { open() }

  fun set(targetId: String, field: String, value: String) {
    prefs.edit().putString(key(targetId, field), value).apply()
  }

  fun get(targetId: String, field: String): String? = prefs.getString(key(targetId, field), null)

  fun has(targetId: String, field: String): Boolean = prefs.contains(key(targetId, field))

  fun remove(targetId: String, field: String) {
    prefs.edit().remove(key(targetId, field)).apply()
  }

  fun deleteTarget(targetId: String) {
    val prefix = "secret_${targetId}_"
    val editor = prefs.edit()
    prefs.all.keys.filter { it.startsWith(prefix) }.forEach { editor.remove(it) }
    editor.apply()
  }

  private fun open(): SharedPreferences {
    return try {
      create()
    } catch (firstFailure: Exception) {
      // A corrupted keystore entry (restore from backup, OS update) would make
      // the app unusable. Dropping the file loses credentials but keeps the
      // app working, and the user can re-enter them.
      appContext.deleteSharedPreferences(FILE_NAME)
      try {
        create()
      } catch (secondFailure: Exception) {
        throw IllegalStateException(
          NativeStrings.get(
            RuntimeState.language(appContext),
            NativeText.SECRET_STORE_OPEN_FAILED
          ),
          secondFailure
        )
      }
    }
  }

  private fun create(): SharedPreferences {
    val masterKey = MasterKey.Builder(appContext)
      .setKeyScheme(MasterKey.KeyScheme.AES256_GCM)
      .build()

    return EncryptedSharedPreferences.create(
      appContext,
      FILE_NAME,
      masterKey,
      EncryptedSharedPreferences.PrefKeyEncryptionScheme.AES256_SIV,
      EncryptedSharedPreferences.PrefValueEncryptionScheme.AES256_GCM
    )
  }

  private fun key(targetId: String, field: String): String = "secret_${targetId}_$field"

  companion object {
    private const val FILE_NAME = "phonebot_secrets"
  }
}
