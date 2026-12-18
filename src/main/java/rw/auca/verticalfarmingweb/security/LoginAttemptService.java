package rw.auca.verticalfarmingweb.security;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.time.Duration;
import java.time.Instant;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

// slows down password guessing: after too many wrong passwords for one email,
// the login is refused for a few minutes. It is saved in memory, so a restart resets it
@Component
public class LoginAttemptService {

    private record Entry(int failures, Instant lockedUntil, Instant lastFailure) {}

    private final Map<String, Entry> entries = new ConcurrentHashMap<>();
    private final int maxFailures;
    private final Duration lockTime;

    public LoginAttemptService(@Value("${app.login.max-failures:5}") int maxFailures,
                               @Value("${app.login.lock-minutes:10}") long lockMinutes) {
        this.maxFailures = maxFailures;
        this.lockTime = Duration.ofMinutes(lockMinutes);
    }

    private static String key(String email) {
        return email == null ? "" : email.trim().toLowerCase();
    }

    // returns the minutes left on the lock, 0 means the user can try
    public long minutesLocked(String email) {
        Entry entry = entries.get(key(email));
        if (entry == null || entry.lockedUntil() == null) {
            return 0;
        }
        long seconds = Duration.between(Instant.now(), entry.lockedUntil()).getSeconds();
        if (seconds <= 0) {
            entries.remove(key(email));
            return 0;
        }
        return (seconds + 59) / 60;
    }

    public void recordFailure(String email) {
        Instant now = Instant.now();
        if (entries.size() > 10_000) { // remove old entries so the map does not grow forever
            entries.values().removeIf(e -> e.lastFailure().isBefore(now.minus(lockTime)));
        }
        entries.merge(key(email), new Entry(1, null, now), (old, fresh) -> {
            int failures = old.failures() + 1;
            return new Entry(failures, failures >= maxFailures ? now.plus(lockTime) : null, now);
        });
    }

    public void clear(String email) {
        entries.remove(key(email));
    }
}
