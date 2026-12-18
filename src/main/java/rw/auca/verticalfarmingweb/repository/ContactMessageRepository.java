package rw.auca.verticalfarmingweb.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import rw.auca.verticalfarmingweb.entity.ContactMessage;

import java.util.List;
import java.util.UUID;

// repository: talks to the database table of contact message
public interface ContactMessageRepository extends JpaRepository<ContactMessage, UUID> {

    List<ContactMessage> findAllByOrderByModificationDateDesc();
}
