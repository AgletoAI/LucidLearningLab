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
 * - Registers each wake-up time with AlarmManager.setAlarmClock(). Android's
 *   docs say the system leaves Doze shortly before an alarm clock fires, so the
 *   notification alarm scheduled for the same moment is delivered on time. It
 *   also shows the alarm icon in the status bar and the time on the lock screen,
 *   so the user can see the alarm is set. (research/11-app-platform.md)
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

    private static final String PREFS = "wake_alarms";
    private static final int BASE_REQUEST = 7000;

    /** Replace all registered alarm clocks with these times (epoch ms). */
    @PluginMethod
    public void setWakeAlarms(PluginCall call) {
        Context ctx = getContext();
        AlarmManager am = (AlarmManager) ctx.getSystemService(Context.ALARM_SERVICE);
        SharedPreferences prefs = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        int previous = prefs.getInt("count", 0);
        for (int i = 0; i < previous; i++) am.cancel(operation(ctx, i));
        JSArray times = call.getArray("times", new JSArray());
        int set = 0;
        boolean allowed = Build.VERSION.SDK_INT < Build.VERSION_CODES.S || am.canScheduleExactAlarms();
        if (allowed) {
            long now = System.currentTimeMillis();
            for (int i = 0; i < times.length(); i++) {
                long at = times.optLong(i, 0);
                if (at <= now) continue;
                Intent open = new Intent(ctx, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                PendingIntent show = PendingIntent.getActivity(ctx, BASE_REQUEST + 500 + set, open,
                        PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
                try {
                    am.setAlarmClock(new AlarmManager.AlarmClockInfo(at, show), operation(ctx, set));
                    set++;
                } catch (SecurityException e) {
                    break;
                }
            }
        }
        prefs.edit().putInt("count", set).apply();
        JSObject ret = new JSObject();
        ret.put("set", set);
        call.resolve(ret);
    }

    private static PendingIntent operation(Context ctx, int i) {
        Intent intent = new Intent(ctx, WakeAlarmReceiver.class);
        return PendingIntent.getBroadcast(ctx, BASE_REQUEST + i, intent,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }
}
