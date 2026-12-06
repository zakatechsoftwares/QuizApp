import React, { useEffect, useState } from "react";
import { AppState, Text, View } from "react-native";
import { remainingSeconds, formatRemaining } from "../utils/quizLogic";

export default function CountDown({ timers }) {
  const deadline = Number(timers);
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const tick = () => setNow(Date.now());
    tick();
    const interval = setInterval(tick, 1000);
    const subscription = AppState.addEventListener("change", state => {
      if (state === "active") tick();
    });
    return () => { clearInterval(interval); subscription.remove(); };
  }, [deadline]);
  const valid = Number.isFinite(deadline) && deadline > 0;
  return (
    <View accessible accessibilityLabel={valid ? "Scheduled quiz countdown" : "Schedule unavailable"}>
      <Text>Schedule: {valid ? new Date(deadline).toLocaleString() : "Unavailable"}</Text>
      {valid && <Text>Countdown: {formatRemaining(remainingSeconds(deadline, now), true)}</Text>}
    </View>
  );
}
