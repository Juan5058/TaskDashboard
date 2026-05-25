package com.taskdashboard.avatar

import com.facebook.react.ReactPackage
import com.facebook.react.bridge.NativeModule
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.uimanager.ViewManager

/**
 * AvatarPackage — Registra el AvatarViewManager en el sistema de React Native.
 * Debe añadirse en MainApplication.kt dentro de getPackages().
 */
class AvatarPackage : ReactPackage {
    override fun createNativeModules(reactContext: ReactApplicationContext): List<NativeModule> = emptyList()
    override fun createViewManagers(reactContext: ReactApplicationContext): List<ViewManager<*, *>> =
        listOf(AvatarViewManager())
}
