package com.blunnix.phonebot.crypto

import android.content.ContentValues
import android.database.sqlite.SQLiteDatabase
import android.security.keystore.KeyGenParameterSpec
import android.security.keystore.KeyProperties
import android.util.Base64
import java.security.KeyStore
import javax.crypto.Cipher
import javax.crypto.KeyGenerator
import javax.crypto.SecretKey
import javax.crypto.spec.GCMParameterSpec

/**
 * Encrypts the sensitive database columns with an Android Keystore AES-256-GCM
 * key.
 *
 * The prefix lets [decrypt] read rows written before this class existed, and
 * [migrate] encrypts those old rows once when the database is opened.
 */
object AtRestCipher {

  private const val KEY_ALIAS = "phonebot_at_rest_v1"
  private const val KEYSTORE = "AndroidKeyStore"
  private const val TRANSFORMATION = "AES/GCM/NoPadding"
  private const val PREFIX = "enc:v1:"

  @Volatile
  private var cachedKey: SecretKey? = null

  fun encrypt(plain: String): String {
    if (plain.isEmpty()) {
      return plain
    }

    val cipher = Cipher.getInstance(TRANSFORMATION)
    cipher.init(Cipher.ENCRYPT_MODE, key())
    val iv = cipher.iv
    val ciphertext = cipher.doFinal(plain.toByteArray(Charsets.UTF_8))

    return PREFIX +
      Base64.encodeToString(iv, Base64.NO_WRAP) +
      ":" +
      Base64.encodeToString(ciphertext, Base64.NO_WRAP)
  }

  fun decrypt(stored: String): String {
    if (!stored.startsWith(PREFIX)) {
      return stored
    }

    return try {
      val parts = stored.removePrefix(PREFIX).split(':', limit = 2)
      require(parts.size == 2) { "Malformed encrypted value" }

      val iv = Base64.decode(parts[0], Base64.NO_WRAP)
      val ciphertext = Base64.decode(parts[1], Base64.NO_WRAP)
      val cipher = Cipher.getInstance(TRANSFORMATION)
      cipher.init(Cipher.DECRYPT_MODE, key(), GCMParameterSpec(128, iv))

      String(cipher.doFinal(ciphertext), Charsets.UTF_8)
    } catch (exception: Exception) {
      // A missing Keystore key (restore, OS update) or a corrupted row must not
      // crash the service. The caller gets an empty value it can overwrite.
      ""
    }
  }

  /** Encrypts legacy plaintext rows. Already-encrypted values are left alone. */
  fun migrate(db: SQLiteDatabase) {
    COLUMNS.forEach { column -> migrateColumn(db, column) }
  }

  private fun migrateColumn(db: SQLiteDatabase, column: SensitiveColumn) {
    db.query(
      column.table,
      arrayOf(column.idColumn, column.valueColumn),
      "${column.valueColumn} IS NOT NULL AND ${column.valueColumn} NOT LIKE ?",
      arrayOf("$PREFIX%"),
      null,
      null,
      null
    ).use { cursor ->
      while (cursor.moveToNext()) {
        val id = cursor.getString(0) ?: continue
        val value = cursor.getString(1) ?: continue
        if (value.isEmpty()) {
          continue
        }

        val values = ContentValues().apply {
          put(column.valueColumn, encrypt(value))
        }
        db.update(column.table, values, "${column.idColumn} = ?", arrayOf(id))
      }
    }
  }

  private fun key(): SecretKey {
    cachedKey?.let { return it }

    return synchronized(this) {
      cachedKey?.let { return it }

      val keyStore = KeyStore.getInstance(KEYSTORE).apply { load(null) }
      val existing = (keyStore.getEntry(KEY_ALIAS, null) as? KeyStore.SecretKeyEntry)?.secretKey

      val key = existing ?: generateKey()
      cachedKey = key
      key
    }
  }

  private fun generateKey(): SecretKey {
    val generator = KeyGenerator.getInstance(KeyProperties.KEY_ALGORITHM_AES, KEYSTORE)
    generator.init(
      KeyGenParameterSpec.Builder(
        KEY_ALIAS,
        KeyProperties.PURPOSE_ENCRYPT or KeyProperties.PURPOSE_DECRYPT
      )
        .setBlockModes(KeyProperties.BLOCK_MODE_GCM)
        .setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE)
        .setKeySize(256)
        .build()
    )
    return generator.generateKey()
  }

  private data class SensitiveColumn(
    val table: String,
    val idColumn: String,
    val valueColumn: String
  )

  private val COLUMNS = listOf(
    SensitiveColumn("rules", "id", "trigger_config"),
    SensitiveColumn("targets", "id", "config"),
    SensitiveColumn("templates", "id", "body"),
    SensitiveColumn("outbox", "id", "payload"),
    SensitiveColumn("outbox", "id", "last_error"),
    SensitiveColumn("delivery_log", "id", "payload"),
    SensitiveColumn("delivery_log", "id", "rendered_preview"),
    SensitiveColumn("delivery_log", "id", "error_message")
  )
}
