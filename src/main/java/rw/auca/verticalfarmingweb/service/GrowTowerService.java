package rw.auca.verticalfarmingweb.service;

import org.springframework.stereotype.Service;
import rw.auca.verticalfarmingweb.entity.GrowTower;
import rw.auca.verticalfarmingweb.repository.GrowTowerRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

// service for grow tower: the business rules are here, the controller calls it
@Service
public class GrowTowerService {

    private final GrowTowerRepository growTowerRepository;

    public GrowTowerService(GrowTowerRepository growTowerRepository) {
        this.growTowerRepository = growTowerRepository;
    }

    public String save(GrowTower growTower) {
        growTower.setId(null);
        growTowerRepository.save(growTower);
        return "Grow tower saved successfully";
    }

    public List<GrowTower> findAll() {
        return growTowerRepository.findAll();
    }

    public Optional<GrowTower> findById(UUID id) {
        return growTowerRepository.findById(id);
    }

    public Optional<GrowTower> update(UUID id, GrowTower body) {
        Optional<GrowTower> found = growTowerRepository.findById(id);
        if (found.isEmpty()) {
            return Optional.empty();
        }
        GrowTower existing = found.get();
        existing.setTowerNumber(body.getTowerNumber());
        existing.setName(body.getName());
        return Optional.of(growTowerRepository.save(existing));
    }

    public String delete(UUID id) {
        if (growTowerRepository.findById(id).isEmpty()) {
            return "The grow tower with that id does not exist";
        }
        growTowerRepository.deleteById(id);
        return "Grow tower deleted successfully";
    }

    public List<GrowTower> findFreeTowers() {
        return growTowerRepository.findFreeTowers();
    }
}
