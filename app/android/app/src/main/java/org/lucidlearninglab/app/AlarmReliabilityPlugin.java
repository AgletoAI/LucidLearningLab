package org.lucidlearninglab.app;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.SharedPreferences;
import com.getcapacitor.JSArray;
import android.content.Intent;
import android.os.Build;
import android.os.PowerManager;
import android.provider.Settings;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * Wake-up alarm reliability.
 *
 * - Checks whether battery optimisation could delay the alarm, and opens the
 *   system screen where the user can exempt the app (no special permission).
 * - Registers each wake-up time with AlarmManager.setAlarmClock(), the API clock
 *   apps use. Android's docs say the system leaves Doze shortly before an alarm
 *   clock fires. It also shows the alarm icon in the status bar, so the user can
 *   see the alarm is set. WakeAlarmReceiver then rings until the user opens the
 *   app. (research/11-app-platform.md)
 */
@CapacitorPlugin(name = "AlarmReliability")
public class AlarmReliabilityPlugin extends Plugin {
    @PluginMethod
    public void batteryStatus(PluginCall call) {
        boolean unrestricted = true;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            PowerManager pm = (PowerManager) getContext().getSystemService(Context.POWER_SERVICE);
            unrestricted = pm != null && pm.isIgnoringBatteryOptimizations(getContext().getPackageName());
        }
        JSObject ret = new JSObject();
        ret.put("unrestricted", unrestricted);
        call.resolve(ret);
    }

    @PluginMethod
    public void openBatterySettings(PluginCall call) {
        try {
            Intent intent = new Intent(Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS);
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            getActivity().startActivity(intent);
        } catch (Exception e) {
            Intent intent = new Intent(Settings.ACTION_SETTINGS);
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            getActivity().startActivity(intent);
        }
        call.resolve();
    }

    private static final String PREFS = WakeAlarmReceiver.PREFS;
    private static final int BASE_REQUEST = 7000;

    /** Replace all registered alarm clocks with these times (epoch ms). */
    @PluginMethod
    public void setWakeAlarms(PluginCall call) {
        JSArray times = call.getArray("times", new JSArray());
        JSArray repeats = call.getArray("repeats", new JSArray());
        long[] t = new long[times.length()];
        int[] r = new int[times.length()];
        for (int i = 0; i < t.length; i++) {
            t[i] = times.optLong(i, 0);
            r[i] = repeats.optInt(i, 0);
        }
        JSObject ret = new JSObject();
        ret.put("set", schedule(getContext(), t, r));
        call.resolve(ret);
    }

    /** Also called after a reboot (BootReceiver), because Android clears alarms on restart. */
    static int schedule(Context ctx, long[] times, int[] repeats) {
        AlarmManager am = (AlarmManager) ctx.getSystemService(Context.ALARM_SERVICE);
        SharedPreferences prefs = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        int previous = prefs.getInt("count", 0);
        for (int i = 0; i < previous; i++) am.cancel(operation(ctx, i, 0));
        int set = 0;
        StringBuilder saved = new StringBuilder();
        boolean allowed = Build.VERSION.SDK_INT < Build.VERSION_CODES.S || am.canScheduleExactAlarms();
        if (allowed) {
            long now = System.currentTimeMillis();
            for (int i = 0; i < times.length; i++) {
                if (times[i] <= now) continue;
                Intent open = new Intent(ctx, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                PendingIntent show = PendingIntent.getActivity(ctx, BASE_REQUEST + 500 + set, open,
                        PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
                try {
                    am.setAlarmClock(new AlarmManager.AlarmClockInfo(times[i], show), operation(ctx, set, repeats[i]));
                    set++;
                    saved.append(times[i]).append(':').append(repeats[i]).append(',');
                } catch (SecurityException e) {
                    break;
                }
            }
        }
        prefs.edit().putInt("count", set).putString("alarms", saved.toString()).apply();
        return set;
    }

    /** Re-register the saved alarms (after a reboot or an app update). */
    static void restore(Context ctx) {
        String saved = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE).getString("alarms", "");
        String[] parts = saved.isEmpty() ? new String[0] : saved.split(",");
        long[] t = new long[parts.length];
        int[] r = new int[parts.length];
        for (int i = 0; i < parts.length; i++) {
            String[] kv = parts[i].split(":");
            try {
                t[i] = Long.parseLong(kv[0]);
                r[i] = kv.length > 1 ? Integer.parseInt(kv[1]) : 0;
            } catch (NumberFormatException e) {
                t[i] = 0;
            }
        }
        schedule(ctx, t, r);
    }

    /**
     * Night mode's alarm screen is on screen: stop the ringing notification and
     * hold repeats briefly. suppressMinutes 0 releases the hold (the screen was
     * left without dealing with the alarm) and leaves any notification alone.
     */
    @PluginMethod
    public void stopRinging(PluginCall call) {
        Context ctx = getContext();
        long minutes = call.getInt("suppressMinutes", 10);
        ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit()
                .putLong("suppressUntil", minutes > 0 ? System.currentTimeMillis() + minutes * 60_000L : 0).apply();
        if (minutes > 0) androidx.core.app.NotificationManagerCompat.from(ctx).cancel(WakeAlarmReceiver.NOTIFICATION_ID);
        call.resolve();
    }

    /** PendingIntents match on request code (extras are ignored), so cancelling by index works. */
    private static PendingIntent operation(Context ctx, int i, int repeat) {
        Intent intent = new Intent(ctx, WakeAlarmReceiver.class).putExtra("repeat", repeat);
        return PendingIntent.getBroadcast(ctx, BASE_REQUEST + i, intent,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }
}
