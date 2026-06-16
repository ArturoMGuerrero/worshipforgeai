package ai.worshipforge.serviceplan;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/services")
public class ServicePlanController {

    private final ServicePlanRepository repository;

    public ServicePlanController(ServicePlanRepository repository) {
        this.repository = repository;
    }

    @GetMapping
    public List<ServicePlan> list(@RequestHeader(name = "X-Church-Id") java.util.UUID churchId) {
        return repository.findAllByChurchIdOrderByStartsAtAsc(churchId);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ServicePlan create(
            @RequestHeader(name = "X-Church-Id") java.util.UUID churchId,
            @Valid @RequestBody ServicePlanRequest request
    ) {
        ServicePlan servicePlan = new ServicePlan(
                churchId,
                request.title(),
                request.startsAt(),
                request.location(),
                request.leader(),
                PlanStatus.DRAFT
        );

        List<ServicePlanRequest.ItemRequest> items = request.items() == null ? List.of() : request.items();
        for (int position = 0; position < items.size(); position++) {
            ServicePlanRequest.ItemRequest item = items.get(position);
            servicePlan.addItem(new ServiceItem(
                    position,
                    item.type(),
                    item.title(),
                    item.detail(),
                    item.durationSeconds()
            ));
        }
        return repository.save(servicePlan);
    }
}
