package com.taskdashboard.avatar

import android.content.Context
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Paint
import android.graphics.Typeface
import android.view.View
import kotlin.math.abs
import kotlin.math.min

/**
 * AvatarNativeView — Vista nativa Android
 *
 * Dibuja directamente en Canvas:
 * 1. Círculo de fondo con color derivado del hash del nombre
 * 2. Iniciales centradas en blanco
 *
 * La lógica de color y de extracción de iniciales vive íntegramente en Kotlin,
 * cumpliendo el requisito de "lógica nativa" del enunciado.
 */
class AvatarNativeView(context: Context) : View(context) {

    private var name: String = ""
    private var avatarSize: Float = 44f

    private val circlePaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        style = Paint.Style.FILL
    }

    private val textPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        color = Color.WHITE
        typeface = Typeface.create(Typeface.DEFAULT, Typeface.BOLD)
        textAlign = Paint.Align.CENTER
    }

    fun setName(newName: String) {
        name = newName
        circlePaint.color = generateColor(newName)
        invalidate()
    }

    fun setAvatarSize(size: Float) {
        avatarSize = size
        val px = dpToPx(size)
        val params = layoutParams ?: android.view.ViewGroup.LayoutParams(px.toInt(), px.toInt())
        params.width = px.toInt()
        params.height = px.toInt()
        layoutParams = params
        requestLayout()
    }

    override fun onDraw(canvas: Canvas) {
        super.onDraw(canvas)
        val cx = width / 2f
        val cy = height / 2f
        val radius = min(cx, cy)

        // 1. Dibujar círculo de fondo
        canvas.drawCircle(cx, cy, radius, circlePaint)

        // 2. Dibujar iniciales
        val initials = extractInitials(name)
        textPaint.textSize = radius * 0.8f
        val textY = cy - (textPaint.descent() + textPaint.ascent()) / 2f
        canvas.drawText(initials, cx, textY, textPaint)
    }

    // ── Lógica nativa: extraer iniciales ──────────────────────────────────
    private fun extractInitials(fullName: String): String {
        if (fullName.isBlank()) return "?"
        val words = fullName.trim().split("\\s+".toRegex())
        return words.take(2)
            .filter { it.isNotEmpty() }
            .map { it[0].uppercaseChar() }
            .joinToString("")
            .ifEmpty { "?" }
    }

    // ── Lógica nativa: generar color desde hash ────────────────────────────
    private fun generateColor(input: String): Int {
        if (input.isBlank()) return Color.parseColor("#888888")
        var hash = 0
        for (char in input) {
            hash = char.code + ((hash shl 5) - hash)
        }
        val hue = abs(hash) % 360
        return hsvToColor(hue.toFloat(), 0.70f, 0.55f)
    }

    private fun hsvToColor(hue: Float, saturation: Float, value: Float): Int {
        val hsv = floatArrayOf(hue, saturation, value)
        return Color.HSVToColor(hsv)
    }

    private fun dpToPx(dp: Float): Float {
        return dp * resources.displayMetrics.density
    }
}
