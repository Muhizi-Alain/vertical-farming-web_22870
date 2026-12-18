package rw.auca.verticalfarmingweb.controller;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import rw.auca.verticalfarmingweb.enums.Role;
import rw.auca.verticalfarmingweb.service.UserService;

import java.util.List;
import java.util.Map;
import java.util.UUID;

// admin only: list the accounts and change a role (the rule is in SecurityConfig)
@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping("/all")
    public ResponseEntity<List<Map<String, Object>>> findAll() {
        return new ResponseEntity<>(userService.findAll(), HttpStatus.OK);
    }

    @PatchMapping("/{id}/role")
    public ResponseEntity<String> changeRole(@PathVariable UUID id, @RequestParam String role, Authentication authentication) {
        Role newRole;
        try {
            newRole = Role.valueOf(role.trim().toUpperCase());
        } catch (IllegalArgumentException e) {
            return new ResponseEntity<>("Role must be ADMIN or GROWER", HttpStatus.BAD_REQUEST);
        }
        String message = userService.changeRole(id, newRole, authentication.getName());
        if (message.equals(UserService.CHANGED)) {
            return new ResponseEntity<>(message, HttpStatus.OK);
        }
        if (message.equals(UserService.NOT_FOUND)) {
            return new ResponseEntity<>(message, HttpStatus.NOT_FOUND);
        }
        return new ResponseEntity<>(message, HttpStatus.BAD_REQUEST);
    }
}
