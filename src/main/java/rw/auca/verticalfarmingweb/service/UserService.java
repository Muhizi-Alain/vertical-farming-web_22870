package rw.auca.verticalfarmingweb.service;

import org.springframework.stereotype.Service;
import rw.auca.verticalfarmingweb.entity.AppUser;
import rw.auca.verticalfarmingweb.enums.Role;
import rw.auca.verticalfarmingweb.repository.AppUserRepository;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

@Service
public class UserService {

    public static final String CHANGED = "Role changed successfully";
    public static final String NOT_FOUND = "The account with that id does not exist";

    private final AppUserRepository appUserRepository;

    public UserService(AppUserRepository appUserRepository) {
        this.appUserRepository = appUserRepository;
    }

    public List<Map<String, Object>> findAll() {
        return appUserRepository.findAllByOrderByEmailAsc().stream().map(user -> {
            Map<String, Object> info = new LinkedHashMap<>();
            info.put("id", user.getId());
            info.put("fullName", user.getFullName());
            info.put("email", user.getEmail());
            info.put("role", user.getRole().name());
            return info;
        }).toList();
    }

    // an admin cannot change their own role, so there is always at least one admin
    // the new role works the next time that person logs in
    public String changeRole(UUID id, Role newRole, String actingEmail) {
        Optional<AppUser> found = appUserRepository.findById(id);
        if (found.isEmpty()) {
            return NOT_FOUND;
        }
        AppUser user = found.get();
        if (user.getEmail().equalsIgnoreCase(actingEmail)) {
            return "You cannot change your own role";
        }
        if (user.getRole() == Role.ADMIN && newRole != Role.ADMIN && appUserRepository.countByRole(Role.ADMIN) <= 1) {
            return "The last administrator cannot be demoted";
        }
        user.setRole(newRole);
        appUserRepository.save(user);
        return CHANGED;
    }
}
