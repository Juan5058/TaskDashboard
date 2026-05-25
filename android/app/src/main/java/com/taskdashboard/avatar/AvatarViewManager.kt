package com.taskdashboard.avatar

import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Paint
import android.graphics.Typeface
import android.view.Gravity
import android.widget.FrameLayout
import android.widget.TextView
import com.facebook.react.uimanager.SimpleViewManager
import com.facebook.react.uimanager.ThemedReactContext
import com.facebook.react.uimanager.annotations.ReactProp

/**
 * AvatarViewManager — Native Android View Manager (SimpleViewManager)
 *
 * Expone un AvatarView nativo a React Native. Renderiza un círculo con:
 * - Iniciales extraídas del nombre (ej. "Santiago Lopez" → "SL")
 * - Color de fondo generado a partir del hash del nombre
 * - Texto centrado en blanco sobre el círculo
 *
 * Uso en React Native:
 *   <AvatarView name="Santiago Lopez" size={44} />
 */
class AvatarViewManager : SimpleViewManager<AvatarNativeView>() {

    override fun getName(): String = "AvatarView"

    override fun createViewInstance(reactContext: ThemedReactContext): AvatarNativeView {
        return AvatarNativeView(reactContext)
    }

    @ReactProp(name = "name")
    fun setName(view: AvatarNativeView, name: String?) {
        view.setName(name ?: "")
    }

    @ReactProp(name = "size", defaultFloat = 44f)
    fun setSize(view: AvatarNativeView, size: Float) {
        view.setAvatarSize(size)
    }
}
