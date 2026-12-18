package rw.auca.verticalfarmingweb.service;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import rw.auca.verticalfarmingweb.entity.AppUser;
import rw.auca.verticalfarmingweb.enums.Role;
import rw.auca.verticalfarmingweb.repository.AppUserRepository;

import java.util.Optional;
import java.util.regex.Pattern;

@Service
public class AuthService {

    public static final String CREATED = "Account created successfully";
    public static final String DUPLICATE = "An account with that email already exists";

    private static final Pattern EMAIL = Pattern.compile("^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$");

    private final AppUserRepository appUserRepository;
    private final PasswordEncoder passwordEncoder;

    public AuthService(AppUserRepository appUserRepository, PasswordEncoder passwordEncoder) {
        this.appUserRepository = appUserRepository;
        this.passwordEncoder = passwordEncoder;
    }

    // sign up always makes a GROWER, an ADMIN is never created here
    public String register(String fullName, String email, String password) {
        if (fullName == null || fullName.isBlank()) {
            return "Full name is required";
        }
        if (fullName.trim().length() > 100) {
            return "Full name must be at most 100 characters";
        }
        if (email == null || !EMAIL.matcher(email.trim()).matches()) {
            return "Enter a valid email address";
        }
        if (password == null || password.length() < 8) {
            return "Password must have at least 8 characters";
        }
        if (password.getBytes(java.nio.charset.StandardCharsets.UTF_8).length > 72) {
            return "Password must be at most 72 bytes long";
        }
        if (appUserRepository.existsByEmailIgnoreCase(email.trim())) {
            return DUPLICATE;
        }
        AppUser user = new AppUser();
        user.setFullName(fullName.trim());
        user.setEmail(email.trim().toLowerCase());
        user.setPasswordHash(passwordEncoder.encode(password));
        user.setRole(Role.GROWER);
        appUserRepository.save(user);
        return CREATED;
    }

    public Optional<AppUser> findByEmail(String email) {
        return appUserRepository.findByEmailIgnoreCase(email);
    }
}
