package rw.auca.verticalfarmingweb.controller;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import rw.auca.verticalfarmingweb.entity.ContactMessage;
import rw.auca.verticalfarmingweb.repository.ContactMessageRepository;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

/**
 * Contact page messages. POST is public (anyone can write to the farm); everything else is ADMIN only
 * (see SecurityConfig). Plain-text messages, like the rest of the API.
 */
@RestController
@RequestMapping("/api/contact")
public class ContactController {

    private static final int MAX_MESSAGE = 2000;
    private final ContactMessageRepository repository;

    public ContactController(ContactMessageRepository repository) {
        this.repository = repository;
    }

    @PostMapping
    public ResponseEntity<String> send(@RequestBody Map<String, String> body) {
        // Hidden "website" field: people don't see it, spam bots fill it in. Pretend it worked and drop it.
        String trap = body.get("website");
        if (trap != null && !trap.isBlank()) {
            return new ResponseEntity<>("Message sent", HttpStatus.CREATED);
        }
        String name = clean(body.get("name"));
        String email = clean(body.get("email"));
        String message = clean(body.get("message"));
        if (name.isEmpty()) return bad("Enter your name");
        if (name.length() > 255) return bad("The name is too long");
        if (!email.matches("^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$") || email.length() > 255) return bad("Enter a valid email address");
        if (message.length() < 10) return bad("Write a message of at least 10 characters");
        if (message.length() > MAX_MESSAGE) return bad("The message is too long (maximum " + MAX_MESSAGE + " characters)");

        ContactMessage entity = new ContactMessage();
        entity.setName(name);
        entity.setEmail(email);
        entity.setMessage(message);
        repository.save(entity);
        return new ResponseEntity<>("Message sent", HttpStatus.CREATED);
    }

    @GetMapping
    public List<Map<String, Object>> list() {
        return repository.findAllByOrderByModificationDateDesc().stream().map(m -> {
            Map<String, Object> row = new LinkedHashMap<>();
            row.put("id", m.getId());
            row.put("name", m.getName());
            row.put("email", m.getEmail());
            row.put("message", m.getMessage());
            row.put("handled", m.isHandled());
            row.put("receivedAt", m.getModificationDate());
            return row;
        }).toList();
    }

    @PatchMapping("/{id}/handled")
    public ResponseEntity<String> setHandled(@PathVariable UUID id, @RequestBody Map<String, Boolean> body) {
        return repository.findById(id).map(m -> {
            m.setHandled(Boolean.TRUE.equals(body.get("handled")));
            repository.save(m);
            return new ResponseEntity<>("Message updated", HttpStatus.OK);
        }).orElseGet(() -> new ResponseEntity<>("Message not found", HttpStatus.NOT_FOUND));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<String> delete(@PathVariable UUID id) {
        if (!repository.existsById(id)) return new ResponseEntity<>("Message not found", HttpStatus.NOT_FOUND);
        repository.deleteById(id);
        return new ResponseEntity<>("Message deleted", HttpStatus.OK);
    }

    private static String clean(String value) {
        return value == null ? "" : value.trim();
    }

    private static ResponseEntity<String> bad(String text) {
        return new ResponseEntity<>(text, HttpStatus.BAD_REQUEST);
    }
}
