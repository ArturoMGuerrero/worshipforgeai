package ai.worshipforge.serviceplan;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface ServicePlanRepository extends JpaRepository<ServicePlan, UUID> {
    List<ServicePlan> findAllByChurchIdOrderByStartsAtAsc(UUID churchId);
}
