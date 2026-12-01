package com.example.schoolschedule

import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.Context
import android.graphics.Color
import android.widget.RemoteViews

class ScheduleWidgetProvider : AppWidgetProvider() {
    override fun onUpdate(context: Context, appWidgetManager: AppWidgetManager, appWidgetIds: IntArray) {
        for (appWidgetId in appWidgetIds) {
            val views = RemoteViews(context.packageName, R.layout.schedule_widget_compact)
            // TODO: Read snapshot from shared storage written by React Native layer.
            views.setTextViewText(R.id.widget_title, "Математика")
            views.setTextViewText(R.id.widget_time, "09:00 - 09:45")
            views.setInt(R.id.widget_root, "setBackgroundColor", Color.parseColor("#3B82F6"))
            views.setTextColor(R.id.widget_label, Color.WHITE)
            views.setTextColor(R.id.widget_title, Color.WHITE)
            views.setTextColor(R.id.widget_time, Color.WHITE)
            appWidgetManager.updateAppWidget(appWidgetId, views)
        }
    }
}
