package rw.auca.verticalfarmingweb.controller;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.logout.SecurityContextLogoutHandler;
import org.springframework.security.web.context.HttpSessionSecurityContextRepository;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import rw.auca.verticalfarmingweb.entity.AppUser;
import rw.auca.verticalfarmingweb.security.LoginAttemptService;
import rw.auca.verticalfarmingweb.service.AuthService;

import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Optional;

// controller for sign up, log in, log out and "who am I" (/api/auth)
@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;
    private final LoginAttemptService loginAttempts;
    private final AuthenticationManager authenticationManager;
    private final HttpSessionSecurityContextRepository contextRepository = new HttpSessionSecurityContextRepository();

    public AuthController(AuthService authService, AuthenticationManager authenticationManager, LoginAttemptService loginAttempts) {
        this.authService = authService;
        this.loginAttempts = loginAttempts;
        this.authenticationManager = authenticationManager;
    }

    @PostMapping("/register")
    public ResponseEntity<String> register(@RequestBody Map<String, String> body) {
        String message = authService.register(body.get("fullName"), body.get("email"), body.get("password"));
        if (message.equals(AuthService.CREATED)) {
            return new ResponseEntity<>(message, HttpStatus.CREATED);
        }
        if (message.equals(AuthService.DUPLICATE)) {
            return new ResponseEntity<>(message, HttpStatus.CONFLICT);
        }
        return new ResponseEntity<>(message, HttpStatus.BAD_REQUEST);
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> body, HttpServletRequest request, HttpServletResponse response) {
        String email = body.get("email");
        String password = body.get("password");
        if (email == null || email.isBlank() || password == null || password.isEmpty()) {
            return new ResponseEntity<>("Enter your email and password", HttpStatus.BAD_REQUEST);
        }
        long wait = loginAttempts.minutesLocked(email);
        if (wait > 0) {
            return new ResponseEntity<>("Too many failed attempts. Try again in " + wait + (wait == 1 ? " minute" : " minutes"), HttpStatus.TOO_MANY_REQUESTS);
        }
        Authentication authentication;
        try {
            authentication = authenticationManager.authenticate(UsernamePasswordAuthenticationToken.unauthenticated(email.trim(), password));
        } catch (AuthenticationException e) {
            loginAttempts.recordFailure(email);
            return new ResponseEntity<>("Incorrect email or password", HttpStatus.UNAUTHORIZED);
        }
        loginAttempts.clear(email);
        if (request.getSession(false) != null) {
            request.changeSessionId();
        }
        SecurityContext context = SecurityContextHolder.createEmptyContext();
        context.setAuthentication(authentication);
        SecurityContextHolder.setContext(context);
        contextRepository.saveContext(context, request, response);
        Optional<AppUser> user = authService.findByEmail(authentication.getName());
        return new ResponseEntity<>(describe(user.get()), HttpStatus.OK);
    }

    @PostMapping("/logout")
    public ResponseEntity<String> logout(HttpServletRequest request, HttpServletResponse response) {
        new SecurityContextLogoutHandler().logout(request, response, SecurityContextHolder.getContext().getAuthentication());
        return new ResponseEntity<>("Logged out successfully", HttpStatus.OK);
    }

    @GetMapping("/me")
    public ResponseEntity<?> me(Authentication authentication) {
        if (authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())) {
            return new ResponseEntity<>("Please log in to continue", HttpStatus.UNAUTHORIZED);
        }
        Optional<AppUser> user = authService.findByEmail(authentication.getName());
        if (user.isEmpty()) {
            return new ResponseEntity<>("Please log in to continue", HttpStatus.UNAUTHORIZED);
        }
        return new ResponseEntity<>(describe(user.get()), HttpStatus.OK);
    }

    private Map<String, Object> describe(AppUser user) {
        Map<String, Object> info = new LinkedHashMap<>();
        info.put("id", user.getId());
        info.put("fullName", user.getFullName());
        info.put("email", user.getEmail());
        info.put("role", user.getRole().name());
        return info;
    }
}
