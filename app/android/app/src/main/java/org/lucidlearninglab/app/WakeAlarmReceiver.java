package org.lucidlearninglab.app;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.media.AudioAttributes;
import android.net.Uri;
import android.os.Build;
import androidx.core.app.NotificationCompat;
import androidx.core.app.NotificationManagerCompat;

/**
 * The wake-up alarm, fired by the AlarmManager.setAlarmClock() entries that
 * AlarmReliabilityPlugin registers.
 *
 * A single notification sound is easy to sleep through, so this posts an alarm
 * that keeps ringing (FLAG_INSISTENT) on the alarm audio stream until the user
 * opens the app or dismisses it, and stops by itself after 10 minutes. Opening
 * the app hands over to Night mode's own alarm screen, which calls
 * AlarmReliability.stopRinging() once it is actually on screen.
 *
 * No full-screen intent: Android would launch the app by itself, possibly
 * behind the lock screen, where it could silence the ring unseen.
 * Nothing here leaves the phone.
 */
public class WakeAlarmReceiver extends BroadcastReceiver {
    static final String CHANNEL = "wake_alarm_v1";
    static final int NOTIFICATION_ID = 7777;
    static final String PREFS = "wake_alarms";

    @Override
    public void onReceive(Context context, Intent intent) {
        SharedPreferences prefs = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        // The app is already showing its alarm screen: don't ring twice.
        if (System.currentTimeMillis() < prefs.getLong("suppressUntil", 0)) return;
        if (!NotificationManagerCompat.from(context).areNotificationsEnabled()) return;

        ensureChannel(context);
        Intent open = new Intent(context, MainActivity.class)
                .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        PendingIntent content = PendingIntent.getActivity(context, 7600, open,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);

        boolean repeat = intent.getIntExtra("repeat", 0) > 0;
        NotificationCompat.Builder b = new NotificationCompat.Builder(context, CHANNEL)
                .setSmallIcon(R.drawable.ic_stat_lucid)
                .setContentTitle(repeat ? "Still time to wake up" : "Wake-up time")
                .setContentText("Open the app to start your wake-up session, or skip tonight from there.")
                .setCategory(NotificationCompat.CATEGORY_ALARM)
                .setPriority(NotificationCompat.PRIORITY_MAX)
                .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
                .setContentIntent(content)
                .setAutoCancel(true)
                .setTimeoutAfter(10 * 60_000L)
                .setSound(soundUri(context), android.media.AudioManager.STREAM_ALARM)
                .setVibrate(new long[] {0, 800, 600, 800, 600});
        Notification n = b.build();
        n.flags |= Notification.FLAG_INSISTENT;
        try {
            NotificationManagerCompat.from(context).notify(NOTIFICATION_ID, n);
        } catch (SecurityException e) {
            // Notification permission withdrawn; the app's health check reports it.
        }
    }

    static Uri soundUri(Context context) {
        return Uri.parse("android.resource://" + context.getPackageName() + "/" + R.raw.alarm);
    }

    static void ensureChannel(Context context) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return;
        NotificationManager nm = context.getSystemService(NotificationManager.class);
        if (nm == null || nm.getNotificationChannel(CHANNEL) != null) return;
        NotificationChannel ch = new NotificationChannel(CHANNEL, "Wake-up alarm (rings until opened)", NotificationManager.IMPORTANCE_HIGH);
        ch.setDescription("The wake-up alarm on wake-up nights.");
        ch.setSound(soundUri(context), new AudioAttributes.Builder()
                .setUsage(AudioAttributes.USAGE_ALARM)
                .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                .build());
        ch.enableVibration(true);
        ch.setVibrationPattern(new long[] {0, 800, 600, 800, 600});
        ch.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
        nm.createNotificationChannel(ch);
    }
}
