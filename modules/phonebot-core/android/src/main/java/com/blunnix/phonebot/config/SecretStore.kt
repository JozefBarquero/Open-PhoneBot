package com.blunnix.phonebot.config

import android.content.Context
import android.content.SharedPreferences
import com.blunnix.phonebot.crypto.SecretCipher

/**
 * Encrypted storage for credentials that must be available while the JS engine
 * is not running (Telegram bot token, SMTP password, webhook authorization).
 *
 * Values are encrypted by [SecretCipher] with an Android Keystore AES-256-GCM
 * key and never exposed to JS: the module only reports whether a secret exists.
 */
class SecretStore(context: Context) {

  private val appContext = context.applicationContext

  private val prefs: SharedPreferences by lazy { open() }

  fun set(targetId: String, field: String, value: String) {
    prefs.edit().putString(key(targetId, field), SecretCipher.encrypt(value)).apply()
  }

  fun get(targetId: String, field: String): String? =
    SecretCipher.decrypt(prefs.getString(key(targetId, field), null))

  fun has(targetId: String, field: String): Boolean = get(targetId, field) != null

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
    cleanupLegacy(appContext)
    return appContext.getSharedPreferences(FILE_NAME, Context.MODE_PRIVATE)
  }

  /**
   * Older builds stored credentials in the retired EncryptedSharedPreferences
   * format, which cannot be read without the deprecated security-crypto
   * library. Drop that orphaned ciphertext; users re-enter credentials once.
   */
  private fun cleanupLegacy(context: Context) {
    if (legacyCleanupDone) {
      return
    }
    synchronized(SecretStore::class.java) {
      if (legacyCleanupDone) {
        return
      }
      context.deleteSharedPreferences(LEGACY_FILE_NAME)
      legacyCleanupDone = true
    }
  }

  private fun key(targetId: String, field: String): String = "secret_${targetId}_$field"

  companion object {
    private const val FILE_NAME = "phonebot_secrets_v2"
    private const val LEGACY_FILE_NAME = "phonebot_secrets"

    @Volatile
    private var legacyCleanupDone = false
  }
}
