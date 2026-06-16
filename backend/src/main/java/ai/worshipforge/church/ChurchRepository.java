package ai.worshipforge.church;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.UUID;

public interface ChurchRepository extends JpaRepository<Church, UUID> {
}
