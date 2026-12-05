package org.lucidlearninglab.app;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        // Local plugins must be registered before super.onCreate.
        registerPlugin(KeepAwakePlugin.class);
        registerPlugin(AlarmReliabilityPlugin.class);
        super.onCreate(savedInstanceState);
    }
}
