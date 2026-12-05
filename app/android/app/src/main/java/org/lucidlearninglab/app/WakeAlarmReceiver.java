package org.lucidlearninglab.app;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/**
 * Target of the setAlarmClock() entries. It does nothing itself: the alarm clock
 * only brings the phone out of Doze, and the wake-up notification scheduled for
 * the same time sounds the alarm.
 */
public class WakeAlarmReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context context, Intent intent) {}
}
