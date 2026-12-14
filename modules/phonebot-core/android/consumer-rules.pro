# WorkManager instantiates the worker by class name, so R8 must keep it.
-keep class com.blunnix.phonebot.engine.RetryWorker { <init>(...); }

# Receivers and services are referenced from the manifest (AGP keeps those),
# but their inner helpers are not.
-keep class com.blunnix.phonebot.triggers.** { *; }
-keep class com.blunnix.phonebot.service.** { *; }

# The module is loaded by Expo's reflection-based module registry.
-keep class com.blunnix.phonebot.PhoneBotCoreModule { *; }
