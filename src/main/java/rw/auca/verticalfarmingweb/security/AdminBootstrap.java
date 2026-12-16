package rw.auca.verticalfarmingweb.security;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import rw.auca.verticalfarmingweb.entity.AppUser;
import rw.auca.verticalfarmingweb.enums.Role;
import rw.auca.verticalfarmingweb.repository.AppUserRepository;

import java.security.SecureRandom;

/**
 * Creates the first administrator when none exists, so the site can be managed after a fresh install.
 * Set VFW_ADMIN_EMAIL and VFW_ADMIN_PASSWORD to choose them; otherwise a random password is created
 * and printed once in the server log.
 */
@Component
public class AdminBootstrap implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(AdminBootstrap.class);
    private static final String ALPHABET = "abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789";

    private final AppUserRepository appUserRepository;
    private final PasswordEncoder passwordEncoder;
    private final String email;
    private final String configuredPassword;

    public AdminBootstrap(AppUserRepository appUserRepository, PasswordEncoder passwordEncoder,
                          @Value("${app.admin.email:admin@verticalfarming.local}") String email,
                          @Value("${app.admin.password:}") String configuredPassword) {
        this.appUserRepository = appUserRepository;
        this.passwordEncoder = passwordEncoder;
        this.email = email;
        this.configuredPassword = configuredPassword;
    }

    @Override
    public void run(ApplicationArguments args) {
        if (appUserRepository.existsByRole(Role.ADMIN)) {
            return;
        }
        String password = configuredPassword;
        boolean generated = password == null || password.length() < 8;
        if (generated) {
            SecureRandom random = new SecureRandom();
            StringBuilder builder = new StringBuilder();
            for (int i = 0; i < 16; i++) {
                builder.append(ALPHABET.charAt(random.nextInt(ALPHABET.length())));
            }
            password = builder.toString();
        }
        AppUser admin = new AppUser();
        admin.setFullName("Administrator");
        admin.setEmail(email.toLowerCase());
        admin.setPasswordHash(passwordEncoder.encode(password));
        admin.setRole(Role.ADMIN);
        appUserRepository.save(admin);
        if (generated) {
            log.warn("First administrator created. Email: {}  Password: {}  (shown once; change it by setting VFW_ADMIN_PASSWORD on a fresh database)", email, password);
        } else {
            log.info("First administrator created with email {} and the configured password.", email);
        }
    }
}
